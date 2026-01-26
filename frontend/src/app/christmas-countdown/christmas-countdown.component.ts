/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { Component, OnInit, OnDestroy, Input } from '@angular/core'
import { Subscription, interval } from 'rxjs'

export interface CountdownConfig {
  targetDate: Date
  title?: string
  subtitle?: string
  showDays?: boolean
  showHours?: boolean
  showMinutes?: boolean
  showSeconds?: boolean
  urgencyThreshold?: number // Hours before showing urgency styling
  onComplete?: () => void
}

@Component({
  selector: 'app-christmas-countdown',
  templateUrl: './christmas-countdown.component.html',
  styleUrls: ['./christmas-countdown.component.scss']
})
export class ChristmasCountdownComponent implements OnInit, OnDestroy {
  @Input() config: CountdownConfig = {
    targetDate: new Date('2024-12-25T00:00:00Z'),
    title: '🎄 Christmas Countdown',
    subtitle: 'Time until Christmas!',
    showDays: true,
    showHours: true,
    showMinutes: true,
    showSeconds: true,
    urgencyThreshold: 24
  }

  public timeRemaining = {
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    total: 0
  }

  public isExpired = false
  public isUrgent = false
  public progressPercentage = 0

  private countdownSubscription?: Subscription
  private readonly startDate = new Date('2024-12-01T00:00:00Z') // Campaign start date

  constructor() {}

  ngOnInit(): void {
    this.startCountdown()
  }

  ngOnDestroy(): void {
    if (this.countdownSubscription) {
      this.countdownSubscription.unsubscribe()
    }
  }

  private startCountdown(): void {
    // Update immediately
    this.updateCountdown()

    // Then update every second
    this.countdownSubscription = interval(1000).subscribe(() => {
      this.updateCountdown()
    })
  }

  private updateCountdown(): void {
    const now = new Date().getTime()
    const targetTime = this.config.targetDate.getTime()
    const timeDifference = targetTime - now

    if (timeDifference <= 0) {
      this.handleExpiration()
      return
    }

    // Calculate time units
    this.timeRemaining = {
      days: Math.floor(timeDifference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((timeDifference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
      minutes: Math.floor((timeDifference % (1000 * 60 * 60)) / (1000 * 60)),
      seconds: Math.floor((timeDifference % (1000 * 60)) / 1000),
      total: timeDifference
    }

    // Check urgency
    const totalHours = timeDifference / (1000 * 60 * 60)
    this.isUrgent = totalHours <= (this.config.urgencyThreshold || 24)

    // Calculate progress percentage
    const campaignDuration = targetTime - this.startDate.getTime()
    const elapsed = now - this.startDate.getTime()
    this.progressPercentage = Math.min(100, Math.max(0, (elapsed / campaignDuration) * 100))
  }

  private handleExpiration(): void {
    this.isExpired = true
    this.timeRemaining = { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 }
    
    if (this.countdownSubscription) {
      this.countdownSubscription.unsubscribe()
    }

    if (this.config.onComplete) {
      this.config.onComplete()
    }
  }

  public getTimeUnit(unit: 'days' | 'hours' | 'minutes' | 'seconds'): string {
    return this.timeRemaining[unit].toString().padStart(2, '0')
  }

  public getUnitLabel(unit: 'days' | 'hours' | 'minutes' | 'seconds', value: number): string {
    const labels = {
      days: value === 1 ? 'Day' : 'Days',
      hours: value === 1 ? 'Hour' : 'Hours',
      minutes: value === 1 ? 'Minute' : 'Minutes',
      seconds: value === 1 ? 'Second' : 'Seconds'
    }
    return labels[unit]
  }

  public shouldShowUnit(unit: 'days' | 'hours' | 'minutes' | 'seconds'): boolean {
    const showConfig = {
      days: this.config.showDays,
      hours: this.config.showHours,
      minutes: this.config.showMinutes,
      seconds: this.config.showSeconds
    }
    return showConfig[unit] !== false
  }

  public getUrgencyMessage(): string {
    const totalHours = this.timeRemaining.total / (1000 * 60 * 60)
    
    if (totalHours <= 1) {
      return '⚡ Last hour! Don\'t miss out!'
    } else if (totalHours <= 6) {
      return '🔥 Only hours left! Act fast!'
    } else if (totalHours <= 24) {
      return '⏰ Less than 24 hours remaining!'
    } else if (this.timeRemaining.days <= 3) {
      return '📅 Only a few days left!'
    }
    
    return ''
  }

  public getProgressColor(): string {
    if (this.progressPercentage >= 90) return '#f44336' // Red
    if (this.progressPercentage >= 75) return '#ff9800' // Orange
    if (this.progressPercentage >= 50) return '#ffc107' // Amber
    return '#4caf50' // Green
  }

  public formatTimeRemaining(): string {
    if (this.isExpired) {
      return 'Offer Expired'
    }

    const parts: string[] = []
    
    if (this.config.showDays !== false && this.timeRemaining.days > 0) {
      parts.push(`${this.timeRemaining.days}d`)
    }
    
    if (this.config.showHours !== false && (this.timeRemaining.hours > 0 || parts.length > 0)) {
      parts.push(`${this.timeRemaining.hours}h`)
    }
    
    if (this.config.showMinutes !== false && (this.timeRemaining.minutes > 0 || parts.length > 0)) {
      parts.push(`${this.timeRemaining.minutes}m`)
    }
    
    if (this.config.showSeconds !== false) {
      parts.push(`${this.timeRemaining.seconds}s`)
    }
    
    return parts.join(' ')
  }

  public getAnimationDelay(index: number): string {
    return `${index * 0.1}s`
  }
}