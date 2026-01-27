/* 
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { DiscountService } from '../../lib/discountService'

describe('DiscountService', () => {
  const mockProduct = {
    name: 'Apple Juice (1000ml)',
    price: 1.99
  }

  const activePromotion = {
    discount: 50,
    startDate: '2024-01-01T00:00:00Z',
    endDate: '2024-12-31T23:59:59Z',
    active: true
  }

  const expiredPromotion = {
    discount: 50,
    startDate: '2020-01-01T00:00:00Z',
    endDate: '2020-01-03T23:59:59Z',
    active: true
  }

  const inactivePromotion = {
    discount: 50,
    startDate: '2024-01-01T00:00:00Z',
    endDate: '2024-12-31T23:59:59Z',
    active: false
  }

  describe('isPromotionActive', () => {
    it('should return true for active promotion within date range', () => {
      const result = DiscountService.isPromotionActive(activePromotion)
      expect(result).toBe(true)
    })

    it('should return false for expired promotion', () => {
      const result = DiscountService.isPromotionActive(expiredPromotion)
      expect(result).toBe(false)
    })

    it('should return false for inactive promotion', () => {
      const result = DiscountService.isPromotionActive(inactivePromotion)
      expect(result).toBe(false)
    })
  })

  describe('calculatePromotionalPrice', () => {
    it('should return promotional price for active promotion', () => {
      const productWithPromotion = { ...mockProduct, promotion: activePromotion }
      const result = DiscountService.calculatePromotionalPrice(productWithPromotion)
      expect(result).toBe(1.00) // 50% off 1.99 = 0.995, rounded to 1.00
    })

    it('should return original price for expired promotion', () => {
      const productWithPromotion = { ...mockProduct, promotion: expiredPromotion }
      const result = DiscountService.calculatePromotionalPrice(productWithPromotion)
      expect(result).toBe(1.99)
    })

    it('should return original price for inactive promotion', () => {
      const productWithPromotion = { ...mockProduct, promotion: inactivePromotion }
      const result = DiscountService.calculatePromotionalPrice(productWithPromotion)
      expect(result).toBe(1.99)
    })

    it('should return original price for product without promotion', () => {
      const result = DiscountService.calculatePromotionalPrice(mockProduct)
      expect(result).toBe(1.99)
    })
  })

  describe('getActivePromotion', () => {
    it('should return promotion details for active promotion', () => {
      const productWithPromotion = { ...mockProduct, promotion: activePromotion }
      const result = DiscountService.getActivePromotion(productWithPromotion)
      expect(result).toEqual(activePromotion)
    })

    it('should return null for expired promotion', () => {
      const productWithPromotion = { ...mockProduct, promotion: expiredPromotion }
      const result = DiscountService.getActivePromotion(productWithPromotion)
      expect(result).toBe(null)
    })

    it('should return null for product without promotion', () => {
      const result = DiscountService.getActivePromotion(mockProduct)
      expect(result).toBe(null)
    })
  })

  describe('hasActivePromotion', () => {
    it('should return true for product with active promotion', () => {
      const productWithPromotion = { ...mockProduct, promotion: activePromotion }
      const result = DiscountService.hasActivePromotion(productWithPromotion)
      expect(result).toBe(true)
    })

    it('should return false for product with expired promotion', () => {
      const productWithPromotion = { ...mockProduct, promotion: expiredPromotion }
      const result = DiscountService.hasActivePromotion(productWithPromotion)
      expect(result).toBe(false)
    })

    it('should return false for product without promotion', () => {
      const result = DiscountService.hasActivePromotion(mockProduct)
      expect(result).toBe(false)
    })
  })

  describe('getDiscountAmount', () => {
    it('should return correct discount amount for active promotion', () => {
      const productWithPromotion = { ...mockProduct, promotion: activePromotion }
      const result = DiscountService.getDiscountAmount(productWithPromotion)
      expect(result).toBe(0.995) // 50% of 1.99
    })

    it('should return 0 for expired promotion', () => {
      const productWithPromotion = { ...mockProduct, promotion: expiredPromotion }
      const result = DiscountService.getDiscountAmount(productWithPromotion)
      expect(result).toBe(0)
    })

    it('should return 0 for product without promotion', () => {
      const result = DiscountService.getDiscountAmount(mockProduct)
      expect(result).toBe(0)
    })
  })

  describe('getPromotionInfo', () => {
    it('should return complete promotion info for active promotion', () => {
      const productWithPromotion = { ...mockProduct, promotion: activePromotion }
      const result = DiscountService.getPromotionInfo(productWithPromotion)
      
      expect(result.hasPromotion).toBe(true)
      expect(result.originalPrice).toBe(1.99)
      expect(result.promotionalPrice).toBe(1.00)
      expect(result.discountAmount).toBe(0.995)
      expect(result.discountPercentage).toBe(50)
      expect(result.promotion).toEqual(activePromotion)
    })

    it('should return info without promotion for expired promotion', () => {
      const productWithPromotion = { ...mockProduct, promotion: expiredPromotion }
      const result = DiscountService.getPromotionInfo(productWithPromotion)
      
      expect(result.hasPromotion).toBe(false)
      expect(result.originalPrice).toBe(1.99)
      expect(result.promotionalPrice).toBe(1.99)
      expect(result.discountAmount).toBe(0)
      expect(result.discountPercentage).toBe(0)
      expect(result.promotion).toBe(null)
    })

    it('should return info without promotion for product without promotion', () => {
      const result = DiscountService.getPromotionInfo(mockProduct)
      
      expect(result.hasPromotion).toBe(false)
      expect(result.originalPrice).toBe(1.99)
      expect(result.promotionalPrice).toBe(1.99)
      expect(result.discountAmount).toBe(0)
      expect(result.discountPercentage).toBe(0)
      expect(result.promotion).toBe(null)
    })
  })

  describe('3-day promotional period validation', () => {
    it('should handle 3-day promotional period correctly', () => {
      const threeDayPromotion = {
        discount: 50,
        startDate: '2024-01-01T00:00:00Z',
        endDate: '2024-01-04T00:00:00Z', // 3 days later
        active: true
      }

      const productWithPromotion = { ...mockProduct, promotion: threeDayPromotion }
      
      // Mock current date to be within the 3-day period
      const originalDate = Date
      const mockDate = new Date('2024-01-02T12:00:00Z')
      global.Date = jest.fn(() => mockDate) as any
      global.Date.now = jest.fn(() => mockDate.getTime())

      const result = DiscountService.getPromotionInfo(productWithPromotion)
      expect(result.hasPromotion).toBe(true)
      expect(result.discountPercentage).toBe(50)

      // Restore original Date
      global.Date = originalDate
    })
  })
})