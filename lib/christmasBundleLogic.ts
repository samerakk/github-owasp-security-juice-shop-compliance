/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { ProductModel } from '../models/product'
import { BasketModel } from '../models/basket'
import { BasketItemModel } from '../models/basketitem'

export interface BundleRule {
  id: string
  name: string
  type: 'buy_x_get_y' | 'fixed_bundle' | 'percentage_off' | 'category_discount'
  requiredQuantity?: number
  freeQuantity?: number
  requiredProducts?: number[]
  categories?: string[]
  discountPercentage?: number
  fixedPrice?: number
  minItems?: number
  maxApplications?: number
  startDate: Date
  endDate: Date
  isActive: boolean
}

export interface BundleApplication {
  ruleId: string
  ruleName: string
  originalPrice: number
  discountedPrice: number
  savings: number
  appliedItems: Array<{
    productId: number
    quantity: number
    unitPrice: number
    discountApplied: number
  }>
}

export class ChristmasBundleLogic {
  private static bundleRules: BundleRule[] = [
    {
      id: 'foodie-buy-2-get-1',
      name: 'Foodie Holiday Experience',
      type: 'buy_x_get_y',
      requiredQuantity: 2,
      freeQuantity: 1,
      categories: ['food', 'beverages'],
      startDate: new Date('2024-12-01'),
      endDate: new Date('2024-12-31'),
      isActive: true,
      maxApplications: 3 // Limit to prevent abuse
    },
    {
      id: 'tech-bundle-fixed',
      name: 'Tech Lover\'s Christmas Bundle',
      type: 'fixed_bundle',
      requiredProducts: [1, 2, 3], // Smart lights, charging tree, karaoke ornament
      fixedPrice: 349.99,
      startDate: new Date('2024-12-01'),
      endDate: new Date('2024-12-25'),
      isActive: true
    },
    {
      id: 'eco-category-discount',
      name: 'Sustainable Christmas Package',
      type: 'category_discount',
      categories: ['eco', 'sustainable'],
      discountPercentage: 25,
      minItems: 2,
      startDate: new Date('2024-12-01'),
      endDate: new Date('2024-12-31'),
      isActive: true
    },
    {
      id: 'gaming-percentage-off',
      name: 'Gaming Holiday Special',
      type: 'percentage_off',
      categories: ['gaming'],
      discountPercentage: 30,
      minItems: 1,
      startDate: new Date('2024-12-01'),
      endDate: new Date('2024-12-31'),
      isActive: true
    }
  ]

  /**
   * Calculate all applicable bundle discounts for a basket
   */
  public static calculateBundleDiscounts(basket: BasketModel): BundleApplication[] {
    const applications: BundleApplication[] = []
    const now = new Date()

    // Get active bundle rules
    const activeRules = this.bundleRules.filter(rule => 
      rule.isActive && 
      now >= rule.startDate && 
      now <= rule.endDate
    )

    for (const rule of activeRules) {
      const application = this.applyBundleRule(basket, rule)
      if (application && application.savings > 0) {
        applications.push(application)
      }
    }

    // Sort by savings amount (highest first) to apply best deals first
    return applications.sort((a, b) => b.savings - a.savings)
  }

  /**
   * Apply a specific bundle rule to a basket
   */
  private static applyBundleRule(basket: BasketModel, rule: BundleRule): BundleApplication | null {
    if (!basket.Products || basket.Products.length === 0) {
      return null
    }

    switch (rule.type) {
      case 'buy_x_get_y':
        return this.applyBuyXGetYRule(basket, rule)
      case 'fixed_bundle':
        return this.applyFixedBundleRule(basket, rule)
      case 'percentage_off':
        return this.applyPercentageOffRule(basket, rule)
      case 'category_discount':
        return this.applyCategoryDiscountRule(basket, rule)
      default:
        return null
    }
  }

