# Apple Juice Promotional Feature Implementation

## Overview

This document describes the implementation of a 50% discount promotion on Apple Juice (1000ml) for 3 days, featuring prominent main page visibility with promotional banner and countdown timer.

## Features Implemented

### 1. Promotional Banner Component (`frontend/src/app/promotional-banner/`)
- **Location**: Top of main page (search results)
- **Features**:
  - Eye-catching banner with 50% OFF badge
  - Real-time countdown timer showing remaining time
  - Product image and pricing information
  - Call-to-action button for adding to cart
  - Responsive design for mobile devices
  - Closeable banner with 1-hour cooldown

### 2. Promotional Section Component (`frontend/src/app/promotional-section/`)
- **Location**: Below promotional banner on main page
- **Features**:
  - Dedicated Apple Juice promotion section
  - Product showcase with image and features
  - Price comparison (original vs. discounted)
  - Social proof elements (ratings, recent purchases)
  - Multiple call-to-action buttons
  - Urgency messaging and countdown timer

### 3. Enhanced Product Listing
- **Location**: Product grid on main page
- **Features**:
  - Promotional badge on Apple Juice product card
  - Strikethrough original price with highlighted discount price
  - Special styling for promotional items
  - Enhanced hover effects

### 4. Backend Discount Logic (`routes/appleJuicePromotion.ts`)
- **Features**:
  - Time-based discount validation
  - Automatic pricing calculation (50% off)
  - Promotional status API endpoints
  - Automatic cleanup after expiration
  - Middleware for applying promotional pricing

### 5. Countdown Timer Service (`frontend/src/app/Services/countdown-timer.service.ts`)
- **Features**:
  - Real-time countdown functionality
  - Multiple timer management
  - Automatic cleanup on expiration
  - Observable-based updates
  - Proper time calculations

## Technical Implementation

### Frontend Components

#### Promotional Banner
```typescript
// Component: PromotionalBannerComponent
// Selector: app-promotional-banner
// Features: Countdown timer, responsive design, closeable
```

#### Promotional Section
```typescript
// Component: PromotionalSectionComponent
// Selector: app-promotional-section
// Features: Product showcase, pricing, social proof
```

### Backend Services

#### Discount Logic
```typescript
// File: routes/appleJuicePromotion.ts
// Functions:
// - isPromotionActive(): boolean
// - getPromotionalPrice(originalPrice: number): number
// - applyPromotionalPricing(product: any): any
```

#### API Endpoints
- `GET /api/promotion/status` - Get current promotion status
- `POST /api/promotion/validate` - Validate promotional discount
- `POST /api/promotion/extend` - Extend promotion (admin only)

### Styling

#### Global Promotional Styles (`frontend/src/promotional-styles.scss`)
- CSS custom properties for consistent theming
- Animations (glow, bounce, shake)
- Utility classes for promotional elements
- Mobile responsiveness
- High contrast and reduced motion support

#### Component-Specific Styles
- Promotional banner styling with gradient backgrounds
- Product card enhancements for promotional items
- Countdown timer styling
- Responsive breakpoints

## Configuration

### Promotional Configuration (`data/promotions.yml`)
```yaml
promotions:
  appleJuicePromotion:
    productId: 1
    productName: 'Apple Juice (1000ml)'
    discountPercentage: 50
    isActive: true
    # ... additional configuration
```

### Product API Integration
- Modified `routes/search.ts` to apply promotional pricing
- Real-time price calculation based on promotion status
- Automatic discount application for Apple Juice

## Testing

### Unit Tests
- **Backend**: `test/server/appleJuicePromotionSpec.ts`
  - Discount calculation tests
  - Time validation tests
  - Edge case handling
- **Frontend**: Component-specific test files
  - Promotional banner functionality
  - Countdown timer accuracy
  - User interaction testing

### Test Coverage
- Discount application logic
- Time-based validation
- Component rendering
- User interactions
- Responsive behavior
- Error handling

## Usage Instructions

### For Developers

1. **Adding New Promotions**:
   - Create new promotion configuration in `data/promotions.yml`
   - Implement promotion logic in `routes/` directory
   - Add promotional components if needed
   - Update tests

2. **Modifying Existing Promotion**:
   - Update `APPLE_JUICE_PROMOTION` configuration in `routes/appleJuicePromotion.ts`
   - Modify component templates and styles as needed
   - Update tests accordingly

