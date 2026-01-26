/* 
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors. 
 * SPDX-License-Identifier: MIT 
 */

import { expect } from 'chai'
import { 
  isPromotionActive, 
  getPromotionalPrice, 
  getPromotionDetails, 
  applyPromotionalPricing,
  APPLE_JUICE_PROMOTION 
} from '../../routes/appleJuicePromotion'

describe('Apple Juice Promotion', () => {
  describe('isPromotionActive', () => {
    it('should return true when promotion is active and within date range', () => {
      // Since the promotion is set to be active for 3 days from creation
      const result = isPromotionActive()
      expect(result).to.be.true
    })

    it('should handle promotion configuration correctly', () => {
      expect(APPLE_JUICE_PROMOTION.productId).to.equal(1)
      expect(APPLE_JUICE_PROMOTION.productName).to.equal('Apple Juice (1000ml)')
      expect(APPLE_JUICE_PROMOTION.discountPercentage).to.equal(50)
      expect(APPLE_JUICE_PROMOTION.originalPrice).to.equal(1.99)
    })
  })

  describe('getPromotionalPrice', () => {
    it('should return 50% discounted price when promotion is active', () => {
      const originalPrice = 1.99
      const discountedPrice = getPromotionalPrice(originalPrice)
      
      if (isPromotionActive()) {
        expect(discountedPrice).to.equal(1.00) // 50% of 1.99 rounded to 2 decimal places
      } else {
        expect(discountedPrice).to.equal(originalPrice)
      }
    })

    it('should return original price when promotion is inactive', () => {
      // Temporarily disable promotion for this test
      const originalActiveState = APPLE_JUICE_PROMOTION.isActive
      APPLE_JUICE_PROMOTION.isActive = false
      
      const originalPrice = 1.99
      const result = getPromotionalPrice(originalPrice)
      
      expect(result).to.equal(originalPrice)
      
      // Restore original state
      APPLE_JUICE_PROMOTION.isActive = originalActiveState
    })

    it('should handle different price values correctly', () => {
      const testPrices = [0.99, 2.50, 5.00, 10.99]
      
      testPrices.forEach(price => {
        const discountedPrice = getPromotionalPrice(price)
        
        if (isPromotionActive()) {
          const expectedPrice = Math.round((price * 0.5) * 100) / 100
          expect(discountedPrice).to.equal(expectedPrice)
        } else {
          expect(discountedPrice).to.equal(price)
        }
      })
    })

    it('should round prices correctly to 2 decimal places', () => {
      const price = 1.99
      const discountedPrice = getPromotionalPrice(price)
      
      if (isPromotionActive()) {
        // 1.99 * 0.5 = 0.995, should round to 1.00
        expect(discountedPrice).to.equal(1.00)
        expect(discountedPrice.toString()).to.match(/^\d+\.\d{1,2}$/)
      }
    })
  })

  describe('getPromotionDetails', () => {
    it('should return complete promotion details', () => {
      const details = getPromotionDetails()
      
      expect(details).to.have.property('productId', 1)
      expect(details).to.have.property('productName', 'Apple Juice (1000ml)')
      expect(details).to.have.property('discountPercentage', 50)
      expect(details).to.have.property('originalPrice', 1.99)
      expect(details).to.have.property('discountedPrice')
      expect(details).to.have.property('timeRemaining')
      expect(details).to.have.property('startDate')
      expect(details).to.have.property('endDate')
      expect(details).to.have.property('isActive')
    })

    it('should calculate time remaining correctly', () => {
      const details = getPromotionDetails()
      
      if (isPromotionActive()) {
        expect(details.timeRemaining).to.be.greaterThan(0)
      } else {
        expect(details.timeRemaining).to.equal(0)
      }
    })

    it('should have consistent pricing calculations', () => {
      const details = getPromotionDetails()
      const expectedDiscountedPrice = getPromotionalPrice(details.originalPrice)
      
      expect(details.discountedPrice).to.equal(expectedDiscountedPrice)
    })
  })

  describe('applyPromotionalPricing', () => {
    it('should apply promotional pricing to Apple Juice product', () => {
      const appleJuiceProduct = {
        id: 1,
        name: 'Apple Juice (1000ml)',
        price: 1.99,
        description: 'The all-time classic.'
      }
      
      const result = applyPromotionalPricing(appleJuiceProduct)
      
      if (isPromotionActive()) {
        expect(result).to.have.property('originalPrice', 1.99)
        expect(result).to.have.property('price', 1.00)
        expect(result).to.have.property('isOnPromotion', true)
        expect(result).to.have.property('promotionDetails')
        expect(result.promotionDetails).to.have.property('discountPercentage', 50)
        expect(result.promotionDetails).to.have.property('endDate')
        expect(result.promotionDetails).to.have.property('timeRemaining')
      } else {
        expect(result).to.deep.equal(appleJuiceProduct)
      }
    })

    it('should not modify other products', () => {
      const otherProduct = {
        id: 2,
        name: 'Orange Juice (1000ml)',
        price: 2.99,
        description: 'Made from oranges hand-picked by Uncle Dittmeyer.'
      }
      
      const result = applyPromotionalPricing(otherProduct)
      expect(result).to.deep.equal(otherProduct)
    })

    it('should handle products without id gracefully', () => {
      const productWithoutId = {
        name: 'Test Product',
        price: 5.99
      }
      
      const result = applyPromotionalPricing(productWithoutId)
      expect(result).to.deep.equal(productWithoutId)
    })

    it('should preserve all original product properties', () => {
      const complexProduct = {
        id: 1,
        name: 'Apple Juice (1000ml)',
        price: 1.99,
        description: 'The all-time classic.',
        image: 'apple_juice.jpg',
        reviews: [{ text: 'Great!', author: 'user1' }],
        category: 'beverages',
        inStock: true
      }
      
      const result = applyPromotionalPricing(complexProduct)
      
      // Check that all original properties are preserved
      expect(result.name).to.equal(complexProduct.name)
      expect(result.description).to.equal(complexProduct.description)
      expect(result.image).to.equal(complexProduct.image)
      expect(result.reviews).to.deep.equal(complexProduct.reviews)
      expect(result.category).to.equal(complexProduct.category)
      expect(result.inStock).to.equal(complexProduct.inStock)
    })
  })

  describe('Promotion Time Validation', () => {
    it('should have valid start and end dates', () => {
      expect(APPLE_JUICE_PROMOTION.startDate).to.be.instanceOf(Date)
      expect(APPLE_JUICE_PROMOTION.endDate).to.be.instanceOf(Date)
      expect(APPLE_JUICE_PROMOTION.endDate.getTime()).to.be.greaterThan(APPLE_JUICE_PROMOTION.startDate.getTime())
    })

    it('should have reasonable promotion duration', () => {
      const durationMs = APPLE_JUICE_PROMOTION.endDate.getTime() - APPLE_JUICE_PROMOTION.startDate.getTime()
      const durationDays = durationMs / (1000 * 60 * 60 * 24)
      
      // Should be approximately 3 days
      expect(durationDays).to.be.greaterThan(2.9)
      expect(durationDays).to.be.lessThan(3.1)
    })
  })

  describe('Edge Cases', () => {
    it('should handle zero price correctly', () => {
      const result = getPromotionalPrice(0)
      expect(result).to.equal(0)
    })

    it('should handle very small prices correctly', () => {
      const result = getPromotionalPrice(0.01)
      if (isPromotionActive()) {
        expect(result).to.equal(0.01) // 50% of 0.01 rounded up
      } else {
        expect(result).to.equal(0.01)
      }
    })

    it('should handle large prices correctly', () => {
      const result = getPromotionalPrice(999.99)
      if (isPromotionActive()) {
        expect(result).to.equal(500.00) // 50% of 999.99
      } else {
        expect(result).to.equal(999.99)
      }
    })

    it('should handle null/undefined product gracefully', () => {
      expect(() => applyPromotionalPricing(null)).to.not.throw()
      expect(() => applyPromotionalPricing(undefined)).to.not.throw()
      
      const nullResult = applyPromotionalPricing(null)
      const undefinedResult = applyPromotionalPricing(undefined)
      
      expect(nullResult).to.be.null
      expect(undefinedResult).to.be.undefined
    })
  })
})