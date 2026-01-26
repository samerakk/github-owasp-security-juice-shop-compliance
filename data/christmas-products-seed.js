/**
 * Christmas Season Products Seed Data
 * Targeting 20-30 age demographic with trendy, tech-savvy, and lifestyle products
 */

const christmasProducts = [
  {
    name: 'Christmas Craft Beer Advent Calendar',
    description: 'Discover 24 unique craft beers from around the world! Perfect for beer enthusiasts who love trying new flavors. Each day brings a new surprise with tasting notes and brewery stories. (Christmas Special 2024! Limited Edition!)',
    price: 89.99,
    deluxePrice: 79.99,
    image: 'christmas-beer-advent.jpg',
    isChristmasSpecial: true,
    christmasDiscount: 15.00,
    christmasCategory: 'beverages',
    targetAgeGroup: '20-30',
    bundleEligible: true,
    christmasStartDate: '2024-12-01',
    christmasEndDate: '2024-12-25'
  },
  {
    name: 'Smart Home Christmas Light Controller',
    description: 'Transform your space with app-controlled LED Christmas lights! Sync with music, create custom patterns, and schedule displays. Compatible with Alexa and Google Home. Make your holidays Instagram-worthy! (Holiday Tech Special!)',
    price: 149.99,
    deluxePrice: 134.99,
    image: 'smart-christmas-lights.jpg',
    isChristmasSpecial: true,
    christmasDiscount: 20.00,
    christmasCategory: 'tech',
    targetAgeGroup: '20-30',
    bundleEligible: true,
    christmasStartDate: '2024-12-01',
    christmasEndDate: '2024-12-31'
  },
  {
    name: 'Artisanal Hot Chocolate Bomb Kit',
    description: 'Create viral TikTok-worthy hot chocolate moments! 12 handcrafted chocolate bombs with marshmallows, sprinkles, and flavor surprises. Perfect for cozy nights and social media content. (Trending Holiday Treat!)',
    price: 34.99,
    deluxePrice: 29.99,
    image: 'hot-chocolate-bombs.jpg',
    isChristmasSpecial: true,
    christmasDiscount: 10.00,
    christmasCategory: 'food',
    targetAgeGroup: '20-30',
    bundleEligible: true,
    christmasStartDate: '2024-12-01',
    christmasEndDate: '2024-12-24'
  },
  {
    name: 'Minimalist Christmas Succulent Garden',
    description: 'Low-maintenance holiday decor for modern living! Five festive succulents in geometric planters with fairy lights. Perfect for small apartments and busy lifestyles. Sustainable and Instagram-ready! (Eco-Friendly Holiday Special!)',
    price: 59.99,
    deluxePrice: 49.99,
    image: 'christmas-succulent-garden.jpg',
    isChristmasSpecial: true,
    christmasDiscount: 12.00,
    christmasCategory: 'decor',
    targetAgeGroup: '20-30',
    bundleEligible: true,
    christmasStartDate: '2024-12-01',
    christmasEndDate: '2024-12-31'
  },
  {
    name: 'Wireless Charging Christmas Tree',
    description: 'Charge your devices in style! This modern Christmas tree doubles as a wireless charging station for multiple devices. LED lights change colors based on charging status. Perfect for tech lovers! (Innovation Meets Tradition!)',
    price: 199.99,
    deluxePrice: 179.99,
    image: 'wireless-charging-tree.jpg',
    isChristmasSpecial: true,
    christmasDiscount: 25.00,
    christmasCategory: 'tech',
    targetAgeGroup: '20-30',
    bundleEligible: false,
    christmasStartDate: '2024-12-01',
    christmasEndDate: '2024-12-25'
  },
  {
    name: 'Gourmet Ramen Christmas Bundle',
    description: 'Comfort food meets holiday spirit! 8 premium instant ramen flavors from Japan and Korea, plus festive toppings and chopsticks. Perfect for late-night study sessions or Netflix binges. (Foodie Holiday Special!)',
    price: 45.99,
    deluxePrice: 39.99,
    image: 'christmas-ramen-bundle.jpg',
    isChristmasSpecial: true,
    christmasDiscount: 15.00,
    christmasCategory: 'food',
    targetAgeGroup: '20-30',
    bundleEligible: true,
    christmasStartDate: '2024-12-01',
    christmasEndDate: '2024-12-31'
  },
  {
    name: 'Bluetooth Karaoke Christmas Ornament',
    description: 'Turn any gathering into a party! This ornament is actually a portable Bluetooth speaker with karaoke features. Comes with holiday playlist and voice effects. Perfect for holiday parties! (Party Essential!)',
    price: 79.99,
    deluxePrice: 69.99,
    image: 'karaoke-ornament.jpg',
    isChristmasSpecial: true,
    christmasDiscount: 18.00,
    christmasCategory: 'tech',
    targetAgeGroup: '20-30',
    bundleEligible: true,
    christmasStartDate: '2024-12-01',
    christmasEndDate: '2024-12-31'
  },
  {
    name: 'DIY Cocktail Christmas Wreath Kit',
    description: 'Craft meets cocktails! Create a stunning wreath using mini bottles, garnishes, and festive decorations. Includes recipe cards for holiday cocktails. Perfect for housewarming gifts! (Creative Holiday Project!)',
    price: 69.99,
    deluxePrice: 59.99,
    image: 'cocktail-wreath-kit.jpg',
    isChristmasSpecial: true,
    christmasDiscount: 20.00,
    christmasCategory: 'diy',
    targetAgeGroup: '20-30',
    bundleEligible: true,
    christmasStartDate: '2024-12-01',
    christmasEndDate: '2024-12-24'
  },
  {
    name: 'Vintage Gaming Christmas Stocking',
    description: 'Nostalgia meets modern gaming! Stocking filled with retro gaming accessories, collectible pins, and a portable game console with 200+ classic games. Perfect for gaming enthusiasts! (Gamer Holiday Special!)',
    price: 129.99,
    deluxePrice: 114.99,
    image: 'gaming-christmas-stocking.jpg',
    isChristmasSpecial: true,
    christmasDiscount: 22.00,
    christmasCategory: 'gaming',
    targetAgeGroup: '20-30',
    bundleEligible: true,
    christmasStartDate: '2024-12-01',
    christmasEndDate: '2024-12-25'
  },
  {
    name: 'Sustainable Christmas Gift Wrap Set',
    description: 'Eco-friendly holiday wrapping! Reusable fabric wraps, biodegradable ribbons, and plantable gift tags that grow into herbs. Make your gifts as thoughtful as your environmental impact! (Zero Waste Holiday!)',
    price: 39.99,
    deluxePrice: 34.99,
    image: 'sustainable-gift-wrap.jpg',
    isChristmasSpecial: true,
    christmasDiscount: 10.00,
    christmasCategory: 'eco',
    targetAgeGroup: '20-30',
    bundleEligible: true,
    christmasStartDate: '2024-12-01',
    christmasEndDate: '2024-12-31'
  },
  {
    name: 'Coffee Subscription Christmas Box',
    description: 'Fuel your holidays with premium coffee! 6 different single-origin beans from around the world, brewing guides, and a custom mug. Perfect for coffee connoisseurs and busy professionals! (Caffeine Holiday Special!)',
    price: 89.99,
    deluxePrice: 79.99,
    image: 'coffee-christmas-box.jpg',
    isChristmasSpecial: true,
    christmasDiscount: 15.00,
    christmasCategory: 'beverages',
    targetAgeGroup: '20-30',
    bundleEligible: true,
    christmasStartDate: '2024-12-01',
    christmasEndDate: '2024-12-31'
  },
  {
    name: 'Fitness Tracker Christmas Bundle',
    description: 'Start the new year right! Stylish fitness tracker with holiday-themed bands, workout guides, and nutrition planning app. Track your holiday indulgences and plan your resolutions! (Health & Wellness Special!)',
    price: 179.99,
    deluxePrice: 159.99,
    image: 'fitness-tracker-bundle.jpg',
    isChristmasSpecial: true,
    christmasDiscount: 25.00,
    christmasCategory: 'fitness',
    targetAgeGroup: '20-30',
    bundleEligible: false,
    christmasStartDate: '2024-12-01',
    christmasEndDate: '2024-12-31'
  }
];

