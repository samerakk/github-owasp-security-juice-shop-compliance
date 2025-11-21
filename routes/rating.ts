/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { type Request, type Response, type NextFunction } from 'express'
import { RatingModel } from '../models/rating'
import * as db from '../data/mongodb'

module.exports.addRating = function addRating () {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const productId = parseInt(req.params.id)
      const userId = req.body.UserId
      const rating = req.body.rating

      // Validate rating is between 1-5
      if (!rating || rating < 1 || rating > 5) {
        res.status(400).json({ status: 'error', message: 'Rating must be between 1 and 5' })
        return
      }

      // Check if user purchased the product
      const orders = await db.ordersCollection.find({ email: { $exists: true } }).fetch()
      let hasPurchased = false
      
      for (const order of orders) {
        if (order.products && Array.isArray(order.products)) {
          for (const product of order.products) {
            if (product.id === productId) {
              hasPurchased = true
              break
            }
          }
        }
        if (hasPurchased) break
      }

      if (!hasPurchased) {
        res.status(403).json({ status: 'error', message: 'You can only rate products you have purchased' })
        return
      }

      // Create rating
      const newRating = await RatingModel.create({
        ProductId: productId,
        UserId: userId,
        rating
      })

      res.status(200).json({ status: 'success', data: newRating })
    } catch (error) {
      next(error)
    }
  }
}

module.exports.getProductRatings = function getProductRatings () {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const productId = parseInt(req.params.id)

      // Get all ratings for the product
      const ratings = await RatingModel.findAll({
        where: { ProductId: productId }
      })

      // Calculate average rating
      let average = 0
      if (ratings.length > 0) {
        const sum = ratings.reduce((acc, r) => acc + r.rating, 0)
        average = sum / ratings.length
      }

      res.status(200).json({
        status: 'success',
        data: {
          ratings,
          average: parseFloat(average.toFixed(2))
        }
      })
    } catch (error) {
      next(error)
    }
  }
}
