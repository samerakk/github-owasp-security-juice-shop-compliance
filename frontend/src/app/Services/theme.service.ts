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
  private readonly LIGHT_THEME = 'indigo-pink-theme'
  private readonly DARK_THEME = 'deeppurple-amber-theme'
  private readonly THEME_PREFERENCE_KEY = 'theme-preference'

  constructor (@Inject(DOCUMENT) private readonly _document: HTMLDocument) { }

  toggleTheme (): void {
    const currentTheme = this._document.body.className
    const isDarkMode = currentTheme.includes(this.DARK_THEME)
    const newTheme = isDarkMode ? this.LIGHT_THEME : this.DARK_THEME
    
    console.log('Toggling theme from', isDarkMode ? 'dark' : 'light', 'to', isDarkMode ? 'light' : 'dark')
    
    this.applyTheme(newTheme)
    localStorage.setItem(this.THEME_PREFERENCE_KEY, newTheme)
  }

  initializeTheme (): void {
    const savedTheme = localStorage.getItem(this.THEME_PREFERENCE_KEY) || this.LIGHT_THEME
    
    console.log('Initializing theme to', savedTheme)
    
    this.applyTheme(savedTheme)
  }

  private applyTheme (theme: string): void {
    // Remove all theme classes
    this._document.body.classList.remove(
      this.LIGHT_THEME,
      this.DARK_THEME,
      'deeppurple-amber-theme',
      'pink-bluegrey-theme',
      'purple-green-theme',
      'bluegrey-lightgreen-theme',
      'blue-lightblue-theme',
      'deeporange-indigo-theme'
    )
    
    // Add the new theme class
    this._document.body.classList.add(theme)
  }
}