  /**
   * Apply Buy X Get Y rule (e.g., Buy 2 Get 1 Free)
   */
  private static applyBuyXGetYRule(basket: BasketModel, rule: BundleRule): BundleApplication | null {
    if (!rule.requiredQuantity || !rule.freeQuantity || !rule.categories) {
      return null
    }

    const eligibleItems = basket.Products!.filter(product => 
      this.isProductInCategories(product, rule.categories!)
    )

    if (eligibleItems.length === 0) {
      return null
    }

    // Sort by price (ascending) to give away cheapest items for free
    const sortedItems = eligibleItems
      .map(product => ({
        product,
        quantity: (product as any).BasketItem?.quantity || 1,
        unitPrice: product.price
      }))
      .sort((a, b) => a.unitPrice - b.unitPrice)

    let totalQuantity = sortedItems.reduce((sum, item) => sum + item.quantity, 0)
    let applications = 0
    let savings = 0
    const appliedItems: any[] = []

    // Apply rule with maximum applications limit
    const maxApps = rule.maxApplications || Math.floor(totalQuantity / (rule.requiredQuantity + rule.freeQuantity))
    
    while (totalQuantity >= rule.requiredQuantity + rule.freeQuantity && applications < maxApps) {
      // Find cheapest items to give for free
      for (let i = 0; i < rule.freeQuantity && i < sortedItems.length; i++) {
        const item = sortedItems[i]
        if (item.quantity > 0) {
          savings += item.unitPrice
          appliedItems.push({
            productId: item.product.id,
            quantity: 1,
            unitPrice: item.unitPrice,
            discountApplied: item.unitPrice
          })
          item.quantity--
          totalQuantity--
        }
      }
      
      // Account for required items
      totalQuantity -= rule.requiredQuantity
      applications++
    }

    if (savings === 0) {
      return null
    }

    const originalPrice = appliedItems.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0)

