# Application Architecture

## Overview

OWASP Juice Shop Compliance is a deliberately insecure web application built with Node.js/TypeScript and Angular. The application demonstrates common security vulnerabilities for educational purposes.

## Technology Stack

- **Backend:** Node.js with Express.js framework
- **Language:** TypeScript
- **Databases:** 
  - SQLite with Sequelize ORM (primary data storage)
  - MongoDB with MarsDB (reviews and orders)
- **Frontend:** Angular
- **Testing:** Mocha, Jest, Frisby, Cypress
- **CI/CD:** GitLab CI with Auto DevOps

---

## Database Models

### Sequelize Models (SQLite)

The following models are defined using Sequelize ORM:

1. **User** - User accounts and authentication
2. **Product** - Product catalog items
3. **Feedback** - Customer feedback submissions
4. **BasketItem** - Items in shopping baskets
5. **Challenge** - Security challenges for gamification
6. **Complaint** - Customer complaints
7. **Recycle** - Recycling requests
8. **SecurityQuestion** - Security questions for password recovery
9. **SecurityAnswer** - User answers to security questions
10. **Address** - Delivery addresses
11. **PrivacyRequest** - GDPR privacy requests
12. **Card** - Payment card information
13. **Quantity** - Product quantity tracking
14. **Wallet** - User wallet balances
15. **Basket** - Shopping basket containers
16. **Captcha** - CAPTCHA challenges
17. **Delivery** - Delivery methods
18. **ImageCaptcha** - Image-based CAPTCHA
19. **Memory** - Memory card game data

### MongoDB Collections (MarsDB)

1. **reviewsCollection** - Product reviews
2. **ordersCollection** - Order history and details

---

## Model Relationships

```mermaid
erDiagram
    User ||--o{ Basket : has
    User ||--o{ Address : has
    User ||--o{ Card : has
    User ||--o{ Wallet : has
    User ||--o{ SecurityAnswer : has
    Basket ||--o{ BasketItem : contains
    BasketItem }o--|| Product : references
    Product ||--o{ Quantity : has
    User ||--o{ Feedback : submits
    User ||--o{ Complaint : files
    User ||--o{ PrivacyRequest : creates
    User ||--o{ Recycle : requests
```

---

## API Layers

### Finale REST Endpoints

Finale automatically generates RESTful endpoints for Sequelize models:

- **Products API** - `/api/Products`
- **Users API** - `/api/Users`
- **Challenges API** - `/api/Challenges`
- **Feedback API** - `/api/Feedbacks`
- **BasketItems API** - `/api/BasketItems`
- **Quantitys API** - `/api/Quantitys`
- **SecurityQuestions API** - `/api/SecurityQuestions`
- **SecurityAnswers API** - `/api/SecurityAnswers`
- **ImageCaptchas API** - `/api/ImageCaptchas`
- **Captchas API** - `/api/Captchas`

### Custom REST Endpoints

Custom business logic endpoints:

- **Authentication** - `/rest/user/login`, `/rest/user/register`
- **Basket Management** - `/rest/basket/:id`, `/rest/basket/:id/checkout`
- **Wallet Operations** - `/rest/wallet/balance`
- **Order Processing** - `/rest/track-order/:id`
- **File Upload** - `/file-upload`, `/profile/image/file`
- **Payment** - `/rest/deluxe-membership`
- **Address Management** - `/rest/address`
- **Delivery Methods** - `/rest/delivery`
- **Security** - `/rest/captcha`, `/rest/image-captcha`
- **Web3** - `/rest/web3/nftMint`, `/rest/web3/nftUnlocked`

---

## Middleware Stack

### Security Middleware

1. **isAuthorized()** - Validates JWT tokens for protected endpoints
2. **appendUserId()** - Extracts and appends user ID from JWT to request
3. **denyAll()** - Blocks access to sensitive endpoints
4. **verifyCaptcha()** - Validates CAPTCHA submissions
5. **verify.accessControlChallenges()** - Tracks security challenge completion

### Request Processing Middleware

1. **cors()** - Cross-Origin Resource Sharing configuration
2. **express.json()** - JSON body parser
3. **express.urlencoded()** - URL-encoded body parser
4. **cookieParser()** - Cookie parsing
5. **helmet()** - Security headers
6. **compression()** - Response compression

### Error Handling Middleware

1. **errorhandler()** - Development error handler with stack traces
2. **Custom 404 handler** - Handles undefined routes

---

## External Dependencies

### Core Framework
- **express** (^4.19.2) - Web application framework
- **express-rate-limit** (^7.2.0) - Rate limiting middleware

### Database
- **sequelize** (^6.37.1) - SQL ORM
- **sqlite3** (^5.1.7) - SQLite database driver
- **marsdb** (^0.6.11) - MongoDB-like database for browser/Node.js

### Security
- **jsonwebtoken** (^9.0.2) - JWT authentication
- **helmet** (^7.1.0) - Security headers
- **express-jwt** (^8.4.1) - JWT middleware

### File Processing
- **pdfkit** (^0.15.0) - PDF generation
- **multer** (^1.4.5-lts.1) - File upload handling

### Real-time Communication
- **socket.io** (^4.7.4) - WebSocket communication

### Utilities
- **dotenv** (^16.4.5) - Environment variable management
- **sanitize-html** (^2.12.1) - HTML sanitization
- **validator** (^13.11.0) - String validation

### Testing
- **mocha** (^10.3.0) - Test framework
- **chai** (^5.1.0) - Assertion library
- **frisby** (^2.1.3) - REST API testing
- **cypress** (^13.6.6) - E2E testing

---

## Directory Structure

```
├── data/           # Database initialization and seed data
├── frontend/       # Angular frontend application
├── lib/            # Utility libraries (security, insecurity, etc.)
├── models/         # Sequelize model definitions
├── routes/         # Express route handlers
├── test/           # Test suites
│   ├── api/        # API integration tests
│   ├── server/     # Server unit tests
│   └── e2e/        # End-to-end tests
├── ftp/            # File upload directory
├── logs/           # Application logs
└── server.ts       # Main application entry point
```

---

## Security Considerations

**Note:** This application is intentionally insecure for educational purposes. It contains numerous security vulnerabilities including:

- SQL Injection
- Cross-Site Scripting (XSS)
- Broken Authentication
- Sensitive Data Exposure
- Broken Access Control
- Security Misconfiguration
- Insecure Deserialization

**Do not deploy this application in a production environment.**
