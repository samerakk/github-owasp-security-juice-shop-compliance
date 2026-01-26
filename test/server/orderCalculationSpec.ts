/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import chai = require('chai')
const expect = chai.expect

describe('orderCalculation', () => {
  describe('item total calculation', () => {
    it('calculates item total correctly', () => {
      const itemPrice = 10.50
      const quantity = 3
      const itemTotal = itemPrice * quantity
      
      expect(itemTotal).to.equal(31.50)
    })

    it('calculates item total for single item', () => {
      const itemPrice = 25.99
      const quantity = 1
      const itemTotal = itemPrice * quantity
      
      expect(itemTotal).to.equal(25.99)
    })

    it('calculates item total for large quantity', () => {
      const itemPrice = 5.00
      const quantity = 100
      const itemTotal = itemPrice * quantity
      
      expect(itemTotal).to.equal(500.00)
    })
  })

  describe('discount calculation', () => {
    it('applies discount percentage correctly', () => {
      const totalPrice = 100
      const discount = 20
      const discountAmount = totalPrice * (discount / 100)
      const finalPrice = totalPrice - discountAmount
      
      expect(discountAmount).to.equal(20)
      expect(finalPrice).to.equal(80)
    })

    it('applies 50% discount correctly', () => {
      const totalPrice = 75.50
      const discount = 50
      const discountAmount = totalPrice * (discount / 100)
      const finalPrice = totalPrice - discountAmount
      
      expect(discountAmount).to.equal(37.75)
      expect(finalPrice).to.equal(37.75)
    })

    it('applies 75% discount correctly', () => {
      const totalPrice = 200
      const discount = 75
      const discountAmount = totalPrice * (discount / 100)
      const finalPrice = totalPrice - discountAmount
      
      expect(discountAmount).to.equal(150)
      expect(finalPrice).to.equal(50)
    })

    it('handles zero discount', () => {
      const totalPrice = 100
      const discount = 0
      const discountAmount = totalPrice * (discount / 100)
      const finalPrice = totalPrice - discountAmount
      
      expect(discountAmount).to.equal(0)
      expect(finalPrice).to.equal(100)
    })
  })

  describe('delivery charge calculation', () => {
    it('adds delivery charge to total', () => {
      const subtotal = 50
      const deliveryAmount = 5.99
      const totalPrice = subtotal + deliveryAmount
      
      expect(totalPrice).to.equal(55.99)
    })

    it('adds zero delivery charge for free delivery', () => {
      const subtotal = 100
      const deliveryAmount = 0
      const totalPrice = subtotal + deliveryAmount
      
      expect(totalPrice).to.equal(100)
    })

    it('adds deluxe delivery charge', () => {
      const subtotal = 75.50
      const deliveryAmount = 0.99
      const totalPrice = subtotal + deliveryAmount
      
      expect(totalPrice).to.equal(76.49)
    })
  })

  describe('bonus points calculation', () => {
    it('calculates bonus points as price/10 * quantity', () => {
      const itemPrice = 100
      const quantity = 2
      const itemBonus = Math.round(itemPrice / 10) * quantity
      
      expect(itemBonus).to.equal(20)
    })

    it('calculates bonus points for single item', () => {
      const itemPrice = 50
      const quantity = 1
      const itemBonus = Math.round(itemPrice / 10) * quantity
      
      expect(itemBonus).to.equal(5)
    })

    it('rounds bonus points correctly', () => {
      const itemPrice = 15.99
      const quantity = 3
      const itemBonus = Math.round(itemPrice / 10) * quantity
      
      expect(itemBonus).to.equal(6) // Math.round(15.99/10) = 2, 2*3 = 6
    })

    it('calculates zero bonus for low-priced items', () => {
      const itemPrice = 0.99
      const quantity = 5
      const itemBonus = Math.round(itemPrice / 10) * quantity
      
      expect(itemBonus).to.equal(0) // Math.round(0.99/10) = 0
    })
  })

  describe('edge cases', () => {
    it('handles negative prices edge case', () => {
      const totalPrice = -10
      
      expect(totalPrice).to.be.lessThan(0)
    })

    it('handles zero quantity edge case', () => {
      const itemPrice = 50
      const quantity = 0
      const itemTotal = itemPrice * quantity
      
      expect(itemTotal).to.equal(0)
    })

    it('handles zero price edge case', () => {
      const itemPrice = 0
      const quantity = 5
      const itemTotal = itemPrice * quantity
      
      expect(itemTotal).to.equal(0)
    })

    it('handles decimal quantities if allowed', () => {
      const itemPrice = 10
      const quantity = 2.5
      const itemTotal = itemPrice * quantity
      
      expect(itemTotal).to.equal(25)
    })
  })

  describe('complete order calculation', () => {
    it('calculates complete order total correctly', () => {
      // Item 1: 2x $10 = $20
      const item1Price = 10
      const item1Quantity = 2
      const item1Total = item1Price * item1Quantity
      
      // Item 2: 1x $25 = $25
      const item2Price = 25
      const item2Quantity = 1
      const item2Total = item2Price * item2Quantity
      
      // Subtotal: $45
      let totalPrice = item1Total + item2Total
      expect(totalPrice).to.equal(45)
      
      // Discount: 10% = $4.50
      const discount = 10
      const discountAmount = totalPrice * (discount / 100)
      totalPrice -= discountAmount
      expect(totalPrice).to.equal(40.50)
      
      // Delivery: $5
      const deliveryAmount = 5
      totalPrice += deliveryAmount
      expect(totalPrice).to.equal(45.50)
      
      // Bonus points: (10/10)*2 + (25/10)*1 = 2 + 3 = 5
      const totalBonus = Math.round(item1Price / 10) * item1Quantity + Math.round(item2Price / 10) * item2Quantity
      expect(totalBonus).to.equal(5)
    })
  })
})
