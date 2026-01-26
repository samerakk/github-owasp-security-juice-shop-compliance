/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { TestBed } from '@angular/core/testing'
import { TranslateModule, TranslateService } from '@ngx-translate/core'
import { HttpClientTestingModule } from '@angular/common/http/testing'

describe('I18nService - Apple Pomace (No Sugar) Translations', () => {
  let translateService: TranslateService

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        TranslateModule.forRoot()
      ]
    })
    translateService = TestBed.inject(TranslateService)
  })

  it('should be created', () => {
    expect(translateService).toBeTruthy()
  })

  it('should have translation key for Apple Pomace (No Sugar)', () => {
    const translations = {
      'Apple Pomace (No Sugar)': 'Apple Pomace (No Sugar)'
    }
    
    translateService.setTranslation('en', translations)
    translateService.use('en')
    
    const translation = translateService.instant('Apple Pomace (No Sugar)')
    expect(translation).toBe('Apple Pomace (No Sugar)')
  })

  it('should handle missing translation for Apple Pomace (No Sugar)', () => {
    translateService.setTranslation('en', {})
    translateService.use('en')
    
    const translation = translateService.instant('Apple Pomace (No Sugar)')
    expect(translation).toBe('Apple Pomace (No Sugar)')
  })

  it('should support multiple language translations for Apple Pomace (No Sugar)', () => {
    const englishTranslations = {
      'Apple Pomace (No Sugar)': 'Apple Pomace (No Sugar)'
    }
    const germanTranslations = {
      'Apple Pomace (No Sugar)': 'Apfeltrester (Ohne Zucker)'
    }
    
    translateService.setTranslation('en', englishTranslations)
    translateService.setTranslation('de', germanTranslations)
    
    translateService.use('en')
    expect(translateService.instant('Apple Pomace (No Sugar)')).toBe('Apple Pomace (No Sugar)')
    
    translateService.use('de')
    expect(translateService.instant('Apple Pomace (No Sugar)')).toBe('Apfeltrester (Ohne Zucker)')
  })

  it('should handle promotional product descriptions in translations', () => {
    const translations = {
      'PROMOTIONAL_DISCOUNT': '{{percentage}}% OFF limited-time discount!',
      'HEALTHY_OPTION': 'Perfect for health-conscious customers'
    }
    
    translateService.setTranslation('en', translations)
    translateService.use('en')
    
    const discountText = translateService.instant('PROMOTIONAL_DISCOUNT', { percentage: 50 })
    expect(discountText).toBe('50% OFF limited-time discount!')
    
    const healthText = translateService.instant('HEALTHY_OPTION')
    expect(healthText).toBe('Perfect for health-conscious customers')
  })

  it('should validate translation keys for product catalog', () => {
    const productTranslations = {
      'Apple Pomace (No Sugar)': 'Apple Pomace (No Sugar)',
      'Finest pressings of apples with no added sugar. Perfect for health-conscious customers!': 'Finest pressings of apples with no added sugar. Perfect for health-conscious customers!'
    }
    
    translateService.setTranslation('en', productTranslations)
    translateService.use('en')
    
    Object.keys(productTranslations).forEach(key => {
      const translation = translateService.instant(key)
      expect(translation).toBe(productTranslations[key])
    })
  })

  it('should handle special characters in Apple Pomace (No Sugar) translations', () => {
    const translations = {
      'Apple Pomace (No Sugar)': 'Apple Pomace (No Sugar) 🍎',
      'NEW_LAUNCH_MESSAGE': '🍎 NEW LAUNCH: Apple Pomace (No Sugar) 🍎'
    }
    
    translateService.setTranslation('en', translations)
    translateService.use('en')
    
    expect(translateService.instant('Apple Pomace (No Sugar)')).toContain('🍎')
    expect(translateService.instant('NEW_LAUNCH_MESSAGE')).toContain('🍎 NEW LAUNCH')
  })
})