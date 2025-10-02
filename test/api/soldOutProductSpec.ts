/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import frisby = require('frisby')
import { expect } from '@jest/globals'

const REST_URL = 'http://localhost:3000/rest'
const API_URL = 'http://localhost:3000/api'

describe('/rest/products', () => {
  it('GET should return products with soldOut status', () => {
    return frisby.get(REST_URL + '/products')
      .expect('status', 200)
      .expect('header', 'content-type', /application\/json/)
      .then(({ json }) => {
        expect(json.data).toBeDefined()
        expect(json.data.length).toBeGreaterThan(0)
        
        // Check if Apple products are marked as sold out
        const appleJuice = json.data.find((product: any) => product.name === 'Apple Juice (1000ml)')
        const applePomace = json.data.find((product: any) => product.name === 'Apple Pomace')
        
        expect(appleJuice).toBeDefined()
        expect(appleJuice.soldOut).toBe(true)
        
        expect(applePomace).toBeDefined()
        expect(applePomace.soldOut).toBe(true)
      })
  })
})

describe('/api/BasketItems', () => {
  let authHeader: string
  let basketId: number
  let appleJuiceId: number
  let applePomaceId: number

  beforeAll(async () => {
    // Register and login a user
    const registerResponse = await frisby.post(API_URL + '/Users', {
      email: 'soldout.test@juice-sh.op',
      password: 'password123',
      passwordRepeat: 'password123',
      securityQuestion: {
        id: 1,
        question: 'Your eldest siblings middle name?',
        answer: 'test'
      }
    })

    const loginResponse = await frisby.post(REST_URL + '/user/login', {
      email: 'soldout.test@juice-sh.op',
      password: 'password123'
    })

    authHeader = 'Bearer ' + loginResponse.json.authentication.token
    basketId = loginResponse.json.authentication.bid

    // Get product IDs
    const productsResponse = await frisby.get(REST_URL + '/products')
    const products = productsResponse.json.data
    
    const appleJuice = products.find((product: any) => product.name === 'Apple Juice (1000ml)')
    const applePomace = products.find((product: any) => product.name === 'Apple Pomace')
    
    appleJuiceId = appleJuice.id
    applePomaceId = applePomace.id
  })

  it('POST should reject adding sold-out Apple Juice to basket', () => {
    return frisby.post(API_URL + '/BasketItems', {
      ProductId: appleJuiceId,
      BasketId: basketId,
      quantity: 1
    }, {
      headers: {
        Authorization: authHeader,
        'Content-Type': 'application/json'
      }
    })
      .expect('status', 400)
      .then(({ json }) => {
        expect(json.error).toContain('sold out')
      })
  })

  it('POST should reject adding sold-out Apple Pomace to basket', () => {
    return frisby.post(API_URL + '/BasketItems', {
      ProductId: applePomaceId,
      BasketId: basketId,
      quantity: 1
    }, {
      headers: {
        Authorization: authHeader,
        'Content-Type': 'application/json'
      }
    })
      .expect('status', 400)
      .then(({ json }) => {
        expect(json.error).toContain('sold out')
      })
  })

  it('POST should allow adding non-sold-out products to basket', async () => {
    // Get a non-sold-out product
    const productsResponse = await frisby.get(REST_URL + '/products')
    const products = productsResponse.json.data
    
    const availableProduct = products.find((product: any) => !product.soldOut && product.name === 'Orange Juice (1000ml)')
    expect(availableProduct).toBeDefined()

    return frisby.post(API_URL + '/BasketItems', {
      ProductId: availableProduct.id,
      BasketId: basketId,
      quantity: 1
    }, {
      headers: {
        Authorization: authHeader,
        'Content-Type': 'application/json'
      }
    })
      .expect('status', 200)
      .then(({ json }) => {
        expect(json.status).toBe('success')
        expect(json.data).toBeDefined()
        expect(json.data.ProductId).toBe(availableProduct.id)
      })
  })
})