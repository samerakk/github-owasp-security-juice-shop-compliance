/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import frisby = require('frisby')
const Joi = frisby.Joi

const API_URL = 'http://localhost:3000/api'

describe('Banana Shake Juice Product', () => {
  it('GET should include Banana Shake Juice with promotional pricing', () => {
    return frisby.get(API_URL + '/Products')
      .expect('status', 200)
      .expect('header', 'content-type', /application\/json/)
      .then((res) => {
        const products = res.json.data
        const bananaShakeJuice = products.find((product: any) => product.name === 'Banana Shake Juice')
        
        expect(bananaShakeJuice).toBeDefined()
        expect(bananaShakeJuice.name).toBe('Banana Shake Juice')
        expect(bananaShakeJuice.price).toBe(4.99)
        expect(bananaShakeJuice.deluxePrice).toBe(2.99)
        expect(bananaShakeJuice.image).toBe('banana_juice.jpg')
        expect(bananaShakeJuice.description).toContain('Creamy and delicious banana shake')
      })
  })

  it('GET Banana Shake Juice by search should return promotional product', () => {
    return frisby.get(API_URL + '/Products?q=Banana Shake')
      .expect('status', 200)
      .expect('header', 'content-type', /application\/json/)
      .then((res) => {
        const products = res.json.data
        expect(products.length).toBeGreaterThan(0)
        
        const bananaShakeJuice = products.find((product: any) => product.name === 'Banana Shake Juice')
        expect(bananaShakeJuice).toBeDefined()
        expect(bananaShakeJuice.deluxePrice).toBeLessThan(bananaShakeJuice.price)
      })
  })
})