# GitLab Duo Demo Scenarios Guide

## Overview

This guide provides comprehensive scenarios for demonstrating GitLab Duo's Software Development Flow capabilities. Each scenario showcases different aspects of AI-assisted development, from code exploration to security remediation.

## Quick Demo (15 minutes)

Perfect for brief demonstrations focusing on core capabilities.

### Scenario 1.2: Trace Order Processing Flow

**Objective:** Understand how orders are processed from basket to PDF generation.

**Starting Point:** `routes/order.ts`

**Key Code Sections:**

1. **Basket Retrieval (lines 30-40):**
   - Finds basket by ID with associated products
   - Includes soft-deleted products (paranoid: false)
   - Validates basket exists before processing

2. **Price Calculation (lines 70-85):**
   - Determines item price (deluxe vs regular): `itemPrice = security.isDeluxe(req) ? deluxePrice : price`
   - Calculates item total: `itemTotal = itemPrice * BasketItem.quantity`
   - Computes bonus points: `itemBonus = Math.round(itemPrice / 10) * BasketItem.quantity`
   - Accumulates totals: `totalPrice += itemTotal`, `totalPoints += itemBonus`

3. **Discount Application (lines 100-115):**
   - Checks for coupon discount: `calculateApplicableDiscount(basket, req)`
   - Applies percentage discount: `discountAmount = (totalPrice * (discount / 100)).toFixed(2)`
   - Reduces total: `totalPrice -= parseFloat(discountAmount)`

4. **Delivery Charge (lines 120-125):**
   - Retrieves delivery method from database
   - Adds delivery amount: `totalPrice += deliveryAmount`
   - Uses deluxe pricing if applicable

5. **PDF Generation (lines 40-60):**
   - Creates PDF document with order details
   - Saves to `ftp/` directory: `order_${orderId}.pdf`
   - Includes customer email, order items, totals, bonus points

6. **Wallet Update (lines 140-150):**
   - Deducts payment if using wallet
   - Adds bonus points to wallet: `WalletModel.increment({ balance: totalPoints })`

7. **MongoDB Order Storage (lines 155-165):**
   - Stores order in ordersCollection
   - Includes products array, totals, delivery info

**Demo Flow:**
1. Ask GitLab Duo to explain the order processing flow
2. Request details on price calculation logic
3. Explore discount application mechanism
4. Understand bonus points calculation
5. Trace PDF generation process

### Scenario 3.1: Fix Basket Access Control Bug

**Objective:** Identify and fix authorization vulnerability in basket access.

**File:** `routes/basket.ts` (line 23)

**Vulnerability:**
```typescript
user.bid != id  // Weak comparison allows type coercion
```

**Issue:** The `!=` operator allows type coercion, so a user with `bid=1` can access basket with `id="1"` (string). This enables users to view other users' baskets.

**Fix:**
```typescript
user.bid !== id  // Strict comparison prevents type coercion
```

**Demo Flow:**
1. Ask GitLab Duo to review basket access control
2. Identify the weak comparison operator
3. Request explanation of the security impact
4. Generate a fix using strict equality
5. Verify the fix prevents unauthorized access

### Scenario 5.1: Generate Unit Tests for Order Calculation

**Objective:** Create comprehensive unit tests for order calculation logic.

**Reference File:** `test/server/orderCalculationSpec.ts`

**Test Coverage:**
- Item total calculation (price × quantity)
- Discount percentage application
- Delivery charge addition
- Bonus points calculation (price/10 × quantity)
- Edge cases (negative prices, zero quantity)

**Demo Flow:**
1. Ask GitLab Duo to generate unit tests for order calculation
2. Request tests for edge cases
3. Verify test coverage includes all calculation steps
4. Run tests to ensure they pass

### Scenario 6.1: Generate API Documentation

**Objective:** Create comprehensive API documentation for wallet endpoints.

**Reference File:** `docs/API_DOCUMENTATION.md`

**Endpoints to Document:**
- `GET /rest/wallet/balance` - Retrieve wallet balance
- `PUT /rest/wallet/balance` - Add balance from credit card

**Demo Flow:**
1. Ask GitLab Duo to document wallet API endpoints
2. Request curl examples with authentication
3. Include request/response schemas
4. Document error codes and responses

## Standard Demo (30 minutes)

Covers broader range of capabilities with more depth.

### Code Exploration Scenarios

#### Authentication Flow

