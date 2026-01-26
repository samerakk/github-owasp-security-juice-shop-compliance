/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { Component, OnInit, OnDestroy } from '@angular/core'
import { MatTableDataSource } from '@angular/material/table'
import { MatDialog } from '@angular/material/dialog'
import { ChristmasOffersService } from '../Services/christmas-offers.service'
import { ConfigurationService } from '../Services/configuration.service'
import { SocketIoService } from '../Services/socket-io.service'
import { Subscription, interval } from 'rxjs'

export interface ChristmasOffer {
  id: string
  name: string
  description: string
  discountType: string
  discountValue: number
  minPurchase?: number
  maxDiscount?: number
  startDate: Date
  endDate: Date
  timeRemaining: number
  isActive: boolean
}

export interface ChristmasProduct {
  id: number
  name: string
  description: string
  originalPrice: number
  christmasPrice: number
  discount: string
  image: string
  christmasCategory: string
  isChristmasSpecial: boolean
}

export interface ChristmasBundle {
  id: string
  name: string
  description: string
  products: number[]
  bundlePrice: number
  originalPrice: number
  savings: number
  savingsPercentage: string
}

@Component({
  selector: 'app-christmas-offers',
  templateUrl: './christmas-offers.component.html',
  styleUrls: ['./christmas-offers.component.scss']
})
export class ChristmasOffersComponent implements OnInit, OnDestroy {
  public offers: ChristmasOffer[] = []
  public products: ChristmasProduct[] = []
  public bundles: ChristmasBundle[] = []
  public countdown: any = {}
  public loading = true
  public error: string | null = null
  
  private countdownSubscription?: Subscription
  private offersSubscription?: Subscription
  
  public displayedColumns = ['name', 'discount', 'minPurchase', 'timeRemaining', 'action']
  public dataSource = new MatTableDataSource<ChristmasOffer>()
  
  public selectedCategory = 'all'
  public categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'tech', label: 'Tech & Gadgets' },
    { value: 'food', label: 'Food & Treats' },
    { value: 'beverages', label: 'Beverages' },
    { value: 'gaming', label: 'Gaming' },
    { value: 'eco', label: 'Eco-Friendly' },
    { value: 'fitness', label: 'Fitness & Wellness' }
  ]

  constructor(
    private christmasOffersService: ChristmasOffersService,
    private configurationService: ConfigurationService,
    private socketIoService: SocketIoService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadChristmasData()
    this.startCountdown()
    this.setupSocketListeners()
  }

  ngOnDestroy(): void {
    if (this.countdownSubscription) {
      this.countdownSubscription.unsubscribe()
    }
    if (this.offersSubscription) {
      this.offersSubscription.unsubscribe()
    }
  }

  private loadChristmasData(): void {
    this.loading = true
    this.error = null

    // Load Christmas offers
    this.christmasOffersService.getChristmasOffers().subscribe({
      next: (response) => {
        this.offers = response.data
        this.dataSource.data = this.offers
      },
      error: (error) => {
        this.error = 'Failed to load Christmas offers'
        console.error('Error loading offers:', error)
      }
    })

    // Load Christmas products
    this.christmasOffersService.getChristmasProducts().subscribe({
      next: (response) => {
        this.products = response.data
      },
      error: (error) => {
        console.error('Error loading products:', error)
      }
    })

    // Load Christmas bundles
    this.christmasOffersService.getChristmasBundles().subscribe({
      next: (response) => {
        this.bundles = response.data
        this.loading = false
      },
      error: (error) => {
        console.error('Error loading bundles:', error)
        this.loading = false
      }
    })
  }

  private startCountdown(): void {
    this.countdownSubscription = interval(1000).subscribe(() => {
      this.christmasOffersService.getChristmasCountdown().subscribe({
        next: (response) => {
          this.countdown = response.data
        },
        error: (error) => {
          console.error('Error getting countdown:', error)
        }
      })
    })
  }

  private setupSocketListeners(): void {
    // Listen for real-time offer updates
    this.socketIoService.socket().on('christmasOfferUpdate', (data: any) => {
      this.updateOffer(data)
    })

    // Listen for flash sale notifications
    this.socketIoService.socket().on('flashSaleAlert', (data: any) => {
      this.showFlashSaleNotification(data)
    })
  }

  public filterByCategory(category: string): void {
    this.selectedCategory = category
    if (category === 'all') {
      this.dataSource.data = this.offers
    } else {
      this.dataSource.data = this.offers.filter(offer => 
        offer.description.toLowerCase().includes(category.toLowerCase())
      )
    }
  }

  public getFilteredProducts(): ChristmasProduct[] {
    if (this.selectedCategory === 'all') {
      return this.products
    }
    return this.products.filter(product => 
      product.christmasCategory === this.selectedCategory
    )
  }

  public applyOffer(offer: ChristmasOffer): void {
    // Navigate to products or apply offer logic
    console.log('Applying offer:', offer)
    // In a real implementation, this would add the offer to the user's session
    // or redirect to the shopping page with the offer applied
  }

  public addToBasket(product: ChristmasProduct): void {
    // Add product to basket with Christmas pricing
    console.log('Adding to basket:', product)
    // Implementation would call basket service
  }

  public selectBundle(bundle: ChristmasBundle): void {
    // Add entire bundle to basket
    console.log('Selecting bundle:', bundle)
    // Implementation would add all bundle products to basket
  }

  public formatTimeRemaining(timeRemaining: number): string {
    if (timeRemaining <= 0) {
      return 'Expired'
    }

    const days = Math.floor(timeRemaining / (1000 * 60 * 60 * 24))
    const hours = Math.floor((timeRemaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((timeRemaining % (1000 * 60 * 60)) / (1000 * 60))

    if (days > 0) {
      return `${days}d ${hours}h`
    } else if (hours > 0) {
      return `${hours}h ${minutes}m`
    } else {
      return `${minutes}m`
    }
  }

  public getDiscountBadgeColor(discount: string): string {
    const discountValue = parseInt(discount)
    if (discountValue >= 30) return 'warn'
    if (discountValue >= 20) return 'accent'
    return 'primary'
  }

  public isOfferExpiringSoon(offer: ChristmasOffer): boolean {
    return offer.timeRemaining > 0 && offer.timeRemaining < (24 * 60 * 60 * 1000) // Less than 24 hours
  }

  private updateOffer(updatedOffer: ChristmasOffer): void {
    const index = this.offers.findIndex(offer => offer.id === updatedOffer.id)
    if (index !== -1) {
      this.offers[index] = updatedOffer
      this.dataSource.data = [...this.offers]
    }
  }

  private showFlashSaleNotification(data: any): void {
    // Show flash sale notification
    console.log('Flash sale alert:', data)
    // In a real implementation, this would show a snackbar or dialog
  }

  public shareOffer(offer: ChristmasOffer): void {
    if (navigator.share) {
      navigator.share({
        title: offer.name,
        text: offer.description,
        url: window.location.href
      }).catch(console.error)
    } else {
      // Fallback for browsers that don't support Web Share API
      const url = window.location.href
      navigator.clipboard.writeText(url).then(() => {
        console.log('URL copied to clipboard')
      }).catch(console.error)
    }
  }

  public trackOfferClick(offer: ChristmasOffer): void {
    // Analytics tracking
    console.log('Offer clicked:', offer.id)
    // In a real implementation, this would send analytics data
  }
}