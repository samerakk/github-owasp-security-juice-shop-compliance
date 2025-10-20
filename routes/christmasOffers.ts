/* 
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { Request, Response, NextFunction } from 'express'
import { ProductModel } from '../models/product'
import { BasketModel } from '../models/basket'
import { BasketItemModel } from '../models/basketitem'
import { UserModel } from '../models/user'
import * as utils from '../lib/utils'
import * as challengeUtils from '../lib/challengeUtils'
import { challenges } from '../data/datacache'
import { Op } from 'sequelize'

interface ChristmasOffer {
  id: string
  name: string
  description: string
  discountType: 'percentage' | 'fixed' | 'bundle'
  discountValue: number
  minPurchase?: number
  maxDiscount?: number
  startDate: Date
  endDate: Date
  targetAgeGroup?: string
  categories?: string[]
}

interface ChristmasBundle {
  id: string
  name: string
  description: string
  products: number[]
  bundlePrice: number
  originalPrice: number
  savings: number
}

// Christmas offers data (in production, this would come from database)
const christmasOffers: ChristmasOffer[] = [
  {
    id: 'early-bird-2024',
    name: 'Early Bird Christmas Special',
    description: '20% off all Christmas products for early shoppers!',
    discountType: 'percentage',
    discountValue: 20,
    minPurchase: 50,
    maxDiscount: 100,
    startDate: new Date('2024-12-01'),
    endDate: new Date('2024-12-15'),
    targetAgeGroup: '20-30'
  },
  {
    id: 'last-minute-2024',
    name: 'Last Minute Christmas Rush',
    description: '25% off + free express shipping for last-minute shoppers!',
    discountType: 'percentage',
    discountValue: 25,
    minPurchase: 60,
    maxDiscount: 150,
    startDate: new Date('2024-12-20'),
    endDate: new Date('2024-12-25'),
    targetAgeGroup: '20-30'
  },
  {
    id: 'new-year-2025',
    name: 'New Year Resolution Bundle',
    description: '30% off fitness and wellness products for your 2025 goals!',
    discountType: 'percentage',
    discountValue: 30,
    minPurchase: 100,
    maxDiscount: 200,
    startDate: new Date('2024-12-26'),
    endDate: new Date('2025-01-15'),
    categories: ['fitness', 'wellness']
  }
]

const christmasBundles: ChristmasBundle[] = [
  {
    id: 'tech-bundle-2024',
    name: 'Tech Lover\'s Christmas Bundle',
    description: 'Smart lights + Wireless charging tree + Karaoke ornament',
    products: [1, 2, 3], // Product IDs would be dynamic in production
    bundlePrice: 349.99,
    originalPrice: 429.97,
    savings: 79.98
  },
  {
    id: 'foodie-bundle-2024',
    name: 'Foodie Holiday Experience',
    description: 'Premium food and beverage collection',
    products: [4, 5, 6],
    bundlePrice: 149.99,
    originalPrice: 189.97,
    savings: 39.98
  }
]

// Get all active Christmas offers
module.exports.getChristmasOffers = () => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const now = new Date()
      const activeOffers = christmasOffers.filter(offer => 
        now >= offer.startDate && now <= offer.endDate
      )

      // Add challenge solving logic
      challengeUtils.solveIf(challenges.christmasSpecialChallenge, () => {
        return activeOffers.length > 0
      })

      res.json({
        status: 'success',
        data: activeOffers.map(offer => ({
          ...offer,
          isActive: true,
          timeRemaining: offer.endDate.getTime() - now.getTime()
        }))
      })
    } catch (error) {
      next(error)
    }
  }
}

// Get Christmas products with special pricing
module.exports.getChristmasProducts = () => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = parseInt(req.query.page as string) || 1
      const limit = parseInt(req.query.limit as string) || 12
      const category = req.query.category as string
      const ageGroup = req.query.ageGroup as string

      const offset = (page - 1) * limit
      const whereClause: any = {}

      // Filter by Christmas special products
      if (category) {
        whereClause.name = { [Op.like]: `%${category}%` }
      }

      // In a real implementation, we would have isChristmasSpecial field
      whereClause.description = { [Op.like]: '%Christmas%' }

      const products = await ProductModel.findAndCountAll({
        where: whereClause,
        limit,
        offset,
        order: [['createdAt', 'DESC']]
      })

      // Apply Christmas pricing logic
      const christmasProducts = products.rows.map(product => {
        const christmasPrice = calculateChristmasPrice(product, ageGroup)
        return {
          ...product.toJSON(),
          originalPrice: product.price,
          christmasPrice,
          discount: ((product.price - christmasPrice) / product.price * 100).toFixed(0),
          isChristmasSpecial: true,
          christmasCategory: getCategoryFromName(product.name)
        }
      })

      res.json({
        status: 'success',
        data: christmasProducts,
        pagination: {
          page,
          limit,
          total: products.count,
          pages: Math.ceil(products.count / limit)
        }
      })
    } catch (error) {
      next(error)
    }
  }
}

// Get Christmas bundles
module.exports.getChristmasBundles = () => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json({
        status: 'success',
        data: christmasBundles.map(bundle => ({
          ...bundle,
          savingsPercentage: ((bundle.savings / bundle.originalPrice) * 100).toFixed(0)
        }))
      })
    } catch (error) {
      next(error)
    }
  }
}

// Apply Christmas discount to basket
module.exports.applyChristmasDiscount = () => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const basketId = req.params.basketId
      const offerId = req.body.offerId
      const userId = req.body.UserId

      const basket = await BasketModel.findByPk(basketId, {
        include: [{
          model: ProductModel,
          through: { attributes: ['quantity'] }
        }]
      })

      if (!basket) {
        return res.status(404).json({
          status: 'error',
          message: 'Basket not found'
        })
      }

      const offer = christmasOffers.find(o => o.id === offerId)
      if (!offer) {
        return res.status(404).json({
          status: 'error',
          message: 'Christmas offer not found'
        })
      }

      // Check if offer is active
      const now = new Date()
      if (now < offer.startDate || now > offer.endDate) {
        return res.status(400).json({
          status: 'error',
          message: 'Christmas offer is not currently active'
        })
      }

      // Calculate basket total
      const basketTotal = calculateBasketTotal(basket)

      // Check minimum purchase requirement
      if (offer.minPurchase && basketTotal < offer.minPurchase) {
        return res.status(400).json({
          status: 'error',
          message: `Minimum purchase of $${offer.minPurchase} required for this offer`
        })
      }

      // Calculate discount
      let discountAmount = 0
      if (offer.discountType === 'percentage') {
        discountAmount = (basketTotal * offer.discountValue) / 100
      } else if (offer.discountType === 'fixed') {
        discountAmount = offer.discountValue
      }

      // Apply maximum discount limit
      if (offer.maxDiscount && discountAmount > offer.maxDiscount) {
        discountAmount = offer.maxDiscount
      }

      // Check age targeting
      if (offer.targetAgeGroup && userId) {
        const user = await UserModel.findByPk(userId)
        if (user && isTargetAgeGroup(user, offer.targetAgeGroup)) {
          discountAmount *= 1.05 // 5% bonus for target age group
        }
      }

      res.json({
        status: 'success',
        data: {
          offerId: offer.id,
          offerName: offer.name,
          basketTotal,
          discountAmount: Math.round(discountAmount * 100) / 100,
          finalTotal: basketTotal - discountAmount,
          savings: Math.round(discountAmount * 100) / 100
        }
      })
    } catch (error) {
      next(error)
    }
  }
}

// Get Christmas offer analytics
module.exports.getChristmasAnalytics = () => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      // In production, this would query actual usage data
      const analytics = {
        totalOffers: christmasOffers.length,
        activeOffers: christmasOffers.filter(offer => {
          const now = new Date()
          return now >= offer.startDate && now <= offer.endDate
        }).length,
        totalBundles: christmasBundles.length,
        estimatedSavings: christmasBundles.reduce((total, bundle) => total + bundle.savings, 0),
        popularCategories: ['tech', 'food', 'beverages', 'gaming'],
        conversionRate: 0.12, // 12% conversion rate
        averageOrderValue: 125.50
      }

      res.json({
        status: 'success',
        data: analytics
      })
    } catch (error) {
      next(error)
    }
  }
}

// Helper functions
function calculateChristmasPrice(product: any, ageGroup?: string): number {
  let discount = 0.15 // Base 15% Christmas discount
  
  // Additional discount for target age group
  if (ageGroup === '20-30') {
    discount += 0.05 // Additional 5% for 20-30 age group
  }
  
  // Category-specific discounts
  const category = getCategoryFromName(product.name)
  if (category === 'tech') {
    discount += 0.05 // Additional 5% for tech products
  }
  
  const discountedPrice = product.price * (1 - discount)
  return Math.round(discountedPrice * 100) / 100
}

function getCategoryFromName(productName: string): string {
  const name = productName.toLowerCase()
  if (name.includes('smart') || name.includes('tech') || name.includes('wireless')) return 'tech'
  if (name.includes('food') || name.includes('chocolate') || name.includes('ramen')) return 'food'
  if (name.includes('beer') || name.includes('coffee') || name.includes('drink')) return 'beverages'
  if (name.includes('game') || name.includes('gaming')) return 'gaming'
  if (name.includes('eco') || name.includes('sustainable')) return 'eco'
  if (name.includes('fitness') || name.includes('health')) return 'fitness'
  return 'general'
}

function calculateBasketTotal(basket: any): number {
  if (!basket.Products) return 0
  
  return basket.Products.reduce((total: number, product: any) => {
    const quantity = product.BasketItem?.quantity || 1
    return total + (product.price * quantity)
  }, 0)
}

function isTargetAgeGroup(user: any, targetAgeGroup: string): boolean {
  // In production, this would calculate age from user's birth date
  // For demo purposes, we'll assume users in target age group
  return targetAgeGroup === '20-30'
}

// Countdown timer for Christmas offers
module.exports.getChristmasCountdown = () => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const christmasDate = new Date('2024-12-25T00:00:00Z')
      const now = new Date()
      const timeRemaining = christmasDate.getTime() - now.getTime()
      
      if (timeRemaining <= 0) {
        return res.json({
          status: 'success',
          data: {
            message: 'Christmas has passed! Check out our New Year offers!',
            timeRemaining: 0
          }
        })
      }
      
      const days = Math.floor(timeRemaining / (1000 * 60 * 60 * 24))
      const hours = Math.floor((timeRemaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const minutes = Math.floor((timeRemaining % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((timeRemaining % (1000 * 60)) / 1000)
      
      res.json({
        status: 'success',
        data: {
          days,
          hours,
          minutes,
          seconds,
          timeRemaining,
          message: `${days} days, ${hours} hours, ${minutes} minutes until Christmas!`
        }
      })
    } catch (error) {
      next(error)
    }
  }
}