**Files:**
- `lib/insecurity.ts` (lines 50-100) - JWT token generation and validation
- `routes/login.ts` (lines 20-50) - Login endpoint with SQL injection vulnerability

**Key Concepts:**
- JWT token creation: `security.authorize(user)`
- Token validation: `security.authenticatedUsers.from(req)`
- Password hashing: `security.hash(password)` using MD5
- Session management with in-memory token store

**Demo Questions:**
- "How does authentication work in this application?"
- "Explain the JWT token generation process"
- "What security issues exist in the login flow?"

#### Order Processing

**File:** `routes/order.ts`

**Key Concepts:**
- Basket to order conversion
- Price calculation with discounts
- PDF invoice generation
- Inventory management (quantity updates)
- Wallet integration for payments and bonuses

**Demo Questions:**
- "Walk me through the complete checkout process"
- "How are discounts applied to orders?"
- "Explain the bonus points system"

### Security Vulnerability Scenarios

#### SQL Injection in Login

**File:** `routes/login.ts` (line 38)

**Vulnerability:**
```typescript
models.sequelize.query(`SELECT * FROM Users WHERE email = '${req.body.email || ''}' AND password = '${security.hash(req.body.password || '')}' AND deletedAt IS NULL`)
```

**Fix:**
```typescript
UserModel.findOne({ where: { email: req.body.email || '', password: security.hash(req.body.password || ''), deletedAt: null } })
```

**Demo Flow:**
1. Identify SQL injection vulnerability
2. Explain the attack vector
3. Generate parameterized query fix
4. Verify fix prevents injection

#### Basket Access Control

**File:** `routes/basket.ts` (line 23)

**Vulnerability:** Weak comparison operator allows type coercion

**Demo Flow:**
1. Review authorization logic
2. Identify weak comparison
3. Explain security impact
4. Implement strict comparison fix

## Comprehensive Demo (60 minutes)

Full demonstration covering all 8 capability categories.

### Category 1: Code Understanding & Exploration

**Scenarios:**
- Trace authentication flow through multiple files
- Understand database model relationships
- Explore API endpoint structure
- Map frontend-backend integration

**Key Files:**
- `models/index.ts` - Database initialization
- `models/relations.ts` - Model relationships
- `server.ts` - API endpoint registration
- `lib/insecurity.ts` - Security utilities

### Category 2: Feature Development

**Scenario:** Product Rating System

**Implementation:**
1. Create Rating model (`models/rating.ts`)
2. Add model initialization (`models/index.ts`)
3. Create rating routes (`routes/rating.ts`)
4. Register API endpoints (`server.ts`)
5. Update Product model with averageRating field

**Files Created:**
- `models/rating.ts` - Rating model with validation
- `routes/rating.ts` - Rating endpoints (add, get)

**Demo Flow:**
1. Ask GitLab Duo to design a rating system
2. Generate model following existing patterns
3. Create API endpoints with authorization
4. Add validation (rating 1-5, purchase verification)
5. Test the implementation

### Category 3: Bug Fixing

**Scenarios:**
- Fix SQL injection in login
- Fix basket access control
- Fix XSS vulnerabilities
- Fix insecure deserialization

**Demo Flow:**
1. Identify bug using GitLab Duo
2. Understand the root cause
3. Generate fix following best practices
4. Verify fix resolves the issue

### Category 4: Security Remediation

**Reference:** `docs/VULNERABILITY_REFERENCE.md`

**Vulnerabilities:**
1. SQL Injection (`routes/login.ts` line 38)
2. Basket Access Control (`routes/basket.ts` line 23)
3. Hardcoded RSA Key (`lib/insecurity.ts` line 23)
4. Unsafe Deserialization (`routes/vulnCodeSnippet.ts` line 94)

**Demo Flow:**
1. Scan for security vulnerabilities
2. Prioritize by severity
3. Generate fixes for each vulnerability
4. Verify fixes don't break functionality

### Category 5: Testing

**Test Types:**
- Unit tests (`test/server/orderCalculationSpec.ts`)
- Integration tests (`test/api/checkoutSpec.ts`)
- API tests with authentication

**Demo Flow:**
1. Generate unit tests for business logic
2. Create integration tests for API endpoints
3. Add edge case coverage
4. Run tests and verify coverage

### Category 6: Documentation

