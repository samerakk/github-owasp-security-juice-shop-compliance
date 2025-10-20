/* 
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

interface PromotionConfig {
  discount: number
  startDate: string
  endDate: string
  active: boolean
}

interface ProductWithPromotion {
  name: string
  price: number
  promotion?: PromotionConfig
}

/**
 * Service for managing promotional discounts on products
 */
export class DiscountService {
  /**
   * Check if a promotion is currently active
   * @param promotion The promotion configuration
   * @returns true if the promotion is active and within the valid date range
   */
  static isPromotionActive(promotion: PromotionConfig): boolean {
    if (!promotion.active) {
      return false
    }

    const now = new Date()
    const startDate = new Date(promotion.startDate)
    const endDate = new Date(promotion.endDate)

    return now >= startDate && now <= endDate
  }

  /**
   * Calculate the promotional price for a product
   * @param product The product with potential promotion
   * @returns The promotional price if active, otherwise the original price
   */
  static calculatePromotionalPrice(product: ProductWithPromotion): number {
    if (!product.promotion || !this.isPromotionActive(product.promotion)) {
      return product.price
    }

    const discountAmount = (product.price * product.promotion.discount) / 100
    return Math.round((product.price - discountAmount) * 100) / 100
  }

  /**
   * Get promotion details for a product
   * @param product The product with potential promotion
   * @returns Promotion details if active, null otherwise
   */
  static getActivePromotion(product: ProductWithPromotion): PromotionConfig | null {
    if (!product.promotion || !this.isPromotionActive(product.promotion)) {
      return null
    }

    return product.promotion
  }

  /**
   * Check if a product has an active promotion
   * @param product The product to check
   * @returns true if the product has an active promotion
   */
  static hasActivePromotion(product: ProductWithPromotion): boolean {
    return this.getActivePromotion(product) !== null
  }

  /**
   * Get the discount amount for a product
   * @param product The product with potential promotion
   * @returns The discount amount if promotion is active, 0 otherwise
   */
  static getDiscountAmount(product: ProductWithPromotion): number {
    if (!product.promotion || !this.isPromotionActive(product.promotion)) {
      return 0
    }

    return (product.price * product.promotion.discount) / 100
  }

  /**
   * Get promotion status and pricing information for a product
   * @param product The product to analyze
   * @returns Object with promotion status and pricing details
   */
  static getPromotionInfo(product: ProductWithPromotion) {
    const hasPromotion = this.hasActivePromotion(product)
    const originalPrice = product.price
    const promotionalPrice = this.calculatePromotionalPrice(product)
    const discountAmount = this.getDiscountAmount(product)
    const promotion = this.getActivePromotion(product)

    return {
      hasPromotion,
      originalPrice,
      promotionalPrice,
      discountAmount,
      discountPercentage: promotion?.discount || 0,
      promotion
    }
  }
}

export default DiscountService