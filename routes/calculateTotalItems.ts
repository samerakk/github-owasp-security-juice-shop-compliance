/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { type Request, type Response, type NextFunction } from 'express'
import { BasketModel } from '../models/basket'
import { BasketItemModel } from '../models/basketitem'
import { ProductModel } from '../models/product'

import * as utils from '../lib/utils'

module.exports = function calculateTotalItems () {
  return (req: Request, res: Response, next: NextFunction) => {
    const basketId = req.params.id

    // Validate basket ID
    if (!basketId || basketId === 'undefined' || basketId === 'null' || basketId === 'NaN') {
      return res.status(400).json({ 
        error: 'Invalid basket ID provided',
        totalItems: 0
      })
    }

    // Convert to number and validate
    const id = parseInt(basketId, 10)
    if (isNaN(id) || id <= 0) {
      return res.status(400).json({ 
        error: 'Invalid basket ID format',
        totalItems: 0
      })
    }

    // Find basket with associated basket items
    BasketModel.findOne({ 
      where: { id },
      include: [{
        model: BasketItemModel,
        as: 'BasketItems',
        required: false // LEFT JOIN to include baskets with no items
      }]
    })
      .then((basket: BasketModel | null) => {
        if (!basket) {
          return res.status(404).json({ 
            error: 'Basket not found',
            totalItems: 0
          })
        }

        // Calculate total items by summing quantities
        let totalItems = 0
        if (basket.BasketItems && basket.BasketItems.length > 0) {
          totalItems = basket.BasketItems.reduce((sum: number, item: BasketItemModel) => {
            // Ensure quantity is a valid number
            const quantity = item.quantity || 0
            return sum + (typeof quantity === 'number' ? quantity : 0)
          }, 0)
        }

        res.json({
          status: 'success',
          data: {
            basketId: basket.id,
            totalItems: totalItems
          }
        })
      })
      .catch((error: Error) => {
        next(error)
      })
  }
}