**Documentation Types:**
- API documentation (`docs/API_DOCUMENTATION.md`)
- Architecture guide (`docs/ARCHITECTURE.md`)
- Developer onboarding (`docs/DEVELOPER_ONBOARDING.md`)
- CI/CD security scanning (`docs/CI_CD_SECURITY_SCANNING.md`)

**Demo Flow:**
1. Generate API documentation from code
2. Create architecture diagrams
3. Write developer onboarding guide
4. Document security scanning pipeline

### Category 7: Code Review & Refactoring

**Scenario:** Centralized Error Handling

**Implementation:**
- `lib/errorHandler.ts` - Error handling utilities
- `docs/ERROR_HANDLING_GUIDE.md` - Best practices guide

**Demo Flow:**
1. Identify error handling inconsistencies
2. Design centralized error handler
3. Create asyncHandler wrapper
4. Migrate existing routes
5. Document best practices

### Category 8: DevOps & CI/CD

**File:** `.gitlab-ci.yml`

**Security Scanning:**
- SAST (Static Application Security Testing)
- Dependency Scanning
- Secret Detection
- Container Scanning
- DAST (Dynamic Application Security Testing)

**Demo Flow:**
1. Explain CI/CD pipeline structure
2. Review security scanning configuration
3. Interpret security scan results
4. Configure custom scanning rules

## Tips for Effective Demos

### 1. Start with Exploration

Use `grep` and `list_dir` to explore the codebase:
```
"Show me all route files"
"Find authentication-related code"
"List all database models"
```

### 2. Be Specific with File Paths

Reference exact files and line numbers:
```
"Review routes/login.ts line 38"
"Explain the logic in routes/order.ts lines 70-85"
```

### 3. Show Iteration

Demonstrate refining prompts:
```
First: "Create a rating system"
Then: "Add validation to ensure users can only rate purchased products"
Finally: "Add authorization middleware to the rating endpoints"
```

### 4. Highlight Context Awareness

Show how GitLab Duo uses context:
```
"Follow the pattern from routes/wallet.ts to create routes/rating.ts"
"Use the same model structure as models/product.ts"
```

### 5. Demonstrate End-to-End Workflows

Complete full features:
1. Design → Implementation → Testing → Documentation
2. Bug Discovery → Root Cause → Fix → Verification
3. Security Scan → Vulnerability Analysis → Remediation → Re-scan

### 6. Use Real-World Scenarios

Frame demos around practical use cases:
- "A customer reported they can see other users' baskets"
- "We need to add a product rating feature for the next release"
- "Security scan found SQL injection vulnerabilities"

### 7. Show Time Savings

Highlight efficiency gains:
- "This would take hours manually, but GitLab Duo generated it in seconds"
- "Automatically follows existing code patterns"
- "Comprehensive test coverage without manual writing"

## Customizing Demos

### For Different Audiences

**Developers:**
- Focus on code generation and refactoring
- Emphasize pattern following and best practices
- Show testing and debugging capabilities

**Security Teams:**
- Highlight vulnerability detection
- Demonstrate security remediation
- Show security scanning integration

**DevOps Engineers:**
- Focus on CI/CD pipeline
- Show infrastructure as code
- Demonstrate deployment automation

**Managers:**
- Emphasize time savings
- Show productivity improvements
- Highlight quality and consistency

### Adjusting Demo Length

**5-minute lightning demo:**
- Single scenario (e.g., fix SQL injection)
- Show problem → solution → verification

**15-minute quick demo:**
- 2-3 scenarios from different categories
- Code exploration + bug fix + documentation

**30-minute standard demo:**
- Full feature development (rating system)
- Security remediation
- Testing and documentation

**60-minute comprehensive demo:**
- All 8 categories
- Multiple scenarios per category
- Deep dive into capabilities

## Troubleshooting Demo Issues

### GitLab Duo Not Responding

- Check network connectivity
- Verify GitLab Duo is enabled for the project
- Ensure you have proper permissions

### Generated Code Doesn't Work

- Verify file paths are correct
- Check for missing imports
- Ensure database models are initialized
- Review error messages for clues

### Tests Failing

- Check test database is initialized
- Verify authentication tokens are valid
- Ensure test data is properly set up
- Review test expectations match implementation

## Additional Resources

- GitLab Duo Documentation: https://docs.gitlab.com/ee/user/gitlab_duo/
- OWASP Juice Shop: https://owasp.org/www-project-juice-shop/
- Project README: `README.md`
- Architecture Documentation: `docs/ARCHITECTURE.md`
