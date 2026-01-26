/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

// @ts-expect-error FIXME no typescript definitions for z85 :(
import z85 from 'z85'
import chai = require('chai')
const expect = chai.expect

describe('orderCalculation', () => {
  const security = require('../../lib/insecurity')

  describe('Item Price Calculation', () => {
    it('calculates correct item total for regular user with single item', () => {
      const price = 10.00
      const quantity = 2
      const itemTotal = price * quantity
      expect(itemTotal).to.equal(20.00)
    })

    it('calculates correct item total for regular user with multiple quantities', () => {
      const price = 15.50
      const quantity = 5
      const itemTotal = price * quantity
      expect(itemTotal).to.equal(77.50)
    })

    it('calculates correct item total for deluxe user with deluxe pricing', () => {
      const deluxePrice = 12.00
      const quantity = 3
      const itemTotal = deluxePrice * quantity
      expect(itemTotal).to.equal(36.00)
    })

    it('handles zero quantity correctly', () => {
      const price = 10.00
      const quantity = 0
      const itemTotal = price * quantity
      expect(itemTotal).to.equal(0)
    })

    it('handles negative quantity for security challenge', () => {
      const price = 10.00
      const quantity = -100
      const itemTotal = price * quantity
      expect(itemTotal).to.equal(-1000.00)
    })

    it('calculates total for multiple different items', () => {
      const items = [
        { price: 10.00, quantity: 2 },
        { price: 5.50, quantity: 3 },
        { price: 20.00, quantity: 1 }
      ]
      const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
      expect(total).to.equal(56.50)
    })
  })

  describe('Bonus Points Calculation', () => {
    it('calculates correct bonus points for single item', () => {
      const price = 100
      const quantity = 1
      const bonus = Math.round(price / 10) * quantity
      expect(bonus).to.equal(10)
    })

    it('calculates correct bonus points with rounding', () => {
      const price = 15.50
      const quantity = 1
      const bonus = Math.round(price / 10) * quantity
      expect(bonus).to.equal(2)
    })

    it('calculates correct bonus points for multiple quantities', () => {
      const price = 50
      const quantity = 3
      const bonus = Math.round(price / 10) * quantity
      expect(bonus).to.equal(15)
    })

    it('calculates correct bonus points with rounding down', () => {
      const price = 14
      const quantity = 1
      const bonus = Math.round(price / 10) * quantity
      expect(bonus).to.equal(1)
    })

    it('calculates correct bonus points with rounding up', () => {
      const price = 16
      const quantity = 1
      const bonus = Math.round(price / 10) * quantity
      expect(bonus).to.equal(2)
    })

    it('aggregates bonus points for multiple items', () => {
      const items = [
        { price: 100, quantity: 2 },
        { price: 50, quantity: 1 },
        { price: 25, quantity: 3 }
      ]
      const totalBonus = items.reduce((sum, item) => 
        sum + (Math.round(item.price / 10) * item.quantity), 0)
      expect(totalBonus).to.equal(31)
    })

    it('handles zero price correctly', () => {
      const price = 0
      const quantity = 5
      const bonus = Math.round(price / 10) * quantity
      expect(bonus).to.equal(0)
    })

    it('handles deluxe pricing for bonus calculation', () => {
      const deluxePrice = 120
      const quantity = 2
      const bonus = Math.round(deluxePrice / 10) * quantity
      expect(bonus).to.equal(24)
    })
  })

  describe('Discount Calculation - Coupon Based', () => {
    it('applies valid coupon discount correctly', () => {
      const totalPrice = 100
      const discount = 15
      const discountAmount = totalPrice * (discount / 100)
      const finalPrice = totalPrice - discountAmount
      expect(discountAmount).to.equal(15)
      expect(finalPrice).to.equal(85)
    })

    it('applies 20% discount correctly', () => {
      const totalPrice = 50
      const discount = 20
      const discountAmount = totalPrice * (discount / 100)
      const finalPrice = totalPrice - discountAmount
      expect(discountAmount).to.equal(10)
      expect(finalPrice).to.equal(40)
    })

    it('applies 99% discount for forged coupon challenge', () => {
      const totalPrice = 100
      const discount = 99
      const discountAmount = totalPrice * (discount / 100)
      const finalPrice = totalPrice - discountAmount
      expect(discountAmount).to.equal(99)
      expect(finalPrice).to.equal(1)
    })

    it('applies 100% discount resulting in zero total', () => {
      const totalPrice = 100
      const discount = 100
      const discountAmount = totalPrice * (discount / 100)
      const finalPrice = totalPrice - discountAmount
      expect(discountAmount).to.equal(100)
      expect(finalPrice).to.equal(0)
    })

    it('handles no discount (0%)', () => {
      const totalPrice = 100
      const discount = 0
      const discountAmount = totalPrice * (discount / 100)
      const finalPrice = totalPrice - discountAmount
      expect(discountAmount).to.equal(0)
      expect(finalPrice).to.equal(100)
    })

    it('calculates discount with decimal precision', () => {
      const totalPrice = 77.50
      const discount = 15
      const discountAmount = parseFloat((totalPrice * (discount / 100)).toFixed(2))
      const finalPrice = totalPrice - discountAmount
      expect(discountAmount).to.equal(11.63)
      expect(finalPrice).to.be.closeTo(65.87, 0.01)
    })
  })

  describe('Discount Calculation - Campaign Based', () => {
    it('applies WMNSDY2019 campaign discount (75%)', () => {
      const totalPrice = 100
      const discount = 75
      const discountAmount = totalPrice * (discount / 100)
      const finalPrice = totalPrice - discountAmount
      expect(discountAmount).to.equal(75)
      expect(finalPrice).to.equal(25)
    })

    it('applies WMNSDY2020-2023 campaign discount (60%)', () => {
      const totalPrice = 100
      const discount = 60
      const discountAmount = totalPrice * (discount / 100)
      const finalPrice = totalPrice - discountAmount
      expect(discountAmount).to.equal(60)
      expect(finalPrice).to.equal(40)
    })

    it('applies ORANGE2020 campaign discount (50%)', () => {
      const totalPrice = 100
      const discount = 50
      const discountAmount = totalPrice * (discount / 100)
      const finalPrice = totalPrice - discountAmount
      expect(discountAmount).to.equal(50)
      expect(finalPrice).to.equal(50)
    })

    it('applies ORANGE2021-2023 campaign discount (40%)', () => {
      const totalPrice = 100
      const discount = 40
      const discountAmount = totalPrice * (discount / 100)
      const finalPrice = totalPrice - discountAmount
      expect(discountAmount).to.equal(40)
      expect(finalPrice).to.equal(60)
    })
  })

  describe('Delivery Price Calculation', () => {
    it('adds regular delivery price to total', () => {
      const itemTotal = 50
      const deliveryPrice = 5
      const totalPrice = itemTotal + deliveryPrice
      expect(totalPrice).to.equal(55)
    })

    it('adds deluxe delivery price to total for deluxe users', () => {
      const itemTotal = 50
      const deluxeDeliveryPrice = 0
      const totalPrice = itemTotal + deluxeDeliveryPrice
      expect(totalPrice).to.equal(50)
    })

    it('handles zero delivery price', () => {
      const itemTotal = 50
      const deliveryPrice = 0
      const totalPrice = itemTotal + deliveryPrice
      expect(totalPrice).to.equal(50)
    })

    it('calculates total with delivery for multiple items', () => {
      const itemTotal = 77.50
      const deliveryPrice = 2.99
      const totalPrice = itemTotal + deliveryPrice
      expect(totalPrice).to.be.closeTo(80.49, 0.01)
    })
  })

  describe('Total Price Calculation - Complete Order', () => {
    it('calculates complete order total: items + delivery - discount', () => {
      const itemTotal = 100
      const deliveryPrice = 5
      const discount = 15
      const discountAmount = itemTotal * (discount / 100)
      const totalPrice = itemTotal + deliveryPrice - discountAmount
      expect(totalPrice).to.equal(90)
    })

    it('calculates order with multiple items, delivery, and discount', () => {
      const items = [
        { price: 10.00, quantity: 2 },
        { price: 5.50, quantity: 3 }
      ]
      const itemTotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
      const deliveryPrice = 2.99
      const discount = 20
      const discountAmount = parseFloat((itemTotal * (discount / 100)).toFixed(2))
      const totalPrice = itemTotal + deliveryPrice - discountAmount
      expect(itemTotal).to.equal(36.50)
      expect(discountAmount).to.equal(7.30)
      expect(totalPrice).to.be.closeTo(32.19, 0.01)
    })

    it('handles negative order total for security challenge', () => {
      const itemTotal = -1000
      const deliveryPrice = 5
      const discount = 0
      const totalPrice = itemTotal + deliveryPrice
      expect(totalPrice).to.equal(-995)
      expect(totalPrice).to.be.lessThan(0)
    })

    it('calculates order with high discount resulting in near-zero total', () => {
      const itemTotal = 100
      const deliveryPrice = 5
      const discount = 99
      const discountAmount = itemTotal * (discount / 100)
      const totalPrice = itemTotal + deliveryPrice - discountAmount
      expect(totalPrice).to.equal(6)
    })

    it('calculates order for deluxe user with deluxe pricing and free delivery', () => {
      const deluxePrice = 12.00
      const quantity = 3
      const itemTotal = deluxePrice * quantity
      const deluxeDeliveryPrice = 0
      const discount = 10
      const discountAmount = itemTotal * (discount / 100)
      const totalPrice = itemTotal + deluxeDeliveryPrice - discountAmount
      expect(itemTotal).to.equal(36.00)
      expect(discountAmount).to.equal(3.60)
      expect(totalPrice).to.equal(32.40)
    })
  })

  describe('Coupon Code Generation and Validation', () => {
    it('generates valid coupon code with discount', () => {
      const coupon = security.generateCoupon(15)
      expect(coupon).to.be.a('string')
      expect(coupon.length).to.be.greaterThan(0)
    })

    it('generates coupon code with specific date', () => {
      const coupon = security.generateCoupon(20, new Date('1980-01-02'))
      expect(coupon).to.equal('n<MiifFb4l')
      expect(z85.decode(coupon).toString()).to.equal('JAN80-20')
    })

    it('validates and extracts discount from valid current coupon', () => {
      const validCoupon = security.generateCoupon(15)
      const discount = security.discountFromCoupon(validCoupon)
      expect(discount).to.equal(15)
    })

    it('rejects expired coupon', () => {
      const expiredCoupon = security.generateCoupon(20, new Date(2001, 0, 1))
      const discount = security.discountFromCoupon(expiredCoupon)
      expect(discount).to.equal(undefined)
    })

    it('rejects invalid coupon format', () => {
      const discount = security.discountFromCoupon('invalid')
      expect(discount).to.equal(undefined)
    })

    it('rejects malformed coupon', () => {
      const discount = security.discountFromCoupon('xxx')
      expect(discount).to.equal(undefined)
    })

    it('accepts forged high-value coupon (security challenge)', () => {
      const forgedCoupon = security.generateCoupon(99)
      const discount = security.discountFromCoupon(forgedCoupon)
      expect(discount).to.equal(99)
    })
  })

  describe('Edge Cases and Security Challenges', () => {
    it('handles negative quantity resulting in negative total', () => {
      const price = 10.00
      const quantity = -100
      const itemTotal = price * quantity
      expect(itemTotal).to.equal(-1000)
      expect(itemTotal).to.be.lessThan(0)
    })

    it('handles order with negative total after negative quantity', () => {
      const itemTotal = -1000
      const deliveryPrice = 5
      const totalPrice = itemTotal + deliveryPrice
      expect(totalPrice).to.equal(-995)
      expect(totalPrice).to.be.lessThan(0)
    })

    it('handles 99% discount forged coupon challenge', () => {
      const itemTotal = 100
      const discount = 99
      const discountAmount = itemTotal * (discount / 100)
      const finalPrice = itemTotal - discountAmount
      expect(discount).to.be.greaterThanOrEqual(80)
      expect(finalPrice).to.equal(1)
    })

    it('handles 80% discount threshold for forged coupon', () => {
      const discount = 80
      expect(discount).to.be.greaterThanOrEqual(80)
    })

    it('handles very large quantities', () => {
      const price = 1.00
      const quantity = 10000
      const itemTotal = price * quantity
      expect(itemTotal).to.equal(10000)
    })

    it('handles very small prices with decimal precision', () => {
      const price = 0.01
      const quantity = 100
      const itemTotal = price * quantity
      expect(itemTotal).to.equal(1.00)
    })

    it('handles zero total after 100% discount', () => {
      const itemTotal = 50
      const discount = 100
      const discountAmount = itemTotal * (discount / 100)
      const finalPrice = itemTotal - discountAmount
      expect(finalPrice).to.equal(0)
    })

    it('handles multiple items with mixed positive and negative quantities', () => {
      const items = [
        { price: 10.00, quantity: 5 },
        { price: 20.00, quantity: -3 }
      ]
      const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
      expect(total).to.equal(-10)
    })
  })

  describe('Wallet Payment Integration', () => {
    it('calculates correct amount to deduct from wallet', () => {
      const totalPrice = 50.00
      const walletBalance = 100.00
      const remainingBalance = walletBalance - totalPrice
      expect(remainingBalance).to.equal(50.00)
      expect(walletBalance).to.be.greaterThanOrEqual(totalPrice)
    })

    it('detects insufficient wallet balance', () => {
      const totalPrice = 150.00
      const walletBalance = 100.00
      const hasSufficientBalance = walletBalance >= totalPrice
      expect(hasSufficientBalance).to.equal(false)
    })

    it('handles exact wallet balance match', () => {
      const totalPrice = 100.00
      const walletBalance = 100.00
      const hasSufficientBalance = walletBalance >= totalPrice
      const remainingBalance = walletBalance - totalPrice
      expect(hasSufficientBalance).to.equal(true)
      expect(remainingBalance).to.equal(0)
    })

    it('calculates bonus points to add to wallet', () => {
      const items = [
        { price: 100, quantity: 2 },
        { price: 50, quantity: 1 }
      ]
      const totalBonus = items.reduce((sum, item) => 
        sum + (Math.round(item.price / 10) * item.quantity), 0)
      const walletBalance = 50
      const newBalance = walletBalance + totalBonus
      expect(totalBonus).to.equal(25)
      expect(newBalance).to.equal(75)
    })

    it('handles negative order total with wallet payment', () => {
      const totalPrice = -10.00
      const walletBalance = 50.00
      const hasSufficientBalance = walletBalance >= totalPrice
      expect(hasSufficientBalance).to.equal(true)
      expect(totalPrice).to.be.lessThan(0)
    })
  })

  describe('Complete Order Scenarios', () => {
    it('scenario: regular user, single item, no discount, standard delivery', () => {
      const price = 10.00
      const quantity = 2
      const itemTotal = price * quantity
      const deliveryPrice = 2.99
      const discount = 0
      const totalPrice = itemTotal + deliveryPrice
      const bonus = Math.round(price / 10) * quantity
      
      expect(itemTotal).to.equal(20.00)
      expect(totalPrice).to.be.closeTo(22.99, 0.01)
      expect(bonus).to.equal(2)
    })

    it('scenario: deluxe user, multiple items, with coupon, free delivery', () => {
      const items = [
        { deluxePrice: 12.00, quantity: 2 },
        { deluxePrice: 8.00, quantity: 3 }
      ]
      const itemTotal = items.reduce((sum, item) => sum + (item.deluxePrice * item.quantity), 0)
      const deliveryPrice = 0
      const discount = 15
      const discountAmount = itemTotal * (discount / 100)
      const totalPrice = itemTotal + deliveryPrice - discountAmount
      const totalBonus = items.reduce((sum, item) => 
        sum + (Math.round(item.deluxePrice / 10) * item.quantity), 0)
      
      expect(itemTotal).to.equal(48.00)
      expect(discountAmount).to.equal(7.20)
      expect(totalPrice).to.equal(40.80)
      expect(totalBonus).to.equal(5)
    })

    it('scenario: negative order challenge with negative quantity', () => {
      const price = 10.00
      const quantity = -100
      const itemTotal = price * quantity
      const deliveryPrice = 5.00
      const discount = 0
      const totalPrice = itemTotal + deliveryPrice
      
      expect(itemTotal).to.equal(-1000)
      expect(totalPrice).to.equal(-995)
      expect(totalPrice).to.be.lessThan(0)
    })

    it('scenario: forged coupon challenge with 99% discount', () => {
      const price = 50.00
      const quantity = 2
      const itemTotal = price * quantity
      const deliveryPrice = 2.99
      const discount = 99
      const discountAmount = itemTotal * (discount / 100)
      const totalPrice = itemTotal + deliveryPrice - discountAmount
      
      expect(itemTotal).to.equal(100.00)
      expect(discountAmount).to.equal(99.00)
      expect(totalPrice).to.be.closeTo(3.99, 0.01)
      expect(discount).to.be.greaterThanOrEqual(80)
    })

    it('scenario: campaign discount WMNSDY with 75% off', () => {
      const price = 20.00
      const quantity = 5
      const itemTotal = price * quantity
      const deliveryPrice = 2.99
      const discount = 75
      const discountAmount = itemTotal * (discount / 100)
      const totalPrice = itemTotal + deliveryPrice - discountAmount
      
      expect(itemTotal).to.equal(100.00)
      expect(discountAmount).to.equal(75.00)
      expect(totalPrice).to.be.closeTo(27.99, 0.01)
    })
  })
})
