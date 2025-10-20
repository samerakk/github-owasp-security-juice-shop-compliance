/* 
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors. 
 * SPDX-License-Identifier: MIT 
 */

import { Component, OnInit, OnDestroy } from '@angular/core'
import { BasketService } from '../Services/basket.service'
import { ProductService } from '../Services/product.service'
import { TranslateService } from '@ngx-translate/core'
import { SnackBarHelperService } from '../Services/snack-bar-helper.service'
import { CountdownTimerService, TimeRemaining } from '../Services/countdown-timer.service'
import { Subscription } from 'rxjs'

@Component({
  selector: 'app-promotional-banner',
  templateUrl: './promotional-banner.component.html',
  styleUrls: ['./promotional-banner.component.scss']
})
export class PromotionalBannerComponent implements OnInit, OnDestroy {
  public isPromotionActive = false
  public timeRemaining: TimeRemaining = { days: 0, hours: 0, minutes: 0, seconds: 0, totalMilliseconds: 0, isExpired: false }
  public appleJuiceProductId = 1 // Apple Juice (1000ml) is typically the first product
  private timerSubscription: Subscription | null = null
  private bannerClosed = false

  constructor(
    private readonly basketService: BasketService,
    private readonly productService: ProductService,
    private readonly translateService: TranslateService,
    private readonly snackBarHelperService: SnackBarHelperService,
    private readonly countdownTimerService: CountdownTimerService
  ) {}

  ngOnInit(): void {
    this.checkPromotionStatus()
    this.startCountdown()
    
    // Check if banner was previously closed
    const bannerClosedStorage = localStorage.getItem('promotional-banner-closed')
    if (bannerClosedStorage) {
      const closedTime = new Date(bannerClosedStorage)
      const now = new Date()
      // Show banner again after 1 hour if it was closed
      if (now.getTime() - closedTime.getTime() < 3600000) {
        this.bannerClosed = true
      }
    }
  }

  ngOnDestroy(): void {
    if (this.timerSubscription) {
      this.timerSubscription.unsubscribe()
    }
    this.countdownTimerService.destroyTimer('apple-juice-promotion')
  }

  private checkPromotionStatus(): void {
    this.isPromotionActive = !this.bannerClosed
  }

  private startCountdown(): void {
    // Create a 3-day countdown timer
    const timer = this.countdownTimerService.createTimerForDays('apple-juice-promotion', 3)
    
    this.timerSubscription = timer.subscribe(timeRemaining => {
      this.timeRemaining = timeRemaining
      this.isPromotionActive = !timeRemaining.isExpired && !this.bannerClosed
      
      if (timeRemaining.isExpired) {
        this.isPromotionActive = false
      }
    })
  }

  public addToBasket(): void {
    if (!this.isPromotionActive) {
      return
    }

    this.basketService.find(Number(sessionStorage.getItem('bid'))).subscribe((basket) => {
      const productsInBasket: any = basket.Products
      let found = false

      for (let i = 0; i < productsInBasket.length; i++) {
        if (productsInBasket[i].id === this.appleJuiceProductId) {
          found = true
          this.basketService.get(productsInBasket[i].BasketItem.id).subscribe((existingBasketItem) => {
            const newQuantity = existingBasketItem.quantity + 1
            this.basketService.put(existingBasketItem.id, { quantity: newQuantity }).subscribe((updatedBasketItem) => {
              this.showSuccessMessage('Apple Juice (1000ml) added to basket with 50% discount!')
              this.basketService.updateNumberOfCartItems()
            }, (err) => {
              this.snackBarHelperService.open(err.error?.error, 'errorBar')
            })
          })
          break
        }
      }

      if (!found) {
        this.basketService.save({
          ProductId: this.appleJuiceProductId,
          BasketId: sessionStorage.getItem('bid'),
          quantity: 1
        }).subscribe((newBasketItem) => {
          this.showSuccessMessage('Apple Juice (1000ml) added to basket with 50% discount!')
          this.basketService.updateNumberOfCartItems()
        }, (err) => {
          this.snackBarHelperService.open(err.error?.error, 'errorBar')
        })
      }
    })
  }

  private showSuccessMessage(message: string): void {
    this.snackBarHelperService.open(message, 'confirmBar')
  }

  public closeBanner(): void {
    this.bannerClosed = true
    this.isPromotionActive = false
    localStorage.setItem('promotional-banner-closed', new Date().toISOString())
  }

  public isLoggedIn(): boolean {
    return !!localStorage.getItem('token')
  }
}