const christmasPromotions = [
  {
    name: 'Early Bird Christmas Special',
    description: '20% off all Christmas products for early shoppers!',
    discountType: 'percentage',
    discountValue: 20.00,
    minPurchaseAmount: 50.00,
    maxDiscountAmount: 100.00,
    startDate: '2024-12-01',
    endDate: '2024-12-15',
    isActive: true,
    targetAgeGroup: '20-30',
    usageLimit: 1000
  },
  {
    name: 'Last Minute Christmas Rush',
    description: '15% off + free express shipping for last-minute shoppers!',
    discountType: 'percentage',
    discountValue: 15.00,
    minPurchaseAmount: 75.00,
    maxDiscountAmount: 75.00,
    startDate: '2024-12-20',
    endDate: '2024-12-24',
    isActive: true,
    targetAgeGroup: '20-30',
    usageLimit: 500
  },
  {
    name: 'New Year Resolution Bundle',
    description: '30% off fitness and wellness products for your 2025 goals!',
    discountType: 'percentage',
    discountValue: 30.00,
    minPurchaseAmount: 100.00,
    maxDiscountAmount: 150.00,
    startDate: '2024-12-26',
    endDate: '2025-01-15',
    isActive: true,
    targetAgeGroup: '20-30',
    usageLimit: 300
  }
];

const christmasBundles = [
  {
    name: 'Tech Lover\'s Christmas Bundle',
    description: 'Smart lights + Wireless charging tree + Karaoke ornament - Perfect tech setup for the holidays!',
    bundleType: 'fixed_bundle',
    bundlePrice: 349.99,
    startDate: '2024-12-01',
    endDate: '2024-12-25',
    isActive: true
  },
  {
    name: 'Foodie Holiday Experience',
    description: 'Buy 2 food items, get 1 free! Mix and match hot chocolate bombs, ramen bundles, and coffee boxes.',
    bundleType: 'buy_x_get_y',
    requiredQuantity: 2,
    freeQuantity: 1,
    startDate: '2024-12-01',
    endDate: '2024-12-31',
    isActive: true
  },
  {
    name: 'Sustainable Christmas Package',
    description: '25% off when you buy eco-friendly products together!',
    bundleType: 'percentage_off',
    discountPercentage: 25.00,
    startDate: '2024-12-01',
    endDate: '2024-12-31',
    isActive: true
  }
];

module.exports = {
  christmasProducts,
  christmasPromotions,
  christmasBundles
};