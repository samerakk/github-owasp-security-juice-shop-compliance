/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { inject, TestBed } from '@angular/core/testing'
import { DOCUMENT } from '@angular/common'
import { ThemeService } from './theme.service'

describe('ThemeService', () => {
  let service: ThemeService
  let document: Document

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ThemeService]
    })
    service = TestBed.inject(ThemeService)
    document = TestBed.inject(DOCUMENT)
    localStorage.clear()
  })

  it('should be created', inject([ThemeService], (service: ThemeService) => {
    expect(service).toBeTruthy()
  }))

  it('should toggle from light to dark theme', () => {
    document.documentElement.setAttribute('data-theme', 'light')
    service.toggleTheme()
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
  })

  it('should toggle from dark to light theme', () => {
    document.documentElement.setAttribute('data-theme', 'dark')
    service.toggleTheme()
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')
  })

  it('should persist theme preference to localStorage after toggle', () => {
    document.documentElement.setAttribute('data-theme', 'light')
    service.toggleTheme()
    expect(localStorage.getItem('theme-preference')).toBe('dark')
  })

  it('should update data-theme attribute on documentElement', () => {
    document.documentElement.setAttribute('data-theme', 'light')
    service.toggleTheme()
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
    service.toggleTheme()
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')
  })

  it('should toggle dark-mode class on body', () => {
    document.documentElement.setAttribute('data-theme', 'light')
    service.toggleTheme()
    expect(document.body.classList.contains('dark-mode')).toBe(true)
    service.toggleTheme()
    expect(document.body.classList.contains('dark-mode')).toBe(false)
  })

  it('should load saved theme preference from localStorage on initialization', () => {
    localStorage.setItem('theme-preference', 'dark')
    service.initializeTheme()
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
    expect(document.body.classList.contains('dark-mode')).toBe(true)
  })

  it('should apply light theme from localStorage on initialization', () => {
    localStorage.setItem('theme-preference', 'light')
    service.initializeTheme()
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')
    expect(document.body.classList.contains('dark-mode')).toBe(false)
  })
})
