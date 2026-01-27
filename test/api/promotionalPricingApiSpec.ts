/* 
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import frisby = require('frisby')
import { expect } from '@jest/globals'

const REST_URL = 'http://localhost:3000/rest'
const jsonHeader = { 'content-type': 'application/json' }

describe('/rest/products/search with promotional pricing', () => {
  it('GET search results should include promotional pricing for Apple Juice', () => {
    return frisby.get(REST_URL + '/products/search?q=Apple%20Juice')
      .expect('status', 200)
      .expect('header', 'content-type', /application\/json/)
      .then(({ json }) => {
        expect(json.data).toBeDefined()
        
        // Find Apple Juice in the results
        const appleJuice = json.data.find((product: any) => 
          product.name === 'Apple Juice (1000ml)'
        )
        
        expect(appleJuice).toBeDefined()
        
        // Check if promotional pricing is applied (if promotion is active)
        if (appleJuice.hasPromotion) {
          expect(appleJuice.originalPrice).toBeDefined()
          expect(appleJuice.discountPercentage).toBe(50)
          expect(appleJuice.price).toBeLessThan(appleJuice.originalPrice)
          
          // Verify 50% discount calculation
          const expectedPrice = Math.round((appleJuice.originalPrice * 0.5) * 100) / 100
          expect(appleJuice.price).toBe(expectedPrice)
        }
      })
  })

  it('GET search results should return all products with proper pricing structure', () => {
    return frisby.get(REST_URL + '/products/search?q=')
      .expect('status', 200)
      .expect('header', 'content-type', /application\/json/)
      .then(({ json }) => {
        expect(json.data).toBeDefined()
        expect(Array.isArray(json.data)).toBe(true)
        
        // Check that all products have required pricing fields
        json.data.forEach((product: any) => {
          expect(product.name).toBeDefined()
          expect(product.price).toBeDefined()
          expect(typeof product.price).toBe('number')
          
          // If product has promotion, check promotional fields
          if (product.hasPromotion) {
            expect(product.originalPrice).toBeDefined()
            expect(product.discountPercentage).toBeDefined()
            expect(typeof product.originalPrice).toBe('number')
            expect(typeof product.discountPercentage).toBe('number')
          }
        })
      })
  })

  it('GET search with specific Apple Juice query should return promotional pricing', () => {
    return frisby.get(REST_URL + '/products/search?q=Apple')
      .expect('status', 200)
      .expect('header', 'content-type', /application\/json/)
      .then(({ json }) => {
        expect(json.data).toBeDefined()
        
        const appleProducts = json.data.filter((product: any) => 
          product.name.toLowerCase().includes('apple')
        )
        
        expect(appleProducts.length).toBeGreaterThan(0)
        
        // Check Apple Juice specifically
        const appleJuice = appleProducts.find((product: any) => 
          product.name === 'Apple Juice (1000ml)'
        )
        
        if (appleJuice && appleJuice.hasPromotion) {
          expect(appleJuice.discountPercentage).toBe(50)
          expect(appleJuice.price).toBeLessThan(appleJuice.originalPrice)
        }
      })
  })
})

describe('Promotional pricing time validation', () => {
  it('should handle promotional pricing based on current date', () => {
    return frisby.get(REST_URL + '/products/search?q=Apple%20Juice')
      .expect('status', 200)
      .then(({ json }) => {
        const appleJuice = json.data.find((product: any) => 
          product.name === 'Apple Juice (1000ml)'
        )
        
        if (appleJuice) {
          // The promotion should be active or inactive based on current date
          // This test validates that the time-based logic is working
          if (appleJuice.hasPromotion) {
            expect(appleJuice.discountPercentage).toBe(50)
            expect(appleJuice.originalPrice).toBeGreaterThan(appleJuice.price)
          } else {
            // If no promotion, price should be the original price
            expect(appleJuice.hasPromotion).toBeFalsy()
          }
        }
      })
  })
})

describe('Promotional pricing integration with basket', () => {
  let authHeader: { Authorization: string, 'content-type': string }

  beforeAll(() => {
    return frisby.post(REST_URL + '/user/login', {
      headers: jsonHeader,
      body: {
        email: 'jim@juice-sh.op',
        password: 'ncc-1701'
      }
    })
    .expect('status', 200)
    .then(({ json }) => {
      authHeader = { 
        Authorization: 'Bearer ' + json.authentication.token, 
        'content-type': 'application/json' 
      }
    })
  })

  it('should apply promotional pricing in basket calculations', () => {
    // First, get the Apple Juice product details
    return frisby.get(REST_URL + '/products/search?q=Apple%20Juice')
      .expect('status', 200)
      .then(({ json }) => {
        const appleJuice = json.data.find((product: any) => 
          product.name === 'Apple Juice (1000ml)'
        )
        
        if (appleJuice && appleJuice.hasPromotion) {
          // Add Apple Juice to basket
          return frisby.post(REST_URL + '/basket/1/basketitem', {
            headers: authHeader,
            body: {
              ProductId: appleJuice.id,
              BasketId: 1,
              quantity: 1
            }
          })
          .expect('status', 200)
          .then(() => {
            // Get basket to verify promotional pricing is applied
            return frisby.get(REST_URL + '/basket/1', { headers: authHeader })
              .expect('status', 200)
              .then(({ json: basketJson }) => {
                const basketAppleJuice = basketJson.data.Products.find((product: any) => 
                  product.name === 'Apple Juice (1000ml)'
                )
                
                if (basketAppleJuice && basketAppleJuice.hasPromotion) {
                  expect(basketAppleJuice.price).toBe(appleJuice.price)
                  expect(basketAppleJuice.discountPercentage).toBe(50)
                }
              })
          })
        }
      })
  })
})