/* 
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors. 
 * SPDX-License-Identifier: MIT 
 */

import { TestBed } from '@angular/core/testing'
import { CountdownTimerService, TimeRemaining } from './countdown-timer.service'

describe('CountdownTimerService', () => {
  let service: CountdownTimerService

  beforeEach(() => {
    TestBed.configureTestingModule({})
    service = TestBed.inject(CountdownTimerService)
  })

  afterEach(() => {
    service.destroyAllTimers()
  })

  it('should be created', () => {
    expect(service).toBeTruthy()
  })

  it('should create a timer for future date', (done) => {
    const futureDate = new Date()
    futureDate.setMinutes(futureDate.getMinutes() + 5) // 5 minutes from now

    const timer = service.createTimer('test-timer', futureDate)
    
    timer.subscribe(timeRemaining => {
      expect(timeRemaining.isExpired).toBeFalsy()
      expect(timeRemaining.minutes).toBeGreaterThan(0)
      done()
    })
  })

  it('should create expired timer for past date', (done) => {
    const pastDate = new Date()
    pastDate.setMinutes(pastDate.getMinutes() - 5) // 5 minutes ago

    const timer = service.createTimer('expired-timer', pastDate)
    
    timer.subscribe(timeRemaining => {
      expect(timeRemaining.isExpired).toBeTruthy()
      expect(timeRemaining.totalMilliseconds).toBe(0)
      done()
    })
  })

  it('should create timer for specific number of days', (done) => {
    const timer = service.createTimerForDays('days-timer', 2)
    
    timer.subscribe(timeRemaining => {
      expect(timeRemaining.isExpired).toBeFalsy()
      expect(timeRemaining.days).toBe(2)
      done()
    })
  })

  it('should destroy timer correctly', () => {
    const futureDate = new Date()
    futureDate.setMinutes(futureDate.getMinutes() + 5)

    service.createTimer('destroy-test', futureDate)
    expect(service.isTimerActive('destroy-test')).toBeTruthy()

    service.destroyTimer('destroy-test')
    expect(service.isTimerActive('destroy-test')).toBeFalsy()
  })

  it('should format time remaining correctly', () => {
    const timeRemaining: TimeRemaining = {
      days: 2,
      hours: 3,
      minutes: 45,
      seconds: 30,
      totalMilliseconds: 186330000,
      isExpired: false
    }

    const formatted = service.formatTimeRemaining(timeRemaining)
    expect(formatted).toContain('2 days')
    expect(formatted).toContain('3 hours')
    expect(formatted).toContain('45 minutes')
  })

  it('should format expired time correctly', () => {
    const expiredTime: TimeRemaining = {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalMilliseconds: 0,
      isExpired: true
    }

    const formatted = service.formatTimeRemaining(expiredTime)
    expect(formatted).toBe('Expired')
  })

  it('should get current time remaining', () => {
    const futureDate = new Date()
    futureDate.setMinutes(futureDate.getMinutes() + 10)

    service.createTimer('current-test', futureDate)
    const current = service.getCurrentTimeRemaining('current-test')
    
    expect(current).toBeTruthy()
    expect(current!.isExpired).toBeFalsy()
  })

  it('should return null for non-existent timer', () => {
    const timer = service.getTimer('non-existent')
    expect(timer).toBeNull()
    
    const current = service.getCurrentTimeRemaining('non-existent')
    expect(current).toBeNull()
  })
})