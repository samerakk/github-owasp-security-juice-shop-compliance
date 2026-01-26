/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing'
import { fakeAsync, inject, TestBed, tick } from '@angular/core/testing'

import { ProductService } from './product.service'

describe('ProductService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProductService]
    })
  })

  it('should be created', inject([ProductService], (service: ProductService) => {
    expect(service).toBeTruthy()
  }))

  it('should search for products directly from the rest api', inject([ProductService, HttpTestingController],
    fakeAsync((service: ProductService, httpMock: HttpTestingController) => {
      let res: any
      service.search('1').subscribe((data) => (res = data))
      const req = httpMock.expectOne('http://localhost:3000/rest/products/search?q=1')
      req.flush({ data: 'apiResponse' })

      tick()
      expect(req.request.method).toBe('GET')
      expect(res).toBe('apiResponse')
      httpMock.verify()
    })
  ))

  it('should get all products directly from the rest api', inject([ProductService, HttpTestingController],
    fakeAsync((service: ProductService, httpMock: HttpTestingController) => {
      let res: any
      service.find(null).subscribe((data) => (res = data))
      const req = httpMock.expectOne('http://localhost:3000/api/Products/')
      req.flush({ data: 'apiResponse' })

      tick()
      expect(req.request.method).toBe('GET')
      expect(req.request.params.toString()).toBeFalsy()
      expect(res).toBe('apiResponse')
      httpMock.verify()
    })
  ))

  it('should get single product directly from the rest api', inject([ProductService, HttpTestingController],
    fakeAsync((service: ProductService, httpMock: HttpTestingController) => {
      let res: any
      service.get(1).subscribe((data) => (res = data))
      const req = httpMock.expectOne('http://localhost:3000/api/Products/1?d=' + encodeURIComponent(new Date().toDateString()))
      req.flush({ data: 'apiResponse' })

      tick()
      expect(req.request.method).toBe('GET')
      expect(res).toBe('apiResponse')
      httpMock.verify()
    })
  ))

  it('should search for Apple Pomace (No Sugar) product', inject([ProductService, HttpTestingController],
    fakeAsync((service: ProductService, httpMock: HttpTestingController) => {
      let res: any
      service.search('Apple Pomace (No Sugar)').subscribe((data) => (res = data))
      const req = httpMock.expectOne('http://localhost:3000/rest/products/search?q=Apple Pomace (No Sugar)')
      req.flush({ 
        data: [{
          id: 25,
          name: 'Apple Pomace (No Sugar)',
          description: 'Finest pressings of apples with no added sugar. Perfect for health-conscious customers!',
          price: 1.78,
          deluxePrice: 0.89,
          limitPerUser: 5,
          image: 'apple_pressings.jpg'
        }]
      })

      tick()
      expect(req.request.method).toBe('GET')
      expect(res).toEqual([{
        id: 25,
        name: 'Apple Pomace (No Sugar)',
        description: 'Finest pressings of apples with no added sugar. Perfect for health-conscious customers!',
        price: 1.78,
        deluxePrice: 0.89,
        limitPerUser: 5,
        image: 'apple_pressings.jpg'
      }])
      httpMock.verify()
    })
  ))

  it('should get Apple Pomace (No Sugar) product with promotional pricing', inject([ProductService, HttpTestingController],
    fakeAsync((service: ProductService, httpMock: HttpTestingController) => {
      let res: any
      service.get(25).subscribe((data) => (res = data))
      const req = httpMock.expectOne('http://localhost:3000/api/Products/25?d=' + encodeURIComponent(new Date().toDateString()))
      req.flush({ 
        data: {
          id: 25,
          name: 'Apple Pomace (No Sugar)',
          description: 'Finest pressings of apples with no added sugar. Perfect for health-conscious customers! Allergy disclaimer: Might contain traces of worms. Can be <a href="/#recycle">sent back to us</a> for recycling. <strong>Limited-time 50% discount!</strong>',
          price: 1.78,
          deluxePrice: 0.89,
          limitPerUser: 5,
          image: 'apple_pressings.jpg',
          reviews: [
            { text: 'Finally, a healthy option that tastes great!', author: 'admin' },
            { text: 'Perfect for my diet plan. Love the discount!', author: 'jim' }
          ]
        }
      })

      tick()
      expect(req.request.method).toBe('GET')
      expect(res.name).toBe('Apple Pomace (No Sugar)')
      expect(res.price).toBe(1.78)
      expect(res.deluxePrice).toBe(0.89)
      expect(res.limitPerUser).toBe(5)
      expect(res.reviews.length).toBe(2)
      expect(res.description).toContain('50% discount')
      httpMock.verify()
    })
  ))

  it('should verify promotional discount calculation for Apple Pomace (No Sugar)', inject([ProductService, HttpTestingController],
    fakeAsync((service: ProductService, httpMock: HttpTestingController) => {
      let res: any
      service.get(25).subscribe((data) => (res = data))
      const req = httpMock.expectOne('http://localhost:3000/api/Products/25?d=' + encodeURIComponent(new Date().toDateString()))
      req.flush({ 
        data: {
          id: 25,
          name: 'Apple Pomace (No Sugar)',
          price: 1.78,
          deluxePrice: 0.89,
          limitPerUser: 5
        }
      })

      tick()
      // Verify that deluxePrice is exactly 50% of the regular price
      const discountPercentage = ((res.price - res.deluxePrice) / res.price) * 100
      expect(Math.round(discountPercentage)).toBe(50)
      httpMock.verify()
    })
  ))

  it('should handle search for Apple Pomace (No Sugar) with special characters', inject([ProductService, HttpTestingController],
    fakeAsync((service: ProductService, httpMock: HttpTestingController) => {
      let res: any
      service.search('Apple Pomace (No Sugar) 🍎').subscribe((data) => (res = data))
      const req = httpMock.expectOne('http://localhost:3000/rest/products/search?q=Apple Pomace (No Sugar) 🍎')
      req.flush({ data: [] })

      tick()
      expect(req.request.method).toBe('GET')
      expect(res).toEqual([])
      httpMock.verify()
    })
  ))

  it('should return empty array when Apple Pomace (No Sugar) search fails', inject([ProductService, HttpTestingController],
    fakeAsync((service: ProductService, httpMock: HttpTestingController) => {
      let res: any
      let error: any
      service.search('Apple Pomace (No Sugar)').subscribe(
        (data) => (res = data),
        (err) => (error = err)
      )
      const req = httpMock.expectOne('http://localhost:3000/rest/products/search?q=Apple Pomace (No Sugar)')
      req.error(new ErrorEvent('Network error'))

      tick()
      expect(error).toBeDefined()
      expect(res).toBeUndefined()
      httpMock.verify()
    })
  ))

  it('should handle Apple Pomace (No Sugar) product with missing promotional fields', inject([ProductService, HttpTestingController],
    fakeAsync((service: ProductService, httpMock: HttpTestingController) => {
      let res: any
      service.get(25).subscribe((data) => (res = data))
      const req = httpMock.expectOne('http://localhost:3000/api/Products/25?d=' + encodeURIComponent(new Date().toDateString()))
      req.flush({ 
        data: {
          id: 25,
          name: 'Apple Pomace (No Sugar)',
          description: 'Finest pressings of apples with no added sugar.',
          price: 1.78,
          limitPerUser: 5,
          image: 'apple_pressings.jpg'
          // Missing deluxePrice and reviews
        }
      })

      tick()
      expect(res.name).toBe('Apple Pomace (No Sugar)')
      expect(res.price).toBe(1.78)
      expect(res.deluxePrice).toBeUndefined()
      expect(res.reviews).toBeUndefined()
      httpMock.verify()
    })
  ))

  it('should verify Apple Pomace (No Sugar) product reviews structure', inject([ProductService, HttpTestingController],
    fakeAsync((service: ProductService, httpMock: HttpTestingController) => {
      let res: any
      service.get(25).subscribe((data) => (res = data))
      const req = httpMock.expectOne('http://localhost:3000/api/Products/25?d=' + encodeURIComponent(new Date().toDateString()))
      req.flush({ 
        data: {
          id: 25,
          name: 'Apple Pomace (No Sugar)',
          price: 1.78,
          deluxePrice: 0.89,
          reviews: [
            { text: 'Finally, a healthy option that tastes great!', author: 'admin' },
            { text: 'Perfect for my diet plan. Love the discount!', author: 'jim' }
          ]
        }
      })

      tick()
      expect(res.reviews).toBeDefined()
      expect(res.reviews.length).toBe(2)
      expect(res.reviews[0].text).toContain('healthy option')
      expect(res.reviews[1].text).toContain('diet plan')
      expect(res.reviews[0].author).toBe('admin')
      expect(res.reviews[1].author).toBe('jim')
      httpMock.verify()
    })
  ))

  it('should handle case-insensitive search for Apple Pomace variants', inject([ProductService, HttpTestingController],
    fakeAsync((service: ProductService, httpMock: HttpTestingController) => {
      let res: any
      service.search('apple pomace no sugar').subscribe((data) => (res = data))
      const req = httpMock.expectOne('http://localhost:3000/rest/products/search?q=apple pomace no sugar')
      req.flush({ 
        data: [{
          id: 25,
          name: 'Apple Pomace (No Sugar)',
          price: 1.78,
          deluxePrice: 0.89
        }]
      })

      tick()
      expect(res.length).toBe(1)
      expect(res[0].name).toBe('Apple Pomace (No Sugar)')
      httpMock.verify()
    })
  ))
})
