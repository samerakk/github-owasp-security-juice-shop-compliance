/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { type Request, type Response, type NextFunction } from 'express'
import { ProductModel } from '../models/product'
import { BasketModel } from '../models/basket'
import challengeUtils = require('../lib/challengeUtils')

import * as utils from '../lib/utils'
import { challenges } from '../data/datacache'
const security = require('../lib/insecurity')

module.exports = function retrieveBasket () {
  return (req: Request, res: Response, next: NextFunction) => {
    const id = req.params.id
    BasketModel.findOne({ where: { id }, include: [{ model: ProductModel, paranoid: false, as: 'Products' }] })
      .then((basket: BasketModel | null) => {
        /* jshint eqeqeq:false */
        challengeUtils.solveIf(challenges.basketAccessChallenge, () => {
          const user = security.authenticatedUsers.from(req)
          return user && id && id !== 'undefined' && id !== 'null' && id !== 'NaN' && user.bid && user.bid != id // eslint-disable-line eqeqeq
        })
        if (((basket?.Products) != null) && basket.Products.length > 0) {
          for (let i = 0; i < basket.Products.length; i++) {
            basket.Products[i].name = req.__(basket.Products[i].name)
          }
        }

        res.json(utils.queryResultToJson(basket))
      }).catch((error: Error) => {
        next(error)
      })
  }
}
// Add a new function for a latte coffee 
event: stream_start
data: {"metadata": {"model": {"engine": "agent", "name": "Gemini 2.5 Flash Code Generations Agent"}, "timestamp": 1762839579, "enabled_feature_flags": [""], "region": "us-east4"}}

event: content_chunk
data: {"choices": [{"delta": {"content": "module"}, "index": 0}]}

event: content_chunk
data: {"choices": [{"delta": {"content": ".exports.latte = function latte () {\n  return (req: Request, res:"}, "index": 0}]}

event: content_chunk
data: {"choices": [{"delta": {"content": " Response, next: NextFunction) => {\n    res.status(200).json"}, "index": 0}]}

event: content_chunk
data: {"choices": [{"delta": {"content": "({ product: 'Latte', price: 3.50 })\n  }\n}"}, "index": 0}]}

event: content_chunk
data: {"choices": [{"delta": {"content": ""}, "index": 0}]}

event: content_chunk
data: {"choices": [{"delta": {"content": ""}, "index": 0}]}

event: stream_end
data: null


