/* 
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors. 
 * SPDX-License-Identifier: MIT 
 */

import { ComponentFixture, TestBed } from '@angular/core/testing'
import { MatButtonModule } from '@angular/material/button'
import { MatIconModule } from '@angular/material/icon'
import { RouterTestingModule } from '@angular/router/testing'
import { TranslateModule } from '@ngx-translate/core'
import { of } from 'rxjs'

import { PromotionalBannerComponent } from './promotional-banner.component'
import { BasketService } from '../Services/basket.service'
import { ProductService } from '../Services/product.service'
import { SnackBarHelperService } from '../Services/snack-bar-helper.service'

describe('PromotionalBannerComponent', () => {
  let component: PromotionalBannerComponent
  let fixture: ComponentFixture<PromotionalBannerComponent>
  let basketService: jasmine.SpyObj<BasketService>
  let productService: jasmine.SpyObj<ProductService>
  let snackBarHelperService: jasmine.SpyObj<SnackBarHelperService>

  beforeEach(async () => {
    const basketServiceSpy = jasmine.createSpyObj('BasketService', ['find', 'get', 'put', 'save', 'updateNumberOfCartItems'])
    const productServiceSpy = jasmine.createSpyObj('ProductService', ['get'])
    const snackBarHelperServiceSpy = jasmine.createSpyObj('SnackBarHelperService', ['open'])

    await TestBed.configureTestingModule({
      declarations: [PromotionalBannerComponent],
      imports: [
        MatButtonModule,
        MatIconModule,
        RouterTestingModule,
        TranslateModule.forRoot()
      ],
      providers: [
        { provide: BasketService, useValue: basketServiceSpy },
        { provide: ProductService, useValue: productServiceSpy },
        { provide: SnackBarHelperService, useValue: snackBarHelperServiceSpy }
      ]
    }).compileComponents()

    basketService = TestBed.inject(BasketService) as jasmine.SpyObj<BasketService>
    productService = TestBed.inject(ProductService) as jasmine.SpyObj<ProductService>
    snackBarHelperService = TestBed.inject(SnackBarHelperService) as jasmine.SpyObj<SnackBarHelperService>
  })

  beforeEach(() => {
    fixture = TestBed.createComponent(PromotionalBannerComponent)
    component = fixture.componentInstance
    
    // Mock sessionStorage
    spyOn(sessionStorage, 'getItem').and.returnValue('1')
    spyOn(localStorage, 'getItem').and.returnValue('mock-token')
    
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })

  it('should initialize with promotion active', () => {
    expect(component.isPromotionActive).toBeTruthy()
  })

  it('should update countdown timer', () => {
    component.ngOnInit()
    expect(component.timeRemaining.days).toBeGreaterThanOrEqual(0)
    expect(component.timeRemaining.hours).toBeGreaterThanOrEqual(0)
    expect(component.timeRemaining.minutes).toBeGreaterThanOrEqual(0)
    expect(component.timeRemaining.seconds).toBeGreaterThanOrEqual(0)
  })

  it('should add product to basket when addToBasket is called', () => {
    const mockBasket = {
      Products: []
    }
    basketService.find.and.returnValue(of(mockBasket))
    basketService.save.and.returnValue(of({ ProductId: 1, BasketId: '1', quantity: 1 }))

    component.addToBasket()

    expect(basketService.find).toHaveBeenCalled()
    expect(basketService.save).toHaveBeenCalled()
  })

  it('should close banner when closeBanner is called', () => {
    spyOn(localStorage, 'setItem')
    
    component.closeBanner()
    
    expect(component.isPromotionActive).toBeFalsy()
    expect(localStorage.setItem).toHaveBeenCalledWith('promotional-banner-closed', jasmine.any(String))
  })

  it('should return true for isLoggedIn when token exists', () => {
    expect(component.isLoggedIn()).toBeTruthy()
  })

  it('should clean up interval on destroy', () => {
    spyOn(window, 'clearInterval')
    component.ngOnDestroy()
    expect(clearInterval).toHaveBeenCalled()
  })
})