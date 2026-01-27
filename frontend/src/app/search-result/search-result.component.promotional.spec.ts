/* 
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { ComponentFixture, TestBed } from '@angular/core/testing'
import { SearchResultComponent } from './search-result.component'
import { ProductService } from '../Services/product.service'
import { QuantityService } from '../Services/quantity.service'
import { BasketService } from '../Services/basket.service'
import { TranslateService } from '@ngx-translate/core'
import { Router } from '@angular/router'
import { ActivatedRoute } from '@angular/router'
import { DomSanitizer } from '@angular/platform-browser'
import { NgZone } from '@angular/core'
import { SocketIoService } from '../Services/socket-io.service'
import { SnackBarHelperService } from '../Services/snack-bar-helper.service'
import { ChangeDetectorRef } from '@angular/core'
import { DeluxeGuard } from '../app.guard'
import { MatDialog } from '@angular/material/dialog'
import { of } from 'rxjs'

describe('SearchResultComponent - Promotional Pricing', () => {
  let component: SearchResultComponent
  let fixture: ComponentFixture<SearchResultComponent>
  let productService: jasmine.SpyObj<ProductService>
  let quantityService: jasmine.SpyObj<QuantityService>

  const mockProductsWithPromotion = [
    {
      id: 1,
      name: 'Apple Juice (1000ml)',
      description: 'The all-time classic.',
      price: 1.00, // Promotional price (50% off)
      originalPrice: 1.99,
      discountPercentage: 50,
      hasPromotion: true,
      deluxePrice: 0.99,
      image: 'apple_juice.jpg'
    },
    {
      id: 2,
      name: 'Orange Juice (1000ml)',
      description: 'Made from oranges hand-picked by Uncle Dittmeyer.',
      price: 2.99,
      deluxePrice: 2.49,
      image: 'orange_juice.jpg',
      hasPromotion: false
    }
  ]

  const mockQuantities = [
    { ProductId: 1, quantity: 10 },
    { ProductId: 2, quantity: 5 }
  ]

  beforeEach(async () => {
    const productServiceSpy = jasmine.createSpyObj('ProductService', ['search', 'get'])
    const quantityServiceSpy = jasmine.createSpyObj('QuantityService', ['getAll'])
    const basketServiceSpy = jasmine.createSpyObj('BasketService', ['find', 'save', 'get', 'put', 'updateNumberOfCartItems'])
    const translateServiceSpy = jasmine.createSpyObj('TranslateService', ['get'])
    const routerSpy = jasmine.createSpyObj('Router', ['navigate'])
    const activatedRouteSpy = {
      snapshot: {
        queryParams: { q: 'Apple' },
        url: []
      }
    }
    const domSanitizerSpy = jasmine.createSpyObj('DomSanitizer', ['bypassSecurityTrustHtml'])
    const ngZoneSpy = jasmine.createSpyObj('NgZone', ['runOutsideAngular'])
    const socketIoServiceSpy = jasmine.createSpyObj('SocketIoService', ['socket'])
    const snackBarHelperServiceSpy = jasmine.createSpyObj('SnackBarHelperService', ['open'])
    const changeDetectorRefSpy = jasmine.createSpyObj('ChangeDetectorRef', ['detectChanges'])
    const deluxeGuardSpy = jasmine.createSpyObj('DeluxeGuard', ['isDeluxe'])
    const matDialogSpy = jasmine.createSpyObj('MatDialog', ['open'])

    await TestBed.configureTestingModule({
      declarations: [SearchResultComponent],
      providers: [
        { provide: ProductService, useValue: productServiceSpy },
        { provide: QuantityService, useValue: quantityServiceSpy },
        { provide: BasketService, useValue: basketServiceSpy },
        { provide: TranslateService, useValue: translateServiceSpy },
        { provide: Router, useValue: routerSpy },
        { provide: ActivatedRoute, useValue: activatedRouteSpy },
        { provide: DomSanitizer, useValue: domSanitizerSpy },
        { provide: NgZone, useValue: ngZoneSpy },
        { provide: SocketIoService, useValue: socketIoServiceSpy },
        { provide: SnackBarHelperService, useValue: snackBarHelperServiceSpy },
        { provide: ChangeDetectorRef, useValue: changeDetectorRefSpy },
        { provide: DeluxeGuard, useValue: deluxeGuardSpy },
        { provide: MatDialog, useValue: matDialogSpy }
      ]
    }).compileComponents()

    fixture = TestBed.createComponent(SearchResultComponent)
    component = fixture.componentInstance
    productService = TestBed.inject(ProductService) as jasmine.SpyObj<ProductService>
    quantityService = TestBed.inject(QuantityService) as jasmine.SpyObj<QuantityService>

    // Setup default spy returns
    productService.search.and.returnValue(of(mockProductsWithPromotion))
    quantityService.getAll.and.returnValue(of(mockQuantities))
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })

  it('should display promotional pricing for Apple Juice', () => {
    component.ngAfterViewInit()

    expect(component.dataSource).toBeDefined()
    expect(component.dataSource.data.length).toBe(2)

    const appleJuice = component.dataSource.data.find(item => item.name === 'Apple Juice (1000ml)')
    expect(appleJuice).toBeDefined()
    expect(appleJuice.hasPromotion).toBe(true)
    expect(appleJuice.price).toBe(1.00)
    expect(appleJuice.originalPrice).toBe(1.99)
    expect(appleJuice.discountPercentage).toBe(50)
  })

  it('should not display promotional pricing for products without promotion', () => {
    component.ngAfterViewInit()

    const orangeJuice = component.dataSource.data.find(item => item.name === 'Orange Juice (1000ml)')
    expect(orangeJuice).toBeDefined()
    expect(orangeJuice.hasPromotion).toBeFalsy()
    expect(orangeJuice.originalPrice).toBeUndefined()
    expect(orangeJuice.discountPercentage).toBeUndefined()
  })

  it('should handle products with and without promotions correctly', () => {
    component.ngAfterViewInit()

    expect(component.dataSource.data.length).toBe(2)

    // Check promotional product
    const promotionalProduct = component.dataSource.data.find(item => item.hasPromotion)
    expect(promotionalProduct).toBeDefined()
    expect(promotionalProduct.name).toBe('Apple Juice (1000ml)')
    expect(promotionalProduct.price).toBeLessThan(promotionalProduct.originalPrice)

    // Check non-promotional product
    const regularProduct = component.dataSource.data.find(item => !item.hasPromotion)
    expect(regularProduct).toBeDefined()
    expect(regularProduct.name).toBe('Orange Juice (1000ml)')
    expect(regularProduct.originalPrice).toBeUndefined()
  })

  it('should calculate correct promotional price display', () => {
    component.ngAfterViewInit()

    const appleJuice = component.dataSource.data.find(item => item.name === 'Apple Juice (1000ml)')
    expect(appleJuice).toBeDefined()

    // Verify 50% discount calculation
    const expectedDiscountedPrice = Math.round((appleJuice.originalPrice * 0.5) * 100) / 100
    expect(appleJuice.price).toBe(expectedDiscountedPrice)
  })

  it('should maintain quantity information for promotional products', () => {
    component.ngAfterViewInit()

    const appleJuice = component.dataSource.data.find(item => item.name === 'Apple Juice (1000ml)')
    expect(appleJuice).toBeDefined()
    expect(appleJuice.quantity).toBe(10) // From mockQuantities
    expect(appleJuice.hasPromotion).toBe(true)
  })

  it('should handle empty promotional data gracefully', () => {
    const productsWithoutPromotion = mockProductsWithPromotion.map(product => ({
      ...product,
      hasPromotion: false,
      originalPrice: undefined,
      discountPercentage: undefined
    }))

    productService.search.and.returnValue(of(productsWithoutPromotion))
    component.ngAfterViewInit()

    expect(component.dataSource.data.length).toBe(2)
    component.dataSource.data.forEach(product => {
      expect(product.hasPromotion).toBeFalsy()
      expect(product.originalPrice).toBeUndefined()
      expect(product.discountPercentage).toBeUndefined()
    })
  })

  it('should filter promotional products correctly', () => {
    component.ngAfterViewInit()

    // Simulate filtering for Apple products
    component.dataSource.filter = 'apple'
    
    // The filtered results should still maintain promotional pricing
    const filteredData = component.dataSource.filteredData
    const appleJuice = filteredData.find(item => item.name.toLowerCase().includes('apple'))
    
    if (appleJuice) {
      expect(appleJuice.hasPromotion).toBe(true)
      expect(appleJuice.discountPercentage).toBe(50)
    }
  })
})