    return {
      ruleId: rule.id,
      ruleName: rule.name,
      originalPrice,
      discountedPrice: originalPrice - savings,
      savings,
      appliedItems
    }
  }

  /**
   * Apply Fixed Bundle rule (specific products at fixed price)
   */
  private static applyFixedBundleRule(basket: BasketModel, rule: BundleRule): BundleApplication | null {
    if (!rule.requiredProducts || !rule.fixedPrice) {
      return null
    }

    const basketProductIds = basket.Products!.map(p => p.id)
    const hasAllRequiredProducts = rule.requiredProducts.every(productId => 
      basketProductIds.includes(productId)
    )

    if (!hasAllRequiredProducts) {
      return null
    }

    const bundleProducts = basket.Products!.filter(product => 
      rule.requiredProducts!.includes(product.id)
    )

    const originalPrice = bundleProducts.reduce((sum, product) => {
      const quantity = (product as any).BasketItem?.quantity || 1
      return sum + (product.price * Math.min(quantity, 1)) // Only apply to one of each product
    }, 0)

    const savings = originalPrice - rule.fixedPrice
    
    if (savings <= 0) {
      return null
    }

    const appliedItems = bundleProducts.map(product => ({
      productId: product.id,
      quantity: 1,
      unitPrice: product.price,
      discountApplied: product.price - (rule.fixedPrice! / bundleProducts.length)
    }))

    return {
      ruleId: rule.id,
      ruleName: rule.name,
      originalPrice,
      discountedPrice: rule.fixedPrice,
      savings,
      appliedItems
    }
  }

  /**
   * Apply Percentage Off rule
   */
  private static applyPercentageOffRule(basket: BasketModel, rule: BundleRule): BundleApplication | null {
    if (!rule.discountPercentage || !rule.categories) {
      return null
    }

    const eligibleItems = basket.Products!.filter(product => 
      this.isProductInCategories(product, rule.categories!)
    )

    if (eligibleItems.length < (rule.minItems || 1)) {
      return null
    }

    let originalPrice = 0
    const appliedItems: any[] = []

    for (const product of eligibleItems) {
      const quantity = (product as any).BasketItem?.quantity || 1
      const itemTotal = product.price * quantity
      const discount = itemTotal * (rule.discountPercentage / 100)
      
      originalPrice += itemTotal
      appliedItems.push({
        productId: product.id,
        quantity,
        unitPrice: product.price,
        discountApplied: discount
      })
    }

    const savings = originalPrice * (rule.discountPercentage / 100)

    return {
      ruleId: rule.id,
      ruleName: rule.name,
      originalPrice,
      discountedPrice: originalPrice - savings,
      savings,
      appliedItems
    }
  }

  /**
   * Apply Category Discount rule
   */
  private static applyCategoryDiscountRule(basket: BasketModel, rule: BundleRule): BundleApplication | null {
    return this.applyPercentageOffRule(basket, rule) // Same logic as percentage off
  }

  /**
   * Check if product belongs to specified categories
   */
  private static isProductInCategories(product: ProductModel, categories: string[]): boolean {
    const productName = product.name.toLowerCase()
    const productDescription = product.description.toLowerCase()
    
    return categories.some(category => {
      const cat = category.toLowerCase()
      return productName.includes(cat) || 
             productDescription.includes(cat) ||
             this.getCategoryFromProduct(product) === cat
    })
  }

  /**
   * Determine product category from name and description
   */
  private static getCategoryFromProduct(product: ProductModel): string {
    const text = (product.name + ' ' + product.description).toLowerCase()
    
    if (text.includes('smart') || text.includes('tech') || text.includes('wireless')) return 'tech'
    if (text.includes('food') || text.includes('chocolate') || text.includes('ramen')) return 'food'
    if (text.includes('beer') || text.includes('coffee') || text.includes('drink')) return 'beverages'
    if (text.includes('game') || text.includes('gaming')) return 'gaming'
    if (text.includes('eco') || text.includes('sustainable')) return 'eco'
    if (text.includes('fitness') || text.includes('health')) return 'fitness'
    
    return 'general'
  }

  /**
   * Get the best bundle combination for a basket
   */
  public static getBestBundleCombination(basket: BasketModel): BundleApplication[] {
    const allApplications = this.calculateBundleDiscounts(basket)
    
    // Simple greedy approach: select non-overlapping bundles with highest savings
    const selectedApplications: BundleApplication[] = []
    const usedProductIds = new Set<number>()
    
    for (const application of allApplications) {
      // Check if any products in this application are already used
      const hasOverlap = application.appliedItems.some(item => 
        usedProductIds.has(item.productId)
      )
      
      if (!hasOverlap) {
        selectedApplications.push(application)
        application.appliedItems.forEach(item => 
          usedProductIds.add(item.productId)
        )
      }
    }
    
    return selectedApplications
  }

  /**
   * Calculate total savings from bundle applications
   */
  public static calculateTotalSavings(applications: BundleApplication[]): number {
    return applications.reduce((total, app) => total + app.savings, 0)
  }

  /**
   * Validate bundle rule configuration
   */
  public static validateBundleRule(rule: BundleRule): string[] {
    const errors: string[] = []
    
    if (!rule.name || rule.name.trim().length === 0) {
      errors.push('Bundle rule name is required')
    }
    
    if (rule.startDate >= rule.endDate) {
      errors.push('Start date must be before end date')
    }
    
    switch (rule.type) {
      case 'buy_x_get_y':
        if (!rule.requiredQuantity || rule.requiredQuantity <= 0) {
          errors.push('Required quantity must be greater than 0')
        }
        if (!rule.freeQuantity || rule.freeQuantity <= 0) {
          errors.push('Free quantity must be greater than 0')
        }
        if (!rule.categories || rule.categories.length === 0) {
          errors.push('Categories are required for buy X get Y rules')
        }
        break
        
      case 'fixed_bundle':
        if (!rule.requiredProducts || rule.requiredProducts.length === 0) {
          errors.push('Required products are needed for fixed bundle rules')
        }
        if (!rule.fixedPrice || rule.fixedPrice <= 0) {
          errors.push('Fixed price must be greater than 0')
        }
        break
        
      case 'percentage_off':
      case 'category_discount':
        if (!rule.discountPercentage || rule.discountPercentage <= 0 || rule.discountPercentage > 100) {
          errors.push('Discount percentage must be between 0 and 100')
        }
        if (!rule.categories || rule.categories.length === 0) {
          errors.push('Categories are required for percentage off rules')
        }
        break
    }
    
    return errors
  }

  /**
   * Add a new bundle rule
   */
  public static addBundleRule(rule: BundleRule): boolean {
    const errors = this.validateBundleRule(rule)
    if (errors.length > 0) {
      console.error('Bundle rule validation errors:', errors)
      return false
    }
    
    this.bundleRules.push(rule)
    return true
  }

  /**
   * Get all bundle rules
   */
  public static getAllBundleRules(): BundleRule[] {
    return [...this.bundleRules]
  }

  /**
   * Get active bundle rules
   */
  public static getActiveBundleRules(): BundleRule[] {
    const now = new Date()
    return this.bundleRules.filter(rule => 
      rule.isActive && 
      now >= rule.startDate && 
      now <= rule.endDate
    )
  }
}