/* 
 * Script to update Apple Juice product configuration with promotional pricing
 * This script adds promotional pricing configuration to the Apple Juice (1000ml) product
 */

const fs = require('fs')
const path = require('path')

const configPath = path.join(__dirname, '..', 'config', 'default.yml')

try {
  // Read the current configuration
  let configContent = fs.readFileSync(configPath, 'utf8')
  
  // Find the Apple Juice product section and add promotion configuration
  const appleJuicePattern = /(\s+name: 'Apple Juice \(1000ml\)'\s+price: 1\.99\s+deluxePrice: 0\.99\s+limitPerUser: 5\s+description: 'The all-time classic\.'\s+image: apple_juice\.jpg)(\s+reviews:)/
  
  if (appleJuicePattern.test(configContent)) {
    // Calculate dates for 3-day promotion starting from current date
    const startDate = new Date()
    const endDate = new Date()
    endDate.setDate(startDate.getDate() + 3)
    
    const promotionConfig = `$1 promotion: { discount: 50, startDate: '${startDate.toISOString()}', endDate: '${endDate.toISOString()}', active: true }$2`
    
    configContent = configContent.replace(appleJuicePattern, promotionConfig)
    
    // Write the updated configuration back to file
    fs.writeFileSync(configPath, configContent, 'utf8')
    
    console.log('✅ Successfully updated Apple Juice product with promotional pricing')
    console.log(`📅 Promotion Period: ${startDate.toISOString()} to ${endDate.toISOString()}`)
    console.log('💰 Discount: 50%')
    console.log('⏰ Duration: 3 days')
  } else {
    console.log('❌ Could not find Apple Juice product configuration to update')
    console.log('ℹ️  The configuration may have already been updated or the format has changed')
  }
} catch (error) {
  console.error('❌ Error updating configuration:', error.message)
  process.exit(1)
}