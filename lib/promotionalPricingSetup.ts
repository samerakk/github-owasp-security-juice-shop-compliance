/* 
 * Copyright (c) 2014-2024 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import config from 'config'
import logger from './logger'

/**
 * Setup promotional pricing configuration for Apple Juice
 * This script sets up the promotional period dates and validates the configuration
 */
export class PromotionalPricingSetup {
  /**
   * Initialize promotional pricing configuration
   * Sets up a 3-day promotional period starting from the current date
   */
  static initializePromotionalPricing(): void {
    try {
      const products = config.get<any[]>('products')
      const appleJuiceProduct = products.find(product => 
        product.name === 'Apple Juice (1000ml)'
      )

      if (!appleJuiceProduct) {
        logger.warn('Apple Juice (1000ml) product not found in configuration')
        return
      }

      // Set up 3-day promotional period starting from current date
      const startDate = new Date()
      const endDate = new Date()
      endDate.setDate(startDate.getDate() + 3) // 3 days from now

      // Update the product configuration with promotional pricing
      if (!appleJuiceProduct.promotion) {
        appleJuiceProduct.promotion = {
          discount: 50,
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          active: true
        }

        logger.info(`Promotional pricing initialized for Apple Juice (1000ml):`)
        logger.info(`- Discount: 50%`)
        logger.info(`- Start Date: ${startDate.toISOString()}`)
        logger.info(`- End Date: ${endDate.toISOString()}`)
        logger.info(`- Duration: 3 days`)
      } else {
        logger.info('Promotional pricing already configured for Apple Juice (1000ml)')
      }

      this.validatePromotionalConfiguration(appleJuiceProduct)
    } catch (error) {
      logger.error(`Failed to initialize promotional pricing: ${error.message}`)
    }
  }

  /**
   * Validate promotional pricing configuration
   * @param product The product with promotional configuration
   */
  static validatePromotionalConfiguration(product: any): boolean {
    try {
      if (!product.promotion) {
        logger.warn(`No promotional configuration found for ${product.name}`)
        return false
      }

      const { discount, startDate, endDate, active } = product.promotion

      // Validate discount percentage
      if (typeof discount !== 'number' || discount <= 0 || discount > 100) {
        logger.error(`Invalid discount percentage: ${discount}. Must be between 1-100.`)
        return false
      }

      // Validate dates
      const start = new Date(startDate)
      const end = new Date(endDate)

      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        logger.error('Invalid promotional dates provided')
        return false
      }

      if (end <= start) {
        logger.error('End date must be after start date')
        return false
      }

      // Validate 3-day duration
      const durationMs = end.getTime() - start.getTime()
      const durationDays = durationMs / (1000 * 60 * 60 * 24)

      if (Math.abs(durationDays - 3) > 0.1) { // Allow small floating point differences
        logger.warn(`Promotional duration is ${durationDays.toFixed(2)} days, expected 3 days`)
      }

      // Validate active flag
      if (typeof active !== 'boolean') {
        logger.error('Promotional active flag must be a boolean')
        return false
      }

      logger.info(`Promotional configuration validated successfully for ${product.name}`)
      return true
    } catch (error) {
      logger.error(`Failed to validate promotional configuration: ${error.message}`)
      return false
    }
  }

  /**
   * Get current promotional status for a product
   * @param productName The name of the product
   * @returns Promotional status information
   */
  static getPromotionalStatus(productName: string): any {
    try {
      const products = config.get<any[]>('products')
      const product = products.find(p => p.name === productName)

      if (!product || !product.promotion) {
        return {
          hasPromotion: false,
          isActive: false,
          message: 'No promotional configuration found'
        }
      }

      const now = new Date()
      const startDate = new Date(product.promotion.startDate)
      const endDate = new Date(product.promotion.endDate)

      const isActive = product.promotion.active && 
                      now >= startDate && 
                      now <= endDate

      const timeRemaining = isActive ? endDate.getTime() - now.getTime() : 0
      const hoursRemaining = Math.floor(timeRemaining / (1000 * 60 * 60))

      return {
        hasPromotion: true,
        isActive,
        discount: product.promotion.discount,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        hoursRemaining: isActive ? hoursRemaining : 0,
        message: isActive 
          ? `Promotion active: ${product.promotion.discount}% off, ${hoursRemaining} hours remaining`
          : 'Promotion not currently active'
      }
    } catch (error) {
      logger.error(`Failed to get promotional status: ${error.message}`)
      return {
        hasPromotion: false,
        isActive: false,
        message: 'Error retrieving promotional status'
      }
    }
  }

  /**
   * Update promotional period dates
   * @param productName The name of the product
   * @param startDate New start date
   * @param endDate New end date
   */
  static updatePromotionalPeriod(productName: string, startDate: Date, endDate: Date): boolean {
    try {
      const products = config.get<any[]>('products')
      const product = products.find(p => p.name === productName)

      if (!product) {
        logger.error(`Product ${productName} not found`)
        return false
      }

      if (!product.promotion) {
        logger.error(`No promotional configuration found for ${productName}`)
        return false
      }

      // Validate dates
      if (endDate <= startDate) {
        logger.error('End date must be after start date')
        return false
      }

      // Update dates
      product.promotion.startDate = startDate.toISOString()
      product.promotion.endDate = endDate.toISOString()

      logger.info(`Updated promotional period for ${productName}:`)
      logger.info(`- Start: ${startDate.toISOString()}`)
      logger.info(`- End: ${endDate.toISOString()}`)

      return this.validatePromotionalConfiguration(product)
    } catch (error) {
      logger.error(`Failed to update promotional period: ${error.message}`)
      return false
    }
  }
}

export default PromotionalPricingSetup