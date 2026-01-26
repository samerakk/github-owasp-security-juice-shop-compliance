/* 
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors. 
 * SPDX-License-Identifier: MIT 
 */

import { Injectable } from '@angular/core'
import { BehaviorSubject, Observable, interval } from 'rxjs'
import { map, takeWhile } from 'rxjs/operators'

export interface TimeRemaining {
  days: number
  hours: number
  minutes: number
  seconds: number
  totalMilliseconds: number
  isExpired: boolean
}

@Injectable({
  providedIn: 'root'
})
export class CountdownTimerService {
  private timers: Map<string, BehaviorSubject<TimeRemaining>> = new Map()

  constructor() {}

  /**
   * Create a countdown timer for a specific end date
   * @param timerId Unique identifier for the timer
   * @param endDate The target end date
   * @returns Observable that emits time remaining updates
   */
  createTimer(timerId: string, endDate: Date): Observable<TimeRemaining> {
    // Clean up existing timer if it exists
    this.destroyTimer(timerId)

    const timerSubject = new BehaviorSubject<TimeRemaining>(this.calculateTimeRemaining(endDate))
    this.timers.set(timerId, timerSubject)

    // Update timer every second
    interval(1000).pipe(
      map(() => this.calculateTimeRemaining(endDate)),
      takeWhile(timeRemaining => !timeRemaining.isExpired, true) // Include the final emission when expired
    ).subscribe(timeRemaining => {
      timerSubject.next(timeRemaining)
      
      // Auto-cleanup when expired
      if (timeRemaining.isExpired) {
        setTimeout(() => this.destroyTimer(timerId), 1000)
      }
    })

    return timerSubject.asObservable()
  }

  /**
   * Get an existing timer
   * @param timerId Unique identifier for the timer
   * @returns Observable of time remaining or null if timer doesn't exist
   */
  getTimer(timerId: string): Observable<TimeRemaining> | null {
    const timer = this.timers.get(timerId)
    return timer ? timer.asObservable() : null
  }

  /**
   * Destroy a specific timer
   * @param timerId Unique identifier for the timer
   */
  destroyTimer(timerId: string): void {
    const timer = this.timers.get(timerId)
    if (timer) {
      timer.complete()
      this.timers.delete(timerId)
    }
  }

  /**
   * Destroy all timers
   */
  destroyAllTimers(): void {
    this.timers.forEach((timer, timerId) => {
      timer.complete()
    })
    this.timers.clear()
  }

  /**
   * Check if a timer exists and is active
   * @param timerId Unique identifier for the timer
   * @returns boolean indicating if timer exists and is active
   */
  isTimerActive(timerId: string): boolean {
    const timer = this.timers.get(timerId)
    if (!timer) return false
    
    const currentValue = timer.getValue()
    return !currentValue.isExpired
  }

  /**
   * Get current time remaining for a timer
   * @param timerId Unique identifier for the timer
   * @returns Current time remaining or null if timer doesn't exist
   */
  getCurrentTimeRemaining(timerId: string): TimeRemaining | null {
    const timer = this.timers.get(timerId)
    return timer ? timer.getValue() : null
  }

  /**
   * Calculate time remaining until a specific date
   * @param endDate The target end date
   * @returns TimeRemaining object with calculated values
   */
  private calculateTimeRemaining(endDate: Date): TimeRemaining {
    const now = new Date()
    const timeDiff = endDate.getTime() - now.getTime()

    if (timeDiff <= 0) {
      return {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        totalMilliseconds: 0,
        isExpired: true
      }
    }

    const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60))
    const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000)

    return {
      days,
      hours,
      minutes,
      seconds,
      totalMilliseconds: timeDiff,
      isExpired: false
    }
  }

  /**
   * Format time remaining as a human-readable string
   * @param timeRemaining TimeRemaining object
   * @returns Formatted string representation
   */
  formatTimeRemaining(timeRemaining: TimeRemaining): string {
    if (timeRemaining.isExpired) {
      return 'Expired'
    }

    const parts: string[] = []
    
    if (timeRemaining.days > 0) {
      parts.push(`${timeRemaining.days} day${timeRemaining.days !== 1 ? 's' : ''}`)
    }
    
    if (timeRemaining.hours > 0) {
      parts.push(`${timeRemaining.hours} hour${timeRemaining.hours !== 1 ? 's' : ''}`)
    }
    
    if (timeRemaining.minutes > 0) {
      parts.push(`${timeRemaining.minutes} minute${timeRemaining.minutes !== 1 ? 's' : ''}`)
    }
    
    if (timeRemaining.seconds > 0 && timeRemaining.days === 0) {
      parts.push(`${timeRemaining.seconds} second${timeRemaining.seconds !== 1 ? 's' : ''}`)
    }

    return parts.length > 0 ? parts.join(', ') : 'Less than a minute'
  }

  /**
   * Create a timer that counts down to a specific number of days from now
   * @param timerId Unique identifier for the timer
   * @param days Number of days from now
   * @returns Observable that emits time remaining updates
   */
  createTimerForDays(timerId: string, days: number): Observable<TimeRemaining> {
    const endDate = new Date()
    endDate.setDate(endDate.getDate() + days)
    return this.createTimer(timerId, endDate)
  }

  /**
   * Create a timer that counts down to a specific number of hours from now
   * @param timerId Unique identifier for the timer
   * @param hours Number of hours from now
   * @returns Observable that emits time remaining updates
   */
  createTimerForHours(timerId: string, hours: number): Observable<TimeRemaining> {
    const endDate = new Date()
    endDate.setTime(endDate.getTime() + (hours * 60 * 60 * 1000))
    return this.createTimer(timerId, endDate)
  }

  /**
   * Create a timer that counts down to a specific number of minutes from now
   * @param timerId Unique identifier for the timer
   * @param minutes Number of minutes from now
   * @returns Observable that emits time remaining updates
   */
  createTimerForMinutes(timerId: string, minutes: number): Observable<TimeRemaining> {
    const endDate = new Date()
    endDate.setTime(endDate.getTime() + (minutes * 60 * 1000))
    return this.createTimer(timerId, endDate)
  }
}