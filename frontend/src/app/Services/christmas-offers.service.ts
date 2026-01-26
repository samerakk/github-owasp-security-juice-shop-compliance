/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { Injectable } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { Observable } from 'rxjs'
import { environment } from '../../environments/environment'

export interface ChristmasOffersResponse {
  status: string
  data: any[]
}

export interface ChristmasProductsResponse {
  status: string
  data: any[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

export interface ChristmasCountdownResponse {
  status: string
  data: {
    days: number
    hours: number
    minutes: number
    seconds: number
    timeRemaining: number
    message: string
  }
}

export interface ChristmasAnalyticsResponse {
  status: string
  data: {
    totalOffers: number
    activeOffers: number
    totalBundles: number
    estimatedSavings: number
    popularCategories: string[]
    conversionRate: number
    averageOrderValue: number
  }
}

@Injectable({
  providedIn: 'root'
})
export class ChristmasOffersService {
  private readonly hostServer = environment.hostServer
  private readonly restEndpoint = this.hostServer + '/rest'

  constructor(private http: HttpClient) {}

  getChristmasOffers(): Observable<ChristmasOffersResponse> {
    return this.http.get<ChristmasOffersResponse>(`${this.restEndpoint}/christmas/offers`)
  }

  getChristmasProducts(params?: {
    page?: number
    limit?: number
    category?: string
    ageGroup?: string
  }): Observable<ChristmasProductsResponse> {
    let queryParams = ''
    if (params) {
      const searchParams = new URLSearchParams()
      if (params.page) searchParams.append('page', params.page.toString())
      if (params.limit) searchParams.append('limit', params.limit.toString())
      if (params.category) searchParams.append('category', params.category)
      if (params.ageGroup) searchParams.append('ageGroup', params.ageGroup)
      queryParams = searchParams.toString() ? '?' + searchParams.toString() : ''
    }
    
    return this.http.get<ChristmasProductsResponse>(`${this.restEndpoint}/christmas/products${queryParams}`)
  }

  getChristmasBundles(): Observable<ChristmasOffersResponse> {
    return this.http.get<ChristmasOffersResponse>(`${this.restEndpoint}/christmas/bundles`)
  }

  applyChristmasDiscount(basketId: number, offerId: string, userId?: number): Observable<any> {
    return this.http.post(`${this.restEndpoint}/christmas/apply-discount/${basketId}`, {
      offerId,
      UserId: userId
    })
  }

  getChristmasCountdown(): Observable<ChristmasCountdownResponse> {
    return this.http.get<ChristmasCountdownResponse>(`${this.restEndpoint}/christmas/countdown`)
  }

  getChristmasAnalytics(): Observable<ChristmasAnalyticsResponse> {
    return this.http.get<ChristmasAnalyticsResponse>(`${this.restEndpoint}/christmas/analytics`)
  }

  // Wishlist functionality for Christmas products
  addToChristmasWishlist(productId: number): Observable<any> {
    return this.http.post(`${this.restEndpoint}/christmas/wishlist`, { productId })
  }

  getChristmasWishlist(): Observable<any> {
    return this.http.get(`${this.restEndpoint}/christmas/wishlist`)
  }

  removeFromChristmasWishlist(productId: number): Observable<any> {
    return this.http.delete(`${this.restEndpoint}/christmas/wishlist/${productId}`)
  }

  // Share Christmas offers
  shareChristmasOffer(offerId: string, platform: string): Observable<any> {
    return this.http.post(`${this.restEndpoint}/christmas/share`, {
      offerId,
      platform
    })
  }

  // Track Christmas offer interactions for analytics
  trackChristmasOfferInteraction(offerId: string, action: string): Observable<any> {
    return this.http.post(`${this.restEndpoint}/christmas/track`, {
      offerId,
      action,
      timestamp: new Date().toISOString()
    })
  }

  // Get personalized Christmas recommendations
  getChristmasRecommendations(userId?: number, ageGroup?: string): Observable<any> {
    const params: any = {}
    if (userId) params.userId = userId
    if (ageGroup) params.ageGroup = ageGroup

    return this.http.get(`${this.restEndpoint}/christmas/recommendations`, { params })
  }

  // Subscribe to Christmas offer notifications
  subscribeToChristmasNotifications(email: string, preferences: string[]): Observable<any> {
    return this.http.post(`${this.restEndpoint}/christmas/notifications/subscribe`, {
      email,
      preferences
    })
  }

  // Get Christmas gift guide
  getChristmasGiftGuide(budget?: number, category?: string, recipient?: string): Observable<any> {
    const params: any = {}
    if (budget) params.budget = budget
    if (category) params.category = category
    if (recipient) params.recipient = recipient

    return this.http.get(`${this.restEndpoint}/christmas/gift-guide`, { params })
  }

  // Christmas flash sales
  getActiveFlashSales(): Observable<any> {
    return this.http.get(`${this.restEndpoint}/christmas/flash-sales`)
  }

  // Christmas loyalty points
  getChristmasLoyaltyBonus(): Observable<any> {
    return this.http.get(`${this.restEndpoint}/christmas/loyalty-bonus`)
  }

  // Christmas shipping promotions
  getChristmasShippingOffers(): Observable<any> {
    return this.http.get(`${this.restEndpoint}/christmas/shipping-offers`)
  }

  // Christmas inventory check
  checkChristmasProductAvailability(productId: number): Observable<any> {
    return this.http.get(`${this.restEndpoint}/christmas/availability/${productId}`)
  }

  // Christmas price alerts
  setChristmasPriceAlert(productId: number, targetPrice: number): Observable<any> {
    return this.http.post(`${this.restEndpoint}/christmas/price-alert`, {
      productId,
      targetPrice
    })
  }

  // Christmas social features
  getChristmasReviews(productId: number): Observable<any> {
    return this.http.get(`${this.restEndpoint}/christmas/reviews/${productId}`)
  }

  submitChristmasReview(productId: number, rating: number, comment: string): Observable<any> {
    return this.http.post(`${this.restEndpoint}/christmas/reviews`, {
      productId,
      rating,
      comment
    })
  }

  // Christmas gamification
  getChristmasRewards(): Observable<any> {
    return this.http.get(`${this.restEndpoint}/christmas/rewards`)
  }

  claimChristmasReward(rewardId: string): Observable<any> {
    return this.http.post(`${this.restEndpoint}/christmas/rewards/claim`, { rewardId })
  }
}