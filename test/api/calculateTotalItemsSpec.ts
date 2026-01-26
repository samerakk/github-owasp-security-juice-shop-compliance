/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import frisby = require('frisby')
import { expect } from '@jest/globals'
import config from 'config'

const API_URL = 'http://localhost:3000/api'
const REST_URL = 'http://localhost:3000/rest'

const jsonHeader = { 'content-type': 'application/json' }
let authHeader: { Authorization: string, 'content-type': string }

beforeAll(() => {
  return frisby.post(REST_URL + '/user/login', {
    headers: jsonHeader,
    body: {
      email: 'jim@' + config.get<string>('application.domain'),
      password: 'ncc-1701'
    }
  })
    .expect('status', 200)
    .then(({ json }) => {
      authHeader = { Authorization: 'Bearer ' + json.authentication.token, 'content-type': 'application/json' }
    })
})

describe('/rest/basket/:id/total-items', () => {
  it('GET total items for existing basket with items', () => {
    return frisby.get(REST_URL + '/basket/1/total-items', { headers: authHeader })
      .expect('status', 200)
      .expect('header', 'content-type', /application\/json/)
      .expect('json', 'status', 'success')
      .then(({ json }) => {
        expect(json.data.basketId).toBe(1)
        expect(json.data.totalItems).toBeGreaterThan(0)
        expect(typeof json.data.totalItems).toBe('number')
      })
  })

  it('GET total items for empty basket returns zero', () => {
    // First create a new basket item to ensure we have a basket, then delete all items
    return frisby.post(API_URL + '/BasketItems', {
      headers: authHeader,
      body: {
        BasketId: 3,
        ProductId: 1,
        quantity: 1
      }
    })
      .expect('status', 200)
      .then(({ json }) => {
        // Delete the item we just created
        return frisby.del(API_URL + '/BasketItems/' + json.data.id, { headers: authHeader })
          .expect('status', 200)
      })
      .then(() => {
        // Now check total items for the empty basket
        return frisby.get(REST_URL + '/basket/3/total-items', { headers: authHeader })
          .expect('status', 200)
          .expect('header', 'content-type', /application\/json/)
          .expect('json', 'status', 'success')
          .expect('json', 'data', { basketId: 3, totalItems: 0 })
      })
  })

  it('GET total items for non-existing basket returns 404', () => {
    return frisby.get(REST_URL + '/basket/9999/total-items', { headers: authHeader })
      .expect('status', 404)
      .expect('header', 'content-type', /application\/json/)
      .expect('json', 'error', 'Basket not found')
      .expect('json', 'totalItems', 0)
  })

  it('GET total items with invalid basket ID returns 400', () => {
    return frisby.get(REST_URL + '/basket/invalid/total-items', { headers: authHeader })
      .expect('status', 400)
      .expect('header', 'content-type', /application\/json/)
      .expect('json', 'error', 'Invalid basket ID format')
      .expect('json', 'totalItems', 0)
  })

  it('GET total items with negative basket ID returns 400', () => {
    return frisby.get(REST_URL + '/basket/-1/total-items', { headers: authHeader })
      .expect('status', 400)
      .expect('header', 'content-type', /application\/json/)
      .expect('json', 'error', 'Invalid basket ID format')
      .expect('json', 'totalItems', 0)
  })

  it('GET total items with zero basket ID returns 400', () => {
    return frisby.get(REST_URL + '/basket/0/total-items', { headers: authHeader })
      .expect('status', 400)
      .expect('header', 'content-type', /application\/json/)
      .expect('json', 'error', 'Invalid basket ID format')
      .expect('json', 'totalItems', 0)
  })

  it('GET total items with null basket ID returns 400', () => {
    return frisby.get(REST_URL + '/basket/null/total-items', { headers: authHeader })
      .expect('status', 400)
      .expect('header', 'content-type', /application\/json/)
      .expect('json', 'error', 'Invalid basket ID provided')
      .expect('json', 'totalItems', 0)
  })

  it('GET total items with undefined basket ID returns 400', () => {
    return frisby.get(REST_URL + '/basket/undefined/total-items', { headers: authHeader })
      .expect('status', 400)
      .expect('header', 'content-type', /application\/json/)
      .expect('json', 'error', 'Invalid basket ID provided')
      .expect('json', 'totalItems', 0)
  })

  it('GET total items with NaN basket ID returns 400', () => {
    return frisby.get(REST_URL + '/basket/NaN/total-items', { headers: authHeader })
      .expect('status', 400)
      .expect('header', 'content-type', /application\/json/)
      .expect('json', 'error', 'Invalid basket ID provided')
      .expect('json', 'totalItems', 0)
  })

  it('GET total items is forbidden via public API', () => {
    return frisby.get(REST_URL + '/basket/1/total-items')
      .expect('status', 401)
  })

  it('GET total items calculates correct sum for basket with multiple items', () => {
    // Add multiple items to basket 2
    return frisby.post(API_URL + '/BasketItems', {
      headers: authHeader,
      body: {
        BasketId: 2,
        ProductId: 1,
        quantity: 3
      }
    })
      .expect('status', 200)
      .then(() => {
        return frisby.post(API_URL + '/BasketItems', {
          headers: authHeader,
          body: {
            BasketId: 2,
            ProductId: 2,
            quantity: 5
          }
        })
          .expect('status', 200)
      })
      .then(() => {
        return frisby.post(API_URL + '/BasketItems', {
          headers: authHeader,
          body: {
            BasketId: 2,
            ProductId: 3,
            quantity: 2
          }
        })
          .expect('status', 200)
      })
      .then(() => {
        // Check total items (should be at least 3 + 5 + 2 = 10, plus any existing items)
        return frisby.get(REST_URL + '/basket/2/total-items', { headers: authHeader })
          .expect('status', 200)
          .expect('header', 'content-type', /application\/json/)
          .expect('json', 'status', 'success')
          .then(({ json }) => {
            expect(json.data.basketId).toBe(2)
            expect(json.data.totalItems).toBeGreaterThanOrEqual(10)
            expect(typeof json.data.totalItems).toBe('number')
          })
      })
  })

  it('GET total items handles basket with single item correctly', () => {
    // Create a basket item with quantity 7
    return frisby.post(API_URL + '/BasketItems', {
      headers: authHeader,
      body: {
        BasketId: 4,
        ProductId: 4,
        quantity: 7
      }
    })
      .expect('status', 200)
      .then(() => {
        return frisby.get(REST_URL + '/basket/4/total-items', { headers: authHeader })
          .expect('status', 200)
          .expect('header', 'content-type', /application\/json/)
          .expect('json', 'status', 'success')
          .then(({ json }) => {
            expect(json.data.basketId).toBe(4)
            expect(json.data.totalItems).toBeGreaterThanOrEqual(7)
            expect(typeof json.data.totalItems).toBe('number')
          })
      })
  })

  it('GET total items returns consistent results on multiple calls', () => {
    let firstResult: number
    return frisby.get(REST_URL + '/basket/1/total-items', { headers: authHeader })
      .expect('status', 200)
      .then(({ json }) => {
        firstResult = json.data.totalItems
        expect(typeof firstResult).toBe('number')
        expect(firstResult).toBeGreaterThanOrEqual(0)
      })
      .then(() => {
        // Call again and verify same result
        return frisby.get(REST_URL + '/basket/1/total-items', { headers: authHeader })
          .expect('status', 200)
          .then(({ json }) => {
            expect(json.data.totalItems).toBe(firstResult)
          })
      })
  })
})