3. **Extending Promotion Duration**:
   ```typescript
   // In appleJuicePromotion.ts
   APPLE_JUICE_PROMOTION.endDate = new Date(Date.now() + additionalDays * 24 * 60 * 60 * 1000)
   ```

### For Users

1. **Viewing Promotion**:
   - Visit main page (`/search`)
   - Promotional banner appears at top
   - Promotional section shows detailed offer
   - Apple Juice product shows discount badge

2. **Adding to Cart**:
   - Click "Add to Cart" button in banner or section
   - Or click "Add to Basket" on Apple Juice product card
   - Discount automatically applied

3. **Closing Banner**:
   - Click X button on promotional banner
   - Banner hidden for 1 hour
   - Can be re-enabled by clearing localStorage

## File Structure

```
frontend/src/app/
├── promotional-banner/
│   ├── promotional-banner.component.html
│   ├── promotional-banner.component.scss
│   ├── promotional-banner.component.ts
│   └── promotional-banner.component.spec.ts
├── promotional-section/
│   ├── promotional-section.component.html
│   ├── promotional-section.component.scss
│   ├── promotional-section.component.ts
│   └── promotional-section.component.spec.ts
└── Services/
    ├── countdown-timer.service.ts
    └── countdown-timer.service.spec.ts

routes/
└── appleJuicePromotion.ts

test/server/
└── appleJuicePromotionSpec.ts

data/
└── promotions.yml

frontend/src/
└── promotional-styles.scss
```

## Performance Considerations

1. **Timer Optimization**:
   - Single timer service manages multiple countdowns
   - Automatic cleanup prevents memory leaks
   - Efficient update intervals (1 second)

2. **Component Lazy Loading**:
   - Promotional components only render when active
   - Conditional rendering based on promotion status

3. **CSS Optimization**:
   - CSS custom properties for consistent theming
   - Minimal animation impact with `prefers-reduced-motion`
   - Responsive design with efficient breakpoints

## Browser Compatibility

- Modern browsers supporting ES6+
- CSS Grid and Flexbox support required
- CSS custom properties support required
- Responsive design works on all screen sizes

## Accessibility Features

- High contrast mode support
- Reduced motion preferences respected
- Proper ARIA labels on interactive elements
- Keyboard navigation support
- Screen reader friendly content

## Security Considerations

- Server-side discount validation
- Time-based promotion expiration
- Input sanitization for promotional data
- Rate limiting on promotional API endpoints

## Monitoring and Analytics

- Console logging for promotion status
- Error tracking for failed operations
- User interaction tracking (banner close, cart additions)
- Performance monitoring for countdown timers

## Future Enhancements

1. **Multi-Product Promotions**:
   - Support for multiple products in single promotion
   - Bulk discount calculations
   - Category-based promotions

2. **Advanced Targeting**:
   - User-specific promotions
   - Geographic targeting
   - Purchase history-based offers

3. **A/B Testing**:
   - Multiple promotional designs
   - Conversion rate optimization
   - User experience testing

4. **Integration Enhancements**:
   - Email notification system
   - Push notification support
   - Social media sharing

## Troubleshooting

### Common Issues

1. **Promotion Not Showing**:
   - Check promotion active status
   - Verify time range configuration
   - Clear browser cache and localStorage

2. **Countdown Timer Issues**:
   - Verify system time accuracy
   - Check for JavaScript errors in console
   - Ensure timer service is properly initialized

3. **Discount Not Applied**:
   - Verify backend promotion logic
   - Check API endpoint responses
   - Ensure product ID matches configuration

### Debug Commands

```bash
# Check promotion status
curl http://localhost:3000/api/promotion/status

# Validate promotional discount
curl -X POST http://localhost:3000/api/promotion/validate \
  -H "Content-Type: application/json" \
  -d '{"productId": 1, "quantity": 1}'
```

## Conclusion

The Apple Juice promotional feature provides a comprehensive solution for time-limited product promotions with:
- Engaging user interface elements
- Real-time countdown functionality
- Responsive design for all devices
- Robust backend discount logic
- Comprehensive testing coverage
- Accessibility and performance optimization

The implementation follows Angular and Node.js best practices while maintaining the existing OWASP Juice Shop architecture and design patterns.