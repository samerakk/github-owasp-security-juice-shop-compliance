/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { Inject, Injectable } from '@angular/core'
import { DOCUMENT } from '@angular/common'

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  constructor (@Inject(DOCUMENT) private readonly _document: HTMLDocument) { }

  toggleTheme (): void {
    const currentTheme = this._document.documentElement.getAttribute('data-theme') || 'light'
    const newTheme = currentTheme === 'light' ? 'dark' : 'light'
    
    console.log('Toggling theme from', currentTheme, 'to', newTheme)
    
    this._document.documentElement.setAttribute('data-theme', newTheme)
    this._document.documentElement.style.colorScheme = newTheme
    localStorage.setItem('theme-preference', newTheme)
    
    if (newTheme === 'dark') {
      this._document.body.classList.add('dark-mode')
      this._document.body.classList.remove('light-mode')
    } else {
      this._document.body.classList.remove('dark-mode')
      this._document.body.classList.add('light-mode')
    }
  }

  initializeTheme (): void {
    const savedTheme = localStorage.getItem('theme-preference') || 'light'
    
    console.log('Initializing theme to', savedTheme)
    
    this._document.documentElement.setAttribute('data-theme', savedTheme)
    this._document.documentElement.style.colorScheme = savedTheme
    
    if (savedTheme === 'dark') {
      this._document.body.classList.add('dark-mode')
      this._document.body.classList.remove('light-mode')
    } else {
      this._document.body.classList.remove('dark-mode')
      this._document.body.classList.add('light-mode')
    }
  }
}
