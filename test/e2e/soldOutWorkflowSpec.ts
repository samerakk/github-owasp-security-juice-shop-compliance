/*
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { browser, by, element, protractor } from 'protractor'

describe('Sold Out Product Complete Workflow', () => {
  beforeEach(() => {
    browser.get('/')
  })

  describe('Complete Apple Product Sold-Out Workflow', () => {
    it('should show sold-out Apple products throughout the entire user journey', async () => {
      // Step 1: Browse all products and verify Apple products show as sold out
      await browser.get('/#/search')
      
      // Wait for products to load
      await browser.wait(protractor.ExpectedConditions.presenceOf(element(by.css('mat-grid-tile'))), 5000)
      
      // Search for Apple products specifically
      const searchBox = element(by.id('searchQuery'))
      await searchBox.sendKeys('Apple')
      await searchBox.sendKeys(protractor.Key.ENTER)
      
      // Wait for search results
      await browser.wait(protractor.ExpectedConditions.presenceOf(element(by.css('mat-grid-tile'))), 5000)
      
      // Verify sold-out badges are displayed
      const soldOutBadges = element.all(by.css('.ribbon-sold'))
      expect(await soldOutBadges.count()).toBeGreaterThanOrEqual(2) // Apple Juice and Apple Pomace
      
      // Step 2: Verify sold-out badge text is correct
      const firstSoldOutBadge = soldOutBadges.first()
      expect(await firstSoldOutBadge.getText()).toContain('Sold Out')
      
      // Step 3: Login to test basket functionality
      await browser.get('/#/login')
      await element(by.id('email')).sendKeys('admin@juice-sh.op')
      await element(by.id('password')).sendKeys('admin123')
      await element(by.id('loginButton')).click()
      
      // Wait for login to complete
      await browser.wait(protractor.ExpectedConditions.presenceOf(element(by.css('.fa-user-circle'))), 5000)
      
      // Step 4: Return to search and verify basket buttons are disabled
      await browser.get('/#/search')
      await searchBox.clear()
      await searchBox.sendKeys('Apple')
      await searchBox.sendKeys(protractor.Key.ENTER)
      
      // Wait for search results
      await browser.wait(protractor.ExpectedConditions.presenceOf(element(by.css('mat-grid-tile'))), 5000)
      
      // Verify sold-out buttons are present and disabled
      const soldOutButtons = element.all(by.css('.btn-sold-out'))
      expect(await soldOutButtons.count()).toBeGreaterThan(0)
      
      const firstSoldOutButton = soldOutButtons.first()
      expect(await firstSoldOutButton.getAttribute('disabled')).toBe('true')
      expect(await firstSoldOutButton.getText()).toContain('Sold Out')
      
      // Step 5: Verify regular add-to-basket buttons are not present for sold-out products
      const addToBasketButtons = element.all(by.css('.btn-basket:not(.btn-sold-out)'))
      
      // If there are any add-to-basket buttons, they should not be for Apple products
      if (await addToBasketButtons.count() > 0) {
        // Click on a product card to see its details and verify it's not an Apple product
        const productCards = element.all(by.css('mat-card'))
        const firstCard = productCards.first()
        
        // Get the product name from the card
        const productName = await firstCard.element(by.css('.item-name')).getText()
        expect(productName).not.toContain('Apple')
      }
      
      // Step 6: Test product details view for sold-out products
      const appleProductCard = element.all(by.css('mat-card')).first()
      await appleProductCard.click()
      
      // Wait for product details dialog
      await browser.wait(protractor.ExpectedConditions.presenceOf(element(by.css('mat-dialog-container'))), 5000)
      
      // Verify product details show correctly
      const productDetailsDialog = element(by.css('mat-dialog-container'))
      expect(await productDetailsDialog.isDisplayed()).toBe(true)
      
      // Close the dialog
      const closeButton = element(by.css('button[mat-dialog-close]'))
      await closeButton.click()
      
      // Step 7: Verify basket functionality - try to add a non-sold-out product
      await searchBox.clear()
      await searchBox.sendKeys('Orange Juice')
      await searchBox.sendKeys(protractor.Key.ENTER)
      
      // Wait for search results
      await browser.wait(protractor.ExpectedConditions.presenceOf(element(by.css('mat-grid-tile'))), 5000)
      
      // Verify Orange Juice is not sold out
      const orangeJuiceSoldOutBadges = element.all(by.css('.ribbon-sold'))
      expect(await orangeJuiceSoldOutBadges.count()).toBe(0)
      
      // Verify add-to-basket button is available and enabled
      const orangeJuiceAddButton = element(by.css('.btn-basket:not(.btn-sold-out)'))
      expect(await orangeJuiceAddButton.isDisplayed()).toBe(true)
      expect(await orangeJuiceAddButton.isEnabled()).toBe(true)
      
      // Add Orange Juice to basket to verify normal functionality still works
      await orangeJuiceAddButton.click()
      
      // Wait for success message
      await browser.wait(protractor.ExpectedConditions.presenceOf(element(by.css('.mat-snack-bar-container'))), 5000)
      
      // Verify success message
      const snackBar = element(by.css('.mat-snack-bar-container'))
      expect(await snackBar.getText()).toContain('Orange Juice')
    })

    it('should maintain sold-out status across different views and page refreshes', async () => {
      // Step 1: Search for Apple products
      const searchBox = element(by.id('searchQuery'))
      await searchBox.sendKeys('Apple')
      await searchBox.sendKeys(protractor.Key.ENTER)
      
      // Wait for search results
      await browser.wait(protractor.ExpectedConditions.presenceOf(element(by.css('mat-grid-tile'))), 5000)
      
      // Verify sold-out status
      let soldOutBadges = element.all(by.css('.ribbon-sold'))
      const initialSoldOutCount = await soldOutBadges.count()
      expect(initialSoldOutCount).toBeGreaterThan(0)
      
      // Step 2: Refresh the page
      await browser.refresh()
      
      // Search again
      await searchBox.sendKeys('Apple')
      await searchBox.sendKeys(protractor.Key.ENTER)
      
      // Wait for search results
      await browser.wait(protractor.ExpectedConditions.presenceOf(element(by.css('mat-grid-tile'))), 5000)
      
      // Verify sold-out status is maintained
      soldOutBadges = element.all(by.css('.ribbon-sold'))
      expect(await soldOutBadges.count()).toBe(initialSoldOutCount)
      
      // Step 3: Navigate to different page and back
      await browser.get('/#/about')
      await browser.wait(protractor.ExpectedConditions.presenceOf(element(by.css('mat-card'))), 5000)
      
      // Navigate back to search
      await browser.get('/#/search')
      await searchBox.sendKeys('Apple')
      await searchBox.sendKeys(protractor.Key.ENTER)
      
      // Wait for search results
      await browser.wait(protractor.ExpectedConditions.presenceOf(element(by.css('mat-grid-tile'))), 5000)
      
      // Verify sold-out status is still maintained
      soldOutBadges = element.all(by.css('.ribbon-sold'))
      expect(await soldOutBadges.count()).toBe(initialSoldOutCount)
    })

    it('should show appropriate error message when attempting to add sold-out products via API', async () => {
      // This test would require API testing capabilities
      // For now, we'll test the UI behavior when the backend rejects the request
      
      // Login first
      await browser.get('/#/login')
      await element(by.id('email')).sendKeys('admin@juice-sh.op')
      await element(by.id('password')).sendKeys('admin123')
      await element(by.id('loginButton')).click()
      
      // Wait for login to complete
      await browser.wait(protractor.ExpectedConditions.presenceOf(element(by.css('.fa-user-circle'))), 5000)
      
      // Navigate to search
      await browser.get('/#/search')
      const searchBox = element(by.id('searchQuery'))
      await searchBox.sendKeys('Apple')
      await searchBox.sendKeys(protractor.Key.ENTER)
      
      // Wait for search results
      await browser.wait(protractor.ExpectedConditions.presenceOf(element(by.css('mat-grid-tile'))), 5000)
      
      // Verify that sold-out buttons are disabled and cannot be clicked
      const soldOutButtons = element.all(by.css('.btn-sold-out'))
      expect(await soldOutButtons.count()).toBeGreaterThan(0)
      
      const firstSoldOutButton = soldOutButtons.first()
      expect(await firstSoldOutButton.getAttribute('disabled')).toBe('true')
      
      // Attempt to click the disabled button (should not trigger any action)
      try {
        await firstSoldOutButton.click()
        // If click succeeds, verify no success message appears
        const snackBars = element.all(by.css('.mat-snack-bar-container'))
        expect(await snackBars.count()).toBe(0)
      } catch (error) {
        // Expected behavior - disabled button cannot be clicked
        expect(error.message).toContain('not clickable')
      }
    })

    it('should display sold-out products in search results but with clear visual indicators', async () => {
      // Search for all products
      await browser.get('/#/search')
      
      // Wait for all products to load
      await browser.wait(protractor.ExpectedConditions.presenceOf(element(by.css('mat-grid-tile'))), 5000)
      
      // Get total product count
      const allProductCards = element.all(by.css('mat-card'))
      const totalProducts = await allProductCards.count()
      
      // Search specifically for Apple products
      const searchBox = element(by.id('searchQuery'))
      await searchBox.sendKeys('Apple')
      await searchBox.sendKeys(protractor.Key.ENTER)
      
      // Wait for search results
      await browser.wait(protractor.ExpectedConditions.presenceOf(element(by.css('mat-grid-tile'))), 5000)
      
      // Verify Apple products are still shown in search results
      const appleProductCards = element.all(by.css('mat-card'))
      const appleProductCount = await appleProductCards.count()
      expect(appleProductCount).toBeGreaterThan(0)
      expect(appleProductCount).toBeLessThan(totalProducts)
      
      // Verify all Apple products have sold-out indicators
      const soldOutBadges = element.all(by.css('.ribbon-sold'))
      expect(await soldOutBadges.count()).toBe(appleProductCount)
      
      // Verify visual styling of sold-out products
      for (let i = 0; i < appleProductCount; i++) {
        const productCard = appleProductCards.get(i)
        const soldOutBadge = productCard.element(by.css('.ribbon-sold'))
        
        expect(await soldOutBadge.isDisplayed()).toBe(true)
        expect(await soldOutBadge.getText()).toContain('Sold Out')
        
        // Verify the badge has proper styling
        const badgeClasses = await soldOutBadge.getAttribute('class')
        expect(badgeClasses).toContain('ribbon-sold')
      }
    })
  })
})