/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing'
import { fakeAsync, inject, TestBed, tick } from '@angular/core/testing'

import { BasketService } from './basket.service'

describe('BasketService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [BasketService]
    })
  })

  it('should be created', inject([BasketService], (service: BasketService) => {
    expect(service).toBeTruthy()
  }))

  it('should get basket directly from the rest api', inject([BasketService, HttpTestingController],
    fakeAsync((service: BasketService, httpMock: HttpTestingController) => {
      let res: any
      service.find(1).subscribe((data) => (res = data))
      const req = httpMock.expectOne('http://localhost:3000/rest/basket/1')
      req.flush({ data: 'apiResponse' })
      tick()
      expect(req.request.method).toBe('GET')
      expect(res).toBe('apiResponse')
      httpMock.verify()
    })
  ))

  it('should get single basket item directly from the rest api', inject([BasketService, HttpTestingController],
    fakeAsync((service: BasketService, httpMock: HttpTestingController) => {
      let res: any
      service.get(1).subscribe((data) => (res = data))
      const req = httpMock.expectOne('http://localhost:3000/api/BasketItems/1')
      req.flush({ data: 'apiResponse' })
      tick()
      expect(req.request.method).toBe('GET')
      expect(res).toBe('apiResponse')
      httpMock.verify()
    })
  ))

  it('should create basket item directly from the rest api', inject([BasketService, HttpTestingController],
    fakeAsync((service: BasketService, httpMock: HttpTestingController) => {
      let res: any
      service.save().subscribe((data) => (res = data))
      const req = httpMock.expectOne('http://localhost:3000/api/BasketItems/')
      req.flush({ data: 'apiResponse' })
      tick()
      expect(req.request.method).toBe('POST')
      expect(res).toBe('apiResponse')
      httpMock.verify()
    })
  ))

  it('should update basket item directly from the rest api', inject([BasketService, HttpTestingController],
    fakeAsync((service: BasketService, httpMock: HttpTestingController) => {
      let res: any
      service.put(1, {}).subscribe((data) => (res = data))
      const req = httpMock.expectOne('http://localhost:3000/api/BasketItems/1')
      req.flush({ data: 'apiResponse' })
      tick()
      expect(req.request.method).toBe('PUT')
      expect(res).toBe('apiResponse')
      httpMock.verify()
    })
  ))

  it('should delete basket item directly from the rest api', inject([BasketService, HttpTestingController],
    fakeAsync((service: BasketService, httpMock: HttpTestingController) => {
      let res: any
      service.del(1).subscribe((data) => (res = data))
      const req = httpMock.expectOne('http://localhost:3000/api/BasketItems/1')
      req.flush({ data: 'apiResponse' })
      tick()
      expect(req.request.method).toBe('DELETE')
      expect(res).toBe('apiResponse')
      httpMock.verify()
    })
  ))

  it('should place order for basket via the rest api', inject([BasketService, HttpTestingController],
    fakeAsync((service: BasketService, httpMock: HttpTestingController) => {
      let res: any
      service.checkout(1).subscribe((data) => (res = data))
      const req = httpMock.expectOne('http://localhost:3000/rest/basket/1/checkout')
      req.flush({ orderConfirmation: 'apiResponse' })
      tick()
      expect(req.request.method).toBe('POST')
      expect(res).toBe('apiResponse')
      httpMock.verify()
    })
  ))

  it('should apply coupon to basket via the rest api', inject([BasketService, HttpTestingController],
    fakeAsync((service: BasketService, httpMock: HttpTestingController) => {
      let res: any
      service.applyCoupon(1, '1234567890').subscribe((data) => (res = data))
      const req = httpMock.expectOne('http://localhost:3000/rest/basket/1/coupon/1234567890')
      req.flush({ discount: 'apiResponse' })
      tick()
      expect(req.request.method).toBe('PUT')
      expect(res).toBe('apiResponse')
      httpMock.verify()
    })
  ))

  it('should add Apple Pomace (No Sugar) to basket with promotional pricing', inject([BasketService, HttpTestingController],
    fakeAsync((service: BasketService, httpMock: HttpTestingController) => {
      let res: any
      const basketItem = {
        ProductId: 25,
        BasketId: 1,
        quantity: 1
      }
      service.save(basketItem).subscribe((data) => (res = data))
      const req = httpMock.expectOne('http://localhost:3000/api/BasketItems/')
      req.flush({ data: { ProductId: 25, quantity: 1, price: 0.89 } })
      tick()
      expect(req.request.method).toBe('POST')
      expect(req.request.body).toEqual(basketItem)
      expect(res.ProductId).toBe(25)
      expect(res.price).toBe(0.89)
      httpMock.verify()
    })
  ))

  it('should update Apple Pomace (No Sugar) quantity in basket', inject([BasketService, HttpTestingController],
    fakeAsync((service: BasketService, httpMock: HttpTestingController) => {
      let res: any
      const updatedItem = { quantity: 3 }
      service.put(42, updatedItem).subscribe((data) => (res = data))
      const req = httpMock.expectOne('http://localhost:3000/api/BasketItems/42')
      req.flush({ data: { id: 42, ProductId: 25, quantity: 3 } })
      tick()
      expect(req.request.method).toBe('PUT')
      expect(req.request.body).toEqual(updatedItem)
      expect(res.quantity).toBe(3)
      httpMock.verify()
    })
  ))

  it('should find basket with Apple Pomace (No Sugar) products', inject([BasketService, HttpTestingController],
    fakeAsync((service: BasketService, httpMock: HttpTestingController) => {
      let res: any
      service.find(1).subscribe((data) => (res = data))
      const req = httpMock.expectOne('http://localhost:3000/rest/basket/1')
      req.flush({ 
        data: {
          Products: [
            { 
              id: 25, 
              name: 'Apple Pomace (No Sugar)', 
              price: 1.78, 
              deluxePrice: 0.89,
              BasketItem: { id: 42, quantity: 2 }
            }
          ]
        }
      })
      tick()
      expect(req.request.method).toBe('GET')
      expect(res.Products[0].name).toBe('Apple Pomace (No Sugar)')
      expect(res.Products[0].deluxePrice).toBe(0.89)
      httpMock.verify()
    })
  ))

  it('should checkout basket with Apple Pomace (No Sugar) promotional pricing', inject([BasketService, HttpTestingController],
    fakeAsync((service: BasketService, httpMock: HttpTestingController) => {
      let res: any
      service.checkout(1).subscribe((data) => (res = data))
      const req = httpMock.expectOne('http://localhost:3000/rest/basket/1/checkout')
      req.flush({ 
        orderConfirmation: {
          orderId: 'ORDER-123',
          totalPrice: 1.78,
          promotionalDiscount: 0.89,
          products: [{ name: 'Apple Pomace (No Sugar)', quantity: 1, price: 0.89 }]
        }
      })
      tick()
      expect(req.request.method).toBe('POST')
      expect(res.orderId).toBe('ORDER-123')
      expect(res.promotionalDiscount).toBe(0.89)
      httpMock.verify()
    })
  ))

  it('should handle basket operations with promotional products limit validation', inject([BasketService, HttpTestingController],
    fakeAsync((service: BasketService, httpMock: HttpTestingController) => {
      let res: any
      const basketItem = {
        ProductId: 25,
        BasketId: 1,
        quantity: 6 // Exceeds limitPerUser of 5
      }
      service.save(basketItem).subscribe(
        (data) => (res = data),
        (error) => (res = error)
      )
      const req = httpMock.expectOne('http://localhost:3000/api/BasketItems/')
      req.error(new ErrorEvent('Quantity exceeds limit'), { status: 400, statusText: 'Bad Request' })
      tick()
      expect(res.status).toBe(400)
      httpMock.verify()
    })
  ))
})
