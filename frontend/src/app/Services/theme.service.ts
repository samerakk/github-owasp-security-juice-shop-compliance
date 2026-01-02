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
    
    this._document.documentElement.setAttribute('data-theme', newTheme)
    localStorage.setItem('theme-preference', newTheme)
    
    if (newTheme === 'dark') {
      this._document.body.classList.add('dark-mode')
    } else {
      this._document.body.classList.remove('dark-mode')
    }
  }

  initializeTheme (): void {
    const savedTheme = localStorage.getItem('theme-preference')
    
    if (savedTheme) {
      this._document.documentElement.setAttribute('data-theme', savedTheme)
      
      if (savedTheme === 'dark') {
        this._document.body.classList.add('dark-mode')
      } else {
        this._document.body.classList.remove('dark-mode')
      }
    }
  }
}
