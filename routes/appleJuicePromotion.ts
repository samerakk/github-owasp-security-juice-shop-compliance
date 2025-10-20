/* 
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors. 
 * SPDX-License-Identifier: MIT 
 */

import { type Request, type Response, type NextFunction } from 'express'
import { ProductModel } from '../models/product'

interface PromotionConfig {
  productId: number
  productName: string
  originalPrice: number
  discountPercentage: number
  startDate: Date
  endDate: Date
  isActive: boolean
}

// Apple Juice promotion configuration
const APPLE_JUICE_PROMOTION: PromotionConfig = {
  productId: 1, // Apple Juice (1000ml) is typically the first product
  productName: 'Apple Juice (1000ml)',
  originalPrice: 1.99,
  discountPercentage: 50,
  startDate: new Date(), // Start immediately
  endDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
  isActive: true
}

/**
 * Check if the Apple Juice promotion is currently active
 */
export const isPromotionActive = (): boolean => {
  const now = new Date()
  return APPLE_JUICE_PROMOTION.isActive && 
         now >= APPLE_JUICE_PROMOTION.startDate && 
         now <= APPLE_JUICE_PROMOTION.endDate
}

/**
 * Get the discounted price for Apple Juice if promotion is active
 */
export const getPromotionalPrice = (originalPrice: number): number => {
  if (!isPromotionActive()) {
    return originalPrice
  }
  
  const discountAmount = originalPrice * (APPLE_JUICE_PROMOTION.discountPercentage / 100)
  return Math.round((originalPrice - discountAmount) * 100) / 100 // Round to 2 decimal places
}

/**
 * Get promotion details
 */
export const getPromotionDetails = () => {
  return {
    ...APPLE_JUICE_PROMOTION,
    discountedPrice: getPromotionalPrice(APPLE_JUICE_PROMOTION.originalPrice),
    timeRemaining: isPromotionActive() ? APPLE_JUICE_PROMOTION.endDate.getTime() - Date.now() : 0
  }
}

/**
 * Apply promotional pricing to Apple Juice product
 */
export const applyPromotionalPricing = (product: any): any => {
  if (product.id === APPLE_JUICE_PROMOTION.productId && isPromotionActive()) {
    return {
      ...product,
      originalPrice: product.price,
      price: getPromotionalPrice(product.price),
      isOnPromotion: true,
      promotionDetails: {
        discountPercentage: APPLE_JUICE_PROMOTION.discountPercentage,
        endDate: APPLE_JUICE_PROMOTION.endDate,
        timeRemaining: APPLE_JUICE_PROMOTION.endDate.getTime() - Date.now()
      }
    }
  }
  return product
}

/**
 * Middleware to apply promotional pricing to products in API responses
 */
export const applyPromotionalPricingMiddleware = () => {
  return (req: Request, res: Response, next: NextFunction) => {
    const originalJson = res.json
    
    res.json = function(data: any) {
      // Apply promotional pricing to product data
      if (data && typeof data === 'object') {
        if (Array.isArray(data)) {
          // Handle array of products
          data = data.map(item => applyPromotionalPricing(item))
        } else if (data.data && Array.isArray(data.data)) {
          // Handle wrapped array of products
          data.data = data.data.map((item: any) => applyPromotionalPricing(item))
        } else if (data.id) {
          // Handle single product
          data = applyPromotionalPricing(data)
        }
      }
      
      return originalJson.call(this, data)
    }
    
    next()
  }
}

/**
 * Route handler to get current promotion status
 */
module.exports.getPromotionStatus = () => {
  return (req: Request, res: Response) => {
    try {
      const promotionDetails = getPromotionDetails()
      res.json({
        success: true,
        promotion: promotionDetails
      })
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to get promotion status'
      })
    }
  }
}

/**
 * Route handler to validate promotional discount for basket items
 */
module.exports.validatePromotionalDiscount = () => {
  return (req: Request, res: Response) => {
    try {
      const { productId, quantity = 1 } = req.body
      
      if (productId === APPLE_JUICE_PROMOTION.productId && isPromotionActive()) {
        const originalPrice = APPLE_JUICE_PROMOTION.originalPrice
        const discountedPrice = getPromotionalPrice(originalPrice)
        const totalSavings = (originalPrice - discountedPrice) * quantity
        
        res.json({
          success: true,
          isPromotional: true,
          originalPrice,
          discountedPrice,
          discountPercentage: APPLE_JUICE_PROMOTION.discountPercentage,
          quantity,
          totalSavings: Math.round(totalSavings * 100) / 100,
          promotionEndTime: APPLE_JUICE_PROMOTION.endDate
        })
      } else {
        res.json({
          success: true,
          isPromotional: false,
          message: 'No active promotion for this product'
        })
      }
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to validate promotional discount'
      })
    }
  }
}

/**
 * Route handler to extend promotion (admin only - for demo purposes)
 */
module.exports.extendPromotion = () => {
  return (req: Request, res: Response) => {
    try {
      const { hours = 24 } = req.body
      
      // Extend promotion by specified hours
      APPLE_JUICE_PROMOTION.endDate = new Date(APPLE_JUICE_PROMOTION.endDate.getTime() + hours * 60 * 60 * 1000)
      
      res.json({
        success: true,
        message: `Promotion extended by ${hours} hours`,
        newEndDate: APPLE_JUICE_PROMOTION.endDate
      })
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to extend promotion'
      })
    }
  }
}

/**
 * Automatic cleanup function to deactivate expired promotions
 */
export const cleanupExpiredPromotions = (): void => {
  if (APPLE_JUICE_PROMOTION.isActive && !isPromotionActive()) {
    APPLE_JUICE_PROMOTION.isActive = false
    console.log('Apple Juice promotion has expired and been deactivated')
  }
}

// Set up automatic cleanup every minute
setInterval(cleanupExpiredPromotions, 60000)

// Export the promotion configuration for use in other modules
export { APPLE_JUICE_PROMOTION }