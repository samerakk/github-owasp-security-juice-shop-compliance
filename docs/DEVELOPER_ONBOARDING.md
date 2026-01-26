# Developer Onboarding Guide

Welcome to the OWASP Juice Shop Compliance project! This guide will help you get started with development.

---

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** - Version 18, 20, or 21 (as specified in package.json)
- **npm** - Comes with Node.js
- **Git** - For version control

---

## Setup Instructions

### 1. Clone the Repository

```bash
git clone https://gitlab.com/gitlab-learn-labs/ai-sandbox/samer-akkoub-demo-group/owasp-security-juice-shop-compliance.git
cd owasp-security-juice-shop-compliance
```

### 2. Install Dependencies

```bash
npm install
```

This will install all required dependencies for both the backend and frontend.

### 3. Start the Application

```bash
npm start
```

The application will start on `http://localhost:3000`

### 4. Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

---

## Codebase Structure

Understanding the project structure is essential for effective development:

### `/routes/` - API Endpoints

Contains Express route handlers for all API endpoints. Each file typically exports middleware functions that handle specific routes.

**Example:** `routes/wallet.ts` handles wallet-related operations

### `/models/` - Database Schemas

Contains Sequelize model definitions for database tables. Models define the structure and relationships of data.

**Example:** `models/product.ts` defines the Product model

### `/lib/` - Utility Libraries

Contains reusable utility functions and helpers:
- `lib/insecurity.ts` - Security utilities (JWT, hashing, authentication)
- `lib/utils.ts` - General utility functions

### `/test/` - Test Suites

Contains all test files:
- `test/server/` - Unit tests for server-side logic
- `test/api/` - API integration tests
- `test/e2e/` - End-to-end tests

### `/frontend/` - Angular Application

Contains the Angular frontend application with components, services, and views.

### `/data/` - Database Initialization

Contains database seed data and initialization scripts.

---

## Development Workflow

### Running in Development Mode

For hot reload during development:

```bash
npm run serve:dev
```

This starts the server with automatic restart on file changes.

### Running Tests

Run all tests:
```bash
npm test
```

Run server unit tests only:
```bash
npm run test:server
```

Run API integration tests only:
```bash
npm run test:api
```

Run end-to-end tests:
```bash
npm run test:e2e
```

### Code Quality

Run linting to check code quality:
```bash
npm run lint
```

Fix auto-fixable linting issues:
```bash
npm run lint:fix
```

---

## Testing Guidelines

### Unit Tests (Mocha)

Located in `test/server/`, unit tests verify individual functions and modules.

**Pattern Example** (from `test/server/insecuritySpec.ts`):

```typescript
import { expect } from 'chai'
import * as insecurity from '../../lib/insecurity'

describe('insecurity', () => {
  it('should hash password correctly', () => {
    const hash = insecurity.hash('password123')
    expect(hash).to.be.a('string')
  })
})
```

### API Integration Tests (Frisby)

Located in `test/api/`, these tests verify API endpoints.

**Pattern Example** (from `test/api/walletApiSpec.ts`):

```typescript
import frisby = require('frisby')

describe('/rest/wallet/balance', () => {
  it('GET wallet balance with authentication', () => {
    return frisby.get('http://localhost:3000/rest/wallet/balance', {
      headers: {
        'Authorization': 'Bearer ' + authToken
      }
    })
    .expect('status', 200)
    .expect('json', 'status', 'success')
  })
})
```

### Test Execution

- Always run tests before committing code
- Ensure new features have corresponding tests
- Maintain test coverage for critical paths

---

## Contribution Process

### 1. Follow Existing Patterns

When adding new features, follow established patterns:

- **Routes:** Follow the pattern in `routes/wallet.ts`
- **Models:** Follow the pattern in `models/product.ts`
- **Tests:** Follow patterns in `test/api/walletApiSpec.ts` and `test/server/insecuritySpec.ts`

### 2. Use TypeScript

All new code should be written in TypeScript with proper type definitions.

### 3. Add Tests

Every new feature or bug fix should include:
- Unit tests for business logic
- API tests for endpoints
- Update existing tests if behavior changes

### 4. Run Linting

Before committing, always run:

```bash
npm run lint
```

Fix any issues reported by the linter.

### 5. Commit Guidelines

- Write clear, descriptive commit messages
- Reference issue numbers when applicable
- Keep commits focused and atomic

---

## Common Development Tasks

### Adding a New API Endpoint

1. Create route handler in `/routes/`
2. Import and register route in `server.ts`
3. Add tests in `test/api/`
4. Update API documentation

### Adding a New Database Model

1. Create model file in `/models/`
2. Import and initialize in `models/index.ts`
3. Add to expected models in `server.ts`
4. Update database relationships if needed

### Debugging

- Check logs in the console output
- Use `console.log()` for quick debugging
- Use Node.js debugger for complex issues
- Check `logs/` directory for application logs

---

## Useful Commands

| Command | Description |
|---------|-------------|
| `npm start` | Start the application |
| `npm run serve:dev` | Start with hot reload |
| `npm test` | Run all tests |
| `npm run lint` | Check code quality |
| `npm run build` | Build the application |
| `npm run clean` | Clean build artifacts |

---

## Getting Help

- Review existing code for patterns and examples
- Check the documentation in `/docs/`
- Consult the OWASP Juice Shop documentation
- Ask team members for guidance

---

## Important Notes

⚠️ **Security Warning:** This application is intentionally insecure for educational purposes. Do not use patterns from this codebase in production applications without proper security review.

🎯 **Learning Focus:** This project is designed to teach security concepts through hands-on experience with vulnerabilities.

---

Happy coding! 🚀
