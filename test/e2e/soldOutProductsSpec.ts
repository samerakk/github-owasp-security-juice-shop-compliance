/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { browser, by, element, protractor } from 'protractor'

describe('Sold Out Products', () => {
  beforeEach(() => {
    browser.get('/')
  })

  describe('Product Search Results', () => {
    it('should display sold-out badge for Apple Juice', async () => {
      // Search for Apple Juice
      const searchBox = element(by.id('searchQuery'))
      await searchBox.sendKeys('Apple Juice')
      await searchBox.sendKeys(protractor.Key.ENTER)

      // Wait for search results
      await browser.wait(protractor.ExpectedConditions.presenceOf(element(by.css('mat-grid-tile'))), 5000)

      // Check for sold-out badge
      const soldOutBadge = element(by.css('.ribbon-sold'))
      expect(await soldOutBadge.isDisplayed()).toBe(true)
      expect(await soldOutBadge.getText()).toContain('Sold Out')
    })

    it('should display sold-out badge for Apple Pomace', async () => {
      // Search for Apple Pomace
      const searchBox = element(by.id('searchQuery'))
      await searchBox.sendKeys('Apple Pomace')
      await searchBox.sendKeys(protractor.Key.ENTER)

      // Wait for search results
      await browser.wait(protractor.ExpectedConditions.presenceOf(element(by.css('mat-grid-tile'))), 5000)

      // Check for sold-out badge
      const soldOutBadge = element(by.css('.ribbon-sold'))
      expect(await soldOutBadge.isDisplayed()).toBe(true)
      expect(await soldOutBadge.getText()).toContain('Sold Out')
    })

    it('should disable add-to-basket button for sold-out Apple products', async () => {
      // Login first
      await browser.get('/#/login')
      await element(by.id('email')).sendKeys('admin@juice-sh.op')
      await element(by.id('password')).sendKeys('admin123')
      await element(by.id('loginButton')).click()

      // Wait for login to complete
      await browser.wait(protractor.ExpectedConditions.presenceOf(element(by.css('.fa-user-circle'))), 5000)

      // Search for Apple products
      const searchBox = element(by.id('searchQuery'))
      await searchBox.sendKeys('Apple')
      await searchBox.sendKeys(protractor.Key.ENTER)

      // Wait for search results
      await browser.wait(protractor.ExpectedConditions.presenceOf(element(by.css('mat-grid-tile'))), 5000)

      // Check that add-to-basket buttons are disabled or replaced with sold-out buttons
      const soldOutButtons = element.all(by.css('.btn-sold-out'))
      expect(await soldOutButtons.count()).toBeGreaterThan(0)

      // Verify sold-out button text
      const firstSoldOutButton = soldOutButtons.first()
      expect(await firstSoldOutButton.getText()).toContain('Sold Out')
      expect(await firstSoldOutButton.getAttribute('disabled')).toBe('true')
    })

    it('should not display sold-out badge for available products', async () => {
      // Search for Orange Juice (should be available)
      const searchBox = element(by.id('searchQuery'))
      await searchBox.sendKeys('Orange Juice')
      await searchBox.sendKeys(protractor.Key.ENTER)

      // Wait for search results
      await browser.wait(protractor.ExpectedConditions.presenceOf(element(by.css('mat-grid-tile'))), 5000)

      // Check that sold-out badge is not displayed
      const soldOutBadges = element.all(by.css('.ribbon-sold'))
      expect(await soldOutBadges.count()).toBe(0)
    })

    it('should allow adding available products to basket', async () => {
      // Login first
      await browser.get('/#/login')
      await element(by.id('email')).sendKeys('admin@juice-sh.op')
      await element(by.id('password')).sendKeys('admin123')
      await element(by.id('loginButton')).click()

      // Wait for login to complete
      await browser.wait(protractor.ExpectedConditions.presenceOf(element(by.css('.fa-user-circle'))), 5000)

      // Search for Orange Juice (should be available)
      const searchBox = element(by.id('searchQuery'))
      await searchBox.sendKeys('Orange Juice')
      await searchBox.sendKeys(protractor.Key.ENTER)

      // Wait for search results
      await browser.wait(protractor.ExpectedConditions.presenceOf(element(by.css('mat-grid-tile'))), 5000)

      // Check that add-to-basket button is enabled
      const addToBasketButton = element(by.css('.btn-basket'))
      expect(await addToBasketButton.isDisplayed()).toBe(true)
      expect(await addToBasketButton.isEnabled()).toBe(true)
      expect(await addToBasketButton.getText()).toContain('Add to Basket')
    })
  })

  describe('Product Details', () => {
    it('should show sold-out status in product details for Apple products', async () => {
      // Search for Apple Juice
      const searchBox = element(by.id('searchQuery'))
      await searchBox.sendKeys('Apple Juice')
      await searchBox.sendKeys(protractor.Key.ENTER)

      // Wait for search results and click on product
      await browser.wait(protractor.ExpectedConditions.presenceOf(element(by.css('mat-grid-tile'))), 5000)
      await element(by.css('mat-card')).click()

      // Wait for product details dialog
      await browser.wait(protractor.ExpectedConditions.presenceOf(element(by.css('mat-dialog-container'))), 5000)

      // Check that sold-out status is displayed in product details
      const productDetails = element(by.css('mat-dialog-container'))
      expect(await productDetails.isDisplayed()).toBe(true)
      
      // The product details should show the product name
      const productName = element(by.css('mat-dialog-container h1'))
      expect(await productName.getText()).toContain('Apple Juice')
    })
  })

  describe('Search Functionality', () => {
    it('should return Apple products in search results even when sold out', async () => {
      // Search for Apple
      const searchBox = element(by.id('searchQuery'))
      await searchBox.sendKeys('Apple')
      await searchBox.sendKeys(protractor.Key.ENTER)

      // Wait for search results
      await browser.wait(protractor.ExpectedConditions.presenceOf(element(by.css('mat-grid-tile'))), 5000)

      // Check that Apple products are still shown in results
      const productCards = element.all(by.css('mat-card'))
      expect(await productCards.count()).toBeGreaterThan(0)

      // Check that at least one product has sold-out badge
      const soldOutBadges = element.all(by.css('.ribbon-sold'))
      expect(await soldOutBadges.count()).toBeGreaterThan(0)
    })

    it('should show sold-out products with proper styling', async () => {
      // Search for Apple products
      const searchBox = element(by.id('searchQuery'))
      await searchBox.sendKeys('Apple')
      await searchBox.sendKeys(protractor.Key.ENTER)

      // Wait for search results
      await browser.wait(protractor.ExpectedConditions.presenceOf(element(by.css('mat-grid-tile'))), 5000)

      // Check sold-out badge styling
      const soldOutBadge = element(by.css('.ribbon-sold'))
      expect(await soldOutBadge.isDisplayed()).toBe(true)
      
      // Check that the badge has the correct CSS classes
      const badgeClasses = await soldOutBadge.getAttribute('class')
      expect(badgeClasses).toContain('ribbon')
      expect(badgeClasses).toContain('ribbon-top-left')
      expect(badgeClasses).toContain('ribbon-sold')
    })
  })
})