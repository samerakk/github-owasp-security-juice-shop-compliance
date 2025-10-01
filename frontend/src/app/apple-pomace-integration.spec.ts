/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { TestBed, ComponentFixture, fakeAsync, tick } from '@angular/core/testing'
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing'
import { BrowserAnimationsModule } from '@angular/platform-browser/animations'
import { TranslateModule } from '@ngx-translate/core'
import { MatDialogModule } from '@angular/material/dialog'
import { MatSnackBarModule } from '@angular/material/snack-bar'
import { of } from 'rxjs'

import { SearchResultComponent } from './search-result/search-result.component'
import { ProductDetailsComponent } from './product-details/product-details.component'
import { WelcomeBannerComponent } from './welcome-banner/welcome-banner.component'
import { ProductService } from './Services/product.service'
import { BasketService } from './Services/basket.service'
import { ConfigurationService } from './Services/configuration.service'

describe('Apple Pomace (No Sugar) Integration Tests', () => {
  let httpMock: HttpTestingController
  let productService: ProductService
  let basketService: BasketService
  let configurationService: ConfigurationService

  const applePomaceProduct = {
    id: 25,
    name: 'Apple Pomace (No Sugar)',
    description: 'Finest pressings of apples with no added sugar. Perfect for health-conscious customers! <strong>Limited-time 50% discount!</strong>',
    price: 1.78,
    deluxePrice: 0.89,
    limitPerUser: 5,
    image: 'apple_pressings.jpg',
    reviews: [
      { text: 'Finally, a healthy option that tastes great!', author: 'admin' },
      { text: 'Perfect for my diet plan. Love the discount!', author: 'jim' }
    ]
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        BrowserAnimationsModule,
        TranslateModule.forRoot(),
        MatDialogModule,
        MatSnackBarModule
      ],
      providers: [
        ProductService,
        BasketService,
        ConfigurationService
      ]
    })

    httpMock = TestBed.inject(HttpTestingController)
    productService = TestBed.inject(ProductService)
    basketService = TestBed.inject(BasketService)
    configurationService = TestBed.inject(ConfigurationService)
  })

  afterEach(() => {
    httpMock.verify()
  })

  describe('Product Search and Display Flow', () => {
    it('should search for Apple Pomace (No Sugar) and display with promotional pricing', fakeAsync(() => {
      let searchResult: any
      
      // Search for the product
      productService.search('Apple Pomace (No Sugar)').subscribe(result => {
        searchResult = result
      })

      const searchReq = httpMock.expectOne('http://localhost:3000/rest/products/search?q=Apple Pomace (No Sugar)')
      searchReq.flush({ data: [applePomaceProduct] })
      tick()

      expect(searchResult).toBeDefined()
      expect(searchResult.length).toBe(1)
      expect(searchResult[0].name).toBe('Apple Pomace (No Sugar)')
      expect(searchResult[0].price).toBe(1.78)
      expect(searchResult[0].deluxePrice).toBe(0.89)
      expect(searchResult[0].description).toContain('50% discount')

      // Verify discount calculation
      const discountPercentage = Math.round(((searchResult[0].price - searchResult[0].deluxePrice) / searchResult[0].price) * 100)
      expect(discountPercentage).toBe(50)
    }))

    it('should get detailed product information with reviews', fakeAsync(() => {
      let productDetails: any

      productService.get(25).subscribe(result => {
        productDetails = result
      })

      const detailsReq = httpMock.expectOne('http://localhost:3000/api/Products/25?d=' + encodeURIComponent(new Date().toDateString()))
      detailsReq.flush({ data: applePomaceProduct })
      tick()

      expect(productDetails.name).toBe('Apple Pomace (No Sugar)')
      expect(productDetails.reviews).toBeDefined()
      expect(productDetails.reviews.length).toBe(2)
      expect(productDetails.reviews[0].text).toContain('healthy option')
      expect(productDetails.reviews[1].text).toContain('diet plan')
    }))
  })

  describe('Basket Operations Flow', () => {
    it('should add Apple Pomace (No Sugar) to basket with promotional pricing', fakeAsync(() => {
      let basketResult: any

      // Add to basket
      const basketItem = {
        ProductId: 25,
        BasketId: 1,
        quantity: 1
      }

      basketService.save(basketItem).subscribe(result => {
        basketResult = result
      })

      const basketReq = httpMock.expectOne('http://localhost:3000/api/BasketItems/')
      basketReq.flush({ data: { ProductId: 25, quantity: 1, price: 0.89 } })
      tick()

      expect(basketResult.ProductId).toBe(25)
      expect(basketResult.price).toBe(0.89) // Promotional price
    }))

    it('should handle quantity limits for Apple Pomace (No Sugar)', fakeAsync(() => {
      let basketError: any

      const basketItem = {
        ProductId: 25,
        BasketId: 1,
        quantity: 6 // Exceeds limitPerUser of 5
      }

      basketService.save(basketItem).subscribe(
        result => {},
        error => { basketError = error }
      )

      const basketReq = httpMock.expectOne('http://localhost:3000/api/BasketItems/')
      basketReq.error(new ErrorEvent('Quantity exceeds limit'), { status: 400, statusText: 'Bad Request' })
      tick()

      expect(basketError.status).toBe(400)
    }))

    it('should checkout basket with Apple Pomace (No Sugar) promotional discount', fakeAsync(() => {
      let checkoutResult: any

      basketService.checkout(1).subscribe(result => {
        checkoutResult = result
      })

      const checkoutReq = httpMock.expectOne('http://localhost:3000/rest/basket/1/checkout')
      checkoutReq.flush({
        orderConfirmation: {
          orderId: 'ORDER-123',
          totalPrice: 1.78,
          promotionalDiscount: 0.89,
          products: [{ name: 'Apple Pomace (No Sugar)', quantity: 1, price: 0.89 }]
        }
      })
      tick()

      expect(checkoutResult.orderId).toBe('ORDER-123')
      expect(checkoutResult.promotionalDiscount).toBe(0.89)
      expect(checkoutResult.products[0].name).toBe('Apple Pomace (No Sugar)')
    }))
  })

  describe('Configuration and Banner Flow', () => {
    it('should load configuration with Apple Pomace promotional banner', fakeAsync(() => {
      let configResult: any

      configurationService.getApplicationConfiguration().subscribe(result => {
        configResult = result
      })

      const configReq = httpMock.expectOne('http://localhost:3000/rest/admin/application-configuration')
      configReq.flush({
        config: {
          application: {
            welcomeBanner: {
              title: 'Welcome to OWASP Juice Shop!',
              message: '<div style="background: linear-gradient(135deg, #4CAF50, #8BC34A);"><h2>🍎 NEW LAUNCH: Apple Pomace (No Sugar) 🍎</h2><p>50% OFF limited-time discount!</p></div>'
            }
          }
        }
      })
      tick()

      expect(configResult.application.welcomeBanner.message).toContain('Apple Pomace (No Sugar)')
      expect(configResult.application.welcomeBanner.message).toContain('50% OFF')
      expect(configResult.application.welcomeBanner.message).toContain('🍎')
      expect(configResult.application.welcomeBanner.message).toContain('linear-gradient')
    }))
  })

  describe('End-to-End Product Flow', () => {
    it('should complete full product journey from search to checkout', fakeAsync(() => {
      // Step 1: Search for product
      let searchResult: any
      productService.search('Apple Pomace').subscribe(result => {
        searchResult = result
      })

      const searchReq = httpMock.expectOne('http://localhost:3000/rest/products/search?q=Apple Pomace')
      searchReq.flush({ data: [applePomaceProduct] })
      tick()

      expect(searchResult[0].name).toBe('Apple Pomace (No Sugar)')

      // Step 2: Get product details
      let productDetails: any
      productService.get(25).subscribe(result => {
        productDetails = result
      })

      const detailsReq = httpMock.expectOne('http://localhost:3000/api/Products/25?d=' + encodeURIComponent(new Date().toDateString()))
      detailsReq.flush({ data: applePomaceProduct })
      tick()

      expect(productDetails.deluxePrice).toBe(0.89)

      // Step 3: Add to basket
      let basketResult: any
      basketService.save({ ProductId: 25, BasketId: 1, quantity: 1 }).subscribe(result => {
        basketResult = result
      })

      const basketReq = httpMock.expectOne('http://localhost:3000/api/BasketItems/')
      basketReq.flush({ data: { ProductId: 25, quantity: 1, price: 0.89 } })
      tick()

      expect(basketResult.price).toBe(0.89)

      // Step 4: Checkout
      let checkoutResult: any
      basketService.checkout(1).subscribe(result => {
        checkoutResult = result
      })

      const checkoutReq = httpMock.expectOne('http://localhost:3000/rest/basket/1/checkout')
      checkoutReq.flush({
        orderConfirmation: {
          orderId: 'ORDER-456',
          totalPrice: 0.89,
          promotionalDiscount: 0.89,
          products: [{ name: 'Apple Pomace (No Sugar)', quantity: 1, price: 0.89 }]
        }
      })
      tick()

      expect(checkoutResult.orderId).toBe('ORDER-456')
      expect(checkoutResult.promotionalDiscount).toBe(0.89)
    }))
  })

  describe('Error Handling', () => {
    it('should handle search errors gracefully', fakeAsync(() => {
      let searchError: any

      productService.search('Apple Pomace (No Sugar)').subscribe(
        result => {},
        error => { searchError = error }
      )

      const searchReq = httpMock.expectOne('http://localhost:3000/rest/products/search?q=Apple Pomace (No Sugar)')
      searchReq.error(new ErrorEvent('Network error'), { status: 500, statusText: 'Server Error' })
      tick()

      expect(searchError.status).toBe(500)
    }))

    it('should handle product details errors gracefully', fakeAsync(() => {
      let detailsError: any

      productService.get(25).subscribe(
        result => {},
        error => { detailsError = error }
      )

      const detailsReq = httpMock.expectOne('http://localhost:3000/api/Products/25?d=' + encodeURIComponent(new Date().toDateString()))
      detailsReq.error(new ErrorEvent('Product not found'), { status: 404, statusText: 'Not Found' })
      tick()

      expect(detailsError.status).toBe(404)
    }))
  })
})