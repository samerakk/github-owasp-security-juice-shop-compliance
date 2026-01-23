/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import chai = require('chai')
import sinon = require('sinon')
import sinonChai = require('sinon-chai')
import { Request, Response, NextFunction } from 'express'
import { BasketModel } from '../../models/basket'
import { ProductModel } from '../../models/product'

const expect = chai.expect
chai.use(sinonChai)

describe('basket route', () => {
  const basketRoute = require('../../routes/basket')
  let req: Partial<Request>
  let res: Partial<Response>
  let next: NextFunction
  let basketFindOneStub: sinon.SinonStub
  let jsonSpy: sinon.SinonSpy

  beforeEach(() => {
    req = {
      params: { id: '1' },
      __: sinon.stub().returnsArg(0) // Mock i18n function
    }
    jsonSpy = sinon.spy()
    res = {
      json: jsonSpy
    }
    next = sinon.spy()
    basketFindOneStub = sinon.stub(BasketModel, 'findOne')
  })

  afterEach(() => {
    sinon.restore()
  })

  describe('retrieveBasket', () => {
    it('should use parameterized queries via ORM to prevent SQL injection', async () => {
      const mockBasket = {
        id: 1,
        Products: [{
          id: 1,
          name: 'Apple Juice',
          description: 'Fresh apple juice'
        }]
      }
      basketFindOneStub.resolves(mockBasket)

      const handler = basketRoute()
      await handler(req as Request, res as Response, next)

      // Verify that findOne was called with proper parameterized query structure
      expect(basketFindOneStub).to.have.been.calledOnce
      const callArgs = basketFindOneStub.getCall(0).args[0]
      expect(callArgs).to.have.property('where')
      expect(callArgs.where).to.deep.equal({ id: '1' })
      expect(callArgs).to.have.property('include')
      expect(callArgs.include).to.be.an('array')
    })

    it('should handle malicious SQL injection attempts in basket ID', async () => {
      // Test various SQL injection payloads
      const maliciousIds = [
        "1'; DROP TABLE Baskets; --",
        "1' OR '1'='1",
        "1' UNION SELECT * FROM Users --",
        "1'; INSERT INTO Baskets VALUES (999, 'hacked'); --",
        "1' AND (SELECT COUNT(*) FROM Users) > 0 --"
      ]

      for (const maliciousId of maliciousIds) {
        req.params = { id: maliciousId }
        basketFindOneStub.resolves(null)

        const handler = basketRoute()
        await handler(req as Request, res as Response, next)

        // Verify the ORM treats the malicious input as a literal parameter value
        expect(basketFindOneStub).to.have.been.called
        const callArgs = basketFindOneStub.getCall(-1).args[0] // Get last call
        expect(callArgs.where.id).to.equal(maliciousId)
        
        basketFindOneStub.resetHistory()
      }
    })

    it('should handle numeric basket IDs correctly', async () => {
      req.params = { id: '123' }
      const mockBasket = { id: 123, Products: [] }
      basketFindOneStub.resolves(mockBasket)

      const handler = basketRoute()
      await handler(req as Request, res as Response, next)

      expect(basketFindOneStub).to.have.been.calledWith({
        where: { id: '123' },
        include: [{ model: ProductModel, paranoid: false, as: 'Products' }]
      })
    })

    it('should handle special characters in basket ID without SQL injection', async () => {
      const specialIds = [
        "1'2",
        "1\"2",
        "1;2",
        "1--2",
        "1/**/2",
        "1\\2"
      ]

      for (const specialId of specialIds) {
        req.params = { id: specialId }
        basketFindOneStub.resolves(null)

        const handler = basketRoute()
        await handler(req as Request, res as Response, next)

        // Verify the special characters are treated as literal values
        expect(basketFindOneStub).to.have.been.called
        const callArgs = basketFindOneStub.getCall(-1).args[0]
        expect(callArgs.where.id).to.equal(specialId)
        
        basketFindOneStub.resetHistory()
      }
    })

    it('should return empty result for non-existent basket', async () => {
      req.params = { id: '999' }
      basketFindOneStub.resolves(null)

      const handler = basketRoute()
      await handler(req as Request, res as Response, next)

      expect(basketFindOneStub).to.have.been.calledOnce
      expect(jsonSpy).to.have.been.calledWith({ status: 'success', data: null })
    })

    it('should return basket with products when found', async () => {
      const mockBasket = {
        id: 1,
        Products: [
          { id: 1, name: 'product.apple_juice.name', description: 'Fresh juice' },
          { id: 2, name: 'product.orange_juice.name', description: 'Orange juice' }
        ]
      }
      basketFindOneStub.resolves(mockBasket)

      const handler = basketRoute()
      await handler(req as Request, res as Response, next)

      expect(basketFindOneStub).to.have.been.calledOnce
      expect(jsonSpy).to.have.been.called
      
      // Verify that product names are processed through i18n
      const responseData = jsonSpy.getCall(0).args[0]
      expect(responseData).to.have.property('data')
    })

    it('should handle empty products array', async () => {
      const mockBasket = {
        id: 1,
        Products: []
      }
      basketFindOneStub.resolves(mockBasket)

      const handler = basketRoute()
      await handler(req as Request, res as Response, next)

      expect(basketFindOneStub).to.have.been.calledOnce
      expect(jsonSpy).to.have.been.called
    })

    it('should handle null products array', async () => {
      const mockBasket = {
        id: 1,
        Products: null
      }
      basketFindOneStub.resolves(mockBasket)

      const handler = basketRoute()
      await handler(req as Request, res as Response, next)

      expect(basketFindOneStub).to.have.been.calledOnce
      expect(jsonSpy).to.have.been.called
    })

    it('should handle database errors gracefully', async () => {
      const dbError = new Error('Database connection failed')
      basketFindOneStub.rejects(dbError)

      const handler = basketRoute()
      await handler(req as Request, res as Response, next)

      expect(basketFindOneStub).to.have.been.calledOnce
      expect(next).to.have.been.calledWith(dbError)
      expect(jsonSpy).not.to.have.been.called
    })

    it('should handle undefined basket ID parameter', async () => {
      req.params = { id: undefined }
      basketFindOneStub.resolves(null)

      const handler = basketRoute()
      await handler(req as Request, res as Response, next)

      expect(basketFindOneStub).to.have.been.calledWith({
        where: { id: undefined },
        include: [{ model: ProductModel, paranoid: false, as: 'Products' }]
      })
    })

    it('should include paranoid: false for soft-deleted products', async () => {
      const mockBasket = {
        id: 1,
        Products: [
          { id: 1, name: 'Active Product', deletedAt: null },
          { id: 2, name: 'Deleted Product', deletedAt: new Date() }
        ]
      }
      basketFindOneStub.resolves(mockBasket)

      const handler = basketRoute()
      await handler(req as Request, res as Response, next)

      const callArgs = basketFindOneStub.getCall(0).args[0]
      expect(callArgs.include[0]).to.have.property('paranoid', false)
      expect(callArgs.include[0]).to.have.property('as', 'Products')
      expect(callArgs.include[0]).to.have.property('model', ProductModel)
    })

    it('should process product names through i18n translation', async () => {
      const mockBasket = {
        id: 1,
        Products: [
          { id: 1, name: 'product.apple_juice.name' },
          { id: 2, name: 'product.orange_juice.name' }
        ]
      }
      basketFindOneStub.resolves(mockBasket)
      const i18nStub = req.__ as sinon.SinonStub
      i18nStub.withArgs('product.apple_juice.name').returns('Apple Juice')
      i18nStub.withArgs('product.orange_juice.name').returns('Orange Juice')

      const handler = basketRoute()
      await handler(req as Request, res as Response, next)

      expect(i18nStub).to.have.been.calledWith('product.apple_juice.name')
      expect(i18nStub).to.have.been.calledWith('product.orange_juice.name')
    })

    it('should verify ORM query structure prevents SQL injection', async () => {
      req.params = { id: "1'; DROP TABLE Baskets; SELECT * FROM Users WHERE '1'='1" }
      basketFindOneStub.resolves(null)

      const handler = basketRoute()
      await handler(req as Request, res as Response, next)

      // Verify the entire malicious string is treated as a single parameter value
      const callArgs = basketFindOneStub.getCall(0).args[0]
      expect(callArgs.where.id).to.equal("1'; DROP TABLE Baskets; SELECT * FROM Users WHERE '1'='1")
      
      // Verify the query structure remains intact (no SQL injection possible)
      expect(callArgs).to.have.all.keys(['where', 'include'])
      expect(callArgs.where).to.have.all.keys(['id'])
      expect(callArgs.include).to.be.an('array').with.length(1)
    })
  })
})
