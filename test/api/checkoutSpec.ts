/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import frisby = require('frisby')
import fs = require('fs')
import path = require('path')

const REST_URL = 'http://localhost:3000/rest'
const API_URL = 'http://localhost:3000/api'

const jsonHeader = { 'content-type': 'application/json' }
let authHeader: { Authorization: string, 'content-type': string }
let basketId: number

beforeAll(() => {
  return frisby.post(`${REST_URL}/user/login`, {
    headers: jsonHeader,
    body: {
      email: 'demo',
      password: 'demo'
    }
  })
    .expect('status', 200)
    .then(({ json }) => {
      authHeader = { Authorization: `Bearer ${json.authentication.token}`, 'content-type': 'application/json' }
      basketId = json.authentication.bid
    })
})

describe('/rest/basket/:id/checkout', () => {
  it('POST checkout is forbidden without authentication', () => {
    return frisby.post(`${REST_URL}/basket/1/checkout`, {
      headers: jsonHeader,
      body: {
        orderDetails: {
          paymentId: 'card',
          addressId: 1,
          deliveryMethodId: 1
        }
      }
    })
      .expect('status', 401)
  })

  it('POST checkout creates order successfully with valid basket', () => {
    // First add an item to basket
    return frisby.post(`${API_URL}/BasketItems`, {
      headers: authHeader,
      body: {
        ProductId: 1,
        BasketId: basketId,
        quantity: 2
      }
    })
      .expect('status', 200)
      .then(() => {
        // Then checkout
        return frisby.post(`${REST_URL}/basket/${basketId}/checkout`, {
          headers: authHeader,
          body: {
            orderDetails: {
              paymentId: 'card',
              addressId: 1,
              deliveryMethodId: 1
            }
          }
        })
          .expect('status', 200)
          .expect('header', 'content-type', /application\/json/)
          .expect('jsonTypes', {
            orderConfirmation: String
          })
      })
  })

  it('POST checkout generates PDF in ftp/ directory', () => {
    // Add item to basket
    return frisby.post(`${API_URL}/BasketItems`, {
      headers: authHeader,
      body: {
        ProductId: 2,
        BasketId: basketId,
        quantity: 1
      }
    })
      .expect('status', 200)
      .then(() => {
        // Checkout
        return frisby.post(`${REST_URL}/basket/${basketId}/checkout`, {
          headers: authHeader,
          body: {
            orderDetails: {
              paymentId: 'card',
              addressId: 1,
              deliveryMethodId: 1
            }
          }
        })
          .expect('status', 200)
          .then(({ json }) => {
            const orderId = json.orderConfirmation
            const pdfFile = path.join('ftp', `order_${orderId}.pdf`)
            
            // Wait a bit for file to be written
            return new Promise((resolve) => setTimeout(resolve, 500))
              .then(() => {
                const fileExists = fs.existsSync(pdfFile)
                expect(fileExists).toBe(true)
              })
          })
      })
  })

  it('POST checkout updates wallet balance with bonus points', () => {
    // Get initial wallet balance
    return frisby.get(`${REST_URL}/wallet/balance`, {
      headers: authHeader
    })
      .expect('status', 200)
      .then(({ json: walletJson }) => {
        const initialBalance = walletJson.data
        
        // Add item to basket
        return frisby.post(`${API_URL}/BasketItems`, {
          headers: authHeader,
          body: {
            ProductId: 3,
            BasketId: basketId,
            quantity: 1
          }
        })
          .expect('status', 200)
          .then(() => {
            // Checkout
            return frisby.post(`${REST_URL}/basket/${basketId}/checkout`, {
              headers: authHeader,
              body: {
                orderDetails: {
                  paymentId: 'card',
                  addressId: 1,
                  deliveryMethodId: 1
                }
              }
            })
              .expect('status', 200)
              .then(() => {
                // Check wallet balance increased
                return frisby.get(`${REST_URL}/wallet/balance`, {
                  headers: authHeader
                })
                  .expect('status', 200)
                  .then(({ json: newWalletJson }) => {
                    const newBalance = newWalletJson.data
                    expect(newBalance).toBeGreaterThan(initialBalance)
                  })
              })
          })
      })
  })

  it('POST checkout clears basket items', () => {
    // Add item to basket
    return frisby.post(`${API_URL}/BasketItems`, {
      headers: authHeader,
      body: {
        ProductId: 4,
        BasketId: basketId,
        quantity: 1
      }
    })
      .expect('status', 200)
      .then(() => {
        // Checkout
        return frisby.post(`${REST_URL}/basket/${basketId}/checkout`, {
          headers: authHeader,
          body: {
            orderDetails: {
              paymentId: 'card',
              addressId: 1,
              deliveryMethodId: 1
            }
          }
        })
          .expect('status', 200)
          .then(() => {
            // Check basket is empty
            return frisby.get(`${REST_URL}/basket/${basketId}`, {
              headers: authHeader
            })
              .expect('status', 200)
              .then(({ json }) => {
                expect(json.data.Products).toEqual([])
              })
          })
      })
  })

  it('POST checkout with wallet payment deducts from wallet balance', () => {
    // Get initial wallet balance
    return frisby.get(`${REST_URL}/wallet/balance`, {
      headers: authHeader
    })
      .expect('status', 200)
      .then(({ json: walletJson }) => {
        const initialBalance = walletJson.data
        
        // Add low-cost item to basket
        return frisby.post(`${API_URL}/BasketItems`, {
          headers: authHeader,
          body: {
            ProductId: 1,
            BasketId: basketId,
            quantity: 1
          }
        })
          .expect('status', 200)
          .then(() => {
            // Checkout with wallet payment
            return frisby.post(`${REST_URL}/basket/${basketId}/checkout`, {
              headers: authHeader,
              body: {
                orderDetails: {
                  paymentId: 'wallet',
                  addressId: 1,
                  deliveryMethodId: 1
                }
              }
            })
              .expect('status', 200)
              .then(() => {
                // Check wallet balance decreased (but also increased by bonus)
                return frisby.get(`${REST_URL}/wallet/balance`, {
                  headers: authHeader
                })
                  .expect('status', 200)
                  .then(({ json: newWalletJson }) => {
                    const newBalance = newWalletJson.data
                    // Balance should change (decreased by price, increased by bonus)
                    expect(newBalance).not.toEqual(initialBalance)
                  })
              })
          })
      })
  })
})
