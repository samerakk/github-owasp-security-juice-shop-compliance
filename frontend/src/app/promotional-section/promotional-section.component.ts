/* 
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors. 
 * SPDX-License-Identifier: MIT 
 */

import { Component, OnInit, OnDestroy } from '@angular/core'
import { MatDialog } from '@angular/material/dialog'
import { Router } from '@angular/router'
import { Subscription } from 'rxjs'

import { BasketService } from '../Services/basket.service'
import { ProductService } from '../Services/product.service'
import { TranslateService } from '@ngx-translate/core'
import { SnackBarHelperService } from '../Services/snack-bar-helper.service'
import { CountdownTimerService, TimeRemaining } from '../Services/countdown-timer.service'
import { ProductDetailsComponent } from '../product-details/product-details.component'

@Component({
  selector: 'app-promotional-section',
  templateUrl: './promotional-section.component.html',
  styleUrls: ['./promotional-section.component.scss']
})
export class PromotionalSectionComponent implements OnInit, OnDestroy {
  public isPromotionActive = false
  public timeRemaining: TimeRemaining = { days: 0, hours: 0, minutes: 0, seconds: 0, totalMilliseconds: 0, isExpired: false }
  public appleJuiceProductId = 1
  public recentPurchases = 0
  
  private timerSubscription: Subscription | null = null
  private purchaseCounterInterval: any

  constructor(
    private readonly basketService: BasketService,
    private readonly productService: ProductService,
    private readonly translateService: TranslateService,
    private readonly snackBarHelperService: SnackBarHelperService,
    private readonly countdownTimerService: CountdownTimerService,
    private readonly dialog: MatDialog,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.initializePromotion()
    this.startPurchaseCounter()
  }

  ngOnDestroy(): void {
    if (this.timerSubscription) {
      this.timerSubscription.unsubscribe()
    }
    if (this.purchaseCounterInterval) {
      clearInterval(this.purchaseCounterInterval)
    }
    this.countdownTimerService.destroyTimer('promotional-section-timer')
  }

  private initializePromotion(): void {
    // Create a 3-day countdown timer
    const timer = this.countdownTimerService.createTimerForDays('promotional-section-timer', 3)
    
    this.timerSubscription = timer.subscribe(timeRemaining => {
      this.timeRemaining = timeRemaining
      this.isPromotionActive = !timeRemaining.isExpired
    })
  }

  private startPurchaseCounter(): void {
    // Simulate recent purchases with random numbers
    this.recentPurchases = Math.floor(Math.random() * 15) + 5 // 5-20 purchases
    
    // Update the counter every 30 seconds to create urgency
    this.purchaseCounterInterval = setInterval(() => {
      const change = Math.floor(Math.random() * 3) - 1 // -1, 0, or 1
      this.recentPurchases = Math.max(1, Math.min(25, this.recentPurchases + change))
    }, 30000)
  }

  public formatTimeRemaining(): string {
    if (this.timeRemaining.isExpired) {
      return 'Expired'
    }

    const parts: string[] = []
    
    if (this.timeRemaining.days > 0) {
      parts.push(`${this.timeRemaining.days}d`)
    }
    
    if (this.timeRemaining.hours > 0) {
      parts.push(`${this.timeRemaining.hours}h`)
    }
    
    if (this.timeRemaining.minutes > 0) {
      parts.push(`${this.timeRemaining.minutes}m`)
    }
    
    if (this.timeRemaining.seconds > 0 && this.timeRemaining.days === 0) {
      parts.push(`${this.timeRemaining.seconds}s`)
    }

    return parts.length > 0 ? parts.join(' ') : 'Less than a minute'
  }

  public addToBasket(): void {
    if (!this.isPromotionActive) {
      this.snackBarHelperService.open('Promotion has expired', 'errorBar')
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
              this.showSuccessMessage()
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
          this.showSuccessMessage()
          this.basketService.updateNumberOfCartItems()
        }, (err) => {
          this.snackBarHelperService.open(err.error?.error, 'errorBar')
        })
      }
    }, (err) => {
      this.snackBarHelperService.open('Please login to add items to cart', 'errorBar')
    })
  }

  private showSuccessMessage(): void {
    this.translateService.get('BASKET_ADD_PRODUCT', { product: 'Apple Juice (1000ml)' }).subscribe((message) => {
      this.snackBarHelperService.open(`${message} (50% discount applied!)`, 'confirmBar')
    }, () => {
      this.snackBarHelperService.open('Apple Juice (1000ml) added to basket with 50% discount!', 'confirmBar')
    })
  }

  public viewProductDetails(): void {
    this.productService.get(this.appleJuiceProductId).subscribe((product) => {
      this.dialog.open(ProductDetailsComponent, {
        width: '500px',
        height: 'max-content',
        data: {
          productData: product
        }
      })
    }, (err) => {
      console.error('Error loading product details:', err)
      this.snackBarHelperService.open('Unable to load product details', 'errorBar')
    })
  }

  public isLoggedIn(): boolean {
    return !!localStorage.getItem('token')
  }

  public navigateToProduct(): void {
    // Navigate to the main products page and highlight Apple Juice
    this.router.navigate(['/search'], { queryParams: { q: 'Apple Juice' } })
  }
}