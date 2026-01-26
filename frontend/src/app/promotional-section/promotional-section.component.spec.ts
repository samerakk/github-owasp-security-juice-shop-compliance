/* 
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors. 
 * SPDX-License-Identifier: MIT 
 */

import { ComponentFixture, TestBed } from '@angular/core/testing'
import { MatButtonModule } from '@angular/material/button'
import { MatIconModule } from '@angular/material/icon'
import { MatDialogModule } from '@angular/material/dialog'
import { RouterTestingModule } from '@angular/router/testing'
import { TranslateModule } from '@ngx-translate/core'
import { of } from 'rxjs'

import { PromotionalSectionComponent } from './promotional-section.component'
import { BasketService } from '../Services/basket.service'
import { ProductService } from '../Services/product.service'
import { SnackBarHelperService } from '../Services/snack-bar-helper.service'
import { CountdownTimerService } from '../Services/countdown-timer.service'

describe('PromotionalSectionComponent', () => {
  let component: PromotionalSectionComponent
  let fixture: ComponentFixture<PromotionalSectionComponent>
  let basketService: jasmine.SpyObj<BasketService>
  let productService: jasmine.SpyObj<ProductService>
  let snackBarHelperService: jasmine.SpyObj<SnackBarHelperService>
  let countdownTimerService: jasmine.SpyObj<CountdownTimerService>

  beforeEach(async () => {
    const basketServiceSpy = jasmine.createSpyObj('BasketService', ['find', 'get', 'put', 'save', 'updateNumberOfCartItems'])
    const productServiceSpy = jasmine.createSpyObj('ProductService', ['get'])
    const snackBarHelperServiceSpy = jasmine.createSpyObj('SnackBarHelperService', ['open'])
    const countdownTimerServiceSpy = jasmine.createSpyObj('CountdownTimerService', ['createTimerForDays', 'destroyTimer'])

    await TestBed.configureTestingModule({
      declarations: [PromotionalSectionComponent],
      imports: [
        MatButtonModule,
        MatIconModule,
        MatDialogModule,
        RouterTestingModule,
        TranslateModule.forRoot()
      ],
      providers: [
        { provide: BasketService, useValue: basketServiceSpy },
        { provide: ProductService, useValue: productServiceSpy },
        { provide: SnackBarHelperService, useValue: snackBarHelperServiceSpy },
        { provide: CountdownTimerService, useValue: countdownTimerServiceSpy }
      ]
    }).compileComponents()

    basketService = TestBed.inject(BasketService) as jasmine.SpyObj<BasketService>
    productService = TestBed.inject(ProductService) as jasmine.SpyObj<ProductService>
    snackBarHelperService = TestBed.inject(SnackBarHelperService) as jasmine.SpyObj<SnackBarHelperService>
    countdownTimerService = TestBed.inject(CountdownTimerService) as jasmine.SpyObj<CountdownTimerService>
  })

  beforeEach(() => {
    fixture = TestBed.createComponent(PromotionalSectionComponent)
    component = fixture.componentInstance
    
    // Mock timer service
    countdownTimerService.createTimerForDays.and.returnValue(of({
      days: 2,
      hours: 23,
      minutes: 59,
      seconds: 30,
      totalMilliseconds: 259170000,
      isExpired: false
    }))
    
    // Mock sessionStorage and localStorage
    spyOn(sessionStorage, 'getItem').and.returnValue('1')
    spyOn(localStorage, 'getItem').and.returnValue('mock-token')
    
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })

  it('should initialize promotion on ngOnInit', () => {
    expect(countdownTimerService.createTimerForDays).toHaveBeenCalledWith('promotional-section-timer', 3)
    expect(component.isPromotionActive).toBeTruthy()
  })

  it('should format time remaining correctly', () => {
    component.timeRemaining = {
      days: 2,
      hours: 5,
      minutes: 30,
      seconds: 45,
      totalMilliseconds: 191445000,
      isExpired: false
    }
    
    const formatted = component.formatTimeRemaining()
    expect(formatted).toBe('2d 5h 30m')
  })

  it('should format expired time correctly', () => {
    component.timeRemaining = {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalMilliseconds: 0,
      isExpired: true
    }
    
    const formatted = component.formatTimeRemaining()
    expect(formatted).toBe('Expired')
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

  it('should show error when promotion is expired', () => {
    component.isPromotionActive = false
    
    component.addToBasket()
    
    expect(snackBarHelperService.open).toHaveBeenCalledWith('Promotion has expired', 'errorBar')
  })

  it('should return true for isLoggedIn when token exists', () => {
    expect(component.isLoggedIn()).toBeTruthy()
  })

  it('should generate random recent purchases count', () => {
    expect(component.recentPurchases).toBeGreaterThanOrEqual(5)
    expect(component.recentPurchases).toBeLessThanOrEqual(20)
  })

  it('should clean up on destroy', () => {
    spyOn(component, 'ngOnDestroy').and.callThrough()
    
    component.ngOnDestroy()
    
    expect(countdownTimerService.destroyTimer).toHaveBeenCalledWith('promotional-section-timer')
  })

  it('should view product details', () => {
    const mockProduct = { id: 1, name: 'Apple Juice (1000ml)', price: 1.99 }
    productService.get.and.returnValue(of(mockProduct))
    
    component.viewProductDetails()
    
    expect(productService.get).toHaveBeenCalledWith(1)
  })
})