# Error Handling Best Practices Guide

## Overview

This application uses a centralized error handling pattern to ensure consistent error responses across all API endpoints. The error handling utilities are located in `lib/errorHandler.ts` and provide standardized error formatting, async error handling, and automatic error classification.

## Centralized Error Handler Pattern

### Error Middleware

The `errorMiddleware` function in `lib/errorHandler.ts` is a centralized Express error handling middleware that:

1. **Catches all errors** passed to `next(error)` from route handlers
2. **Classifies errors** based on type and message content
3. **Determines appropriate HTTP status codes** (400, 401, 403, 404, 500, etc.)
4. **Formats error responses** in a consistent JSON structure
5. **Logs errors** for debugging and monitoring

**Configuration in `server.ts` (line 560):**
```typescript
app.use(errorHandler.errorMiddleware)
```

This middleware is placed after all route definitions but before the generic errorhandler, following Express middleware order best practices.

### Standard Error Response Format

All errors are returned in a consistent JSON format:

```json
{
  "status": "error",
  "message": "Error description",
  "error": "Detailed error message (only in development)"
}
```

**Benefits:**
- Predictable error structure for frontend applications
- Consistent error handling across all endpoints
- Security: detailed error messages only shown in development

## Using the Error Handler Utilities

### 1. AsyncHandler Wrapper

The `asyncHandler` wrapper eliminates the need for try-catch blocks in async route handlers.

**Old Pattern (without asyncHandler):**
```typescript
// routes/wallet.ts lines 10-15
module.exports.getWalletBalance = function getWalletBalance () {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const wallet = await WalletModel.findOne({ where: { UserId: req.body.UserId } })
      if (wallet != null) {
        res.status(200).json({ status: 'success', data: wallet.balance })
      } else {
        res.status(404).json({ status: 'error' })
      }
    } catch (error) {
      next(error)
    }
  }
}
```

**New Pattern (with asyncHandler):**
```typescript
import { asyncHandler } from '../lib/errorHandler'

module.exports.getWalletBalance = function getWalletBalance () {
  return asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const wallet = await WalletModel.findOne({ where: { UserId: req.body.UserId } })
    if (wallet != null) {
      res.status(200).json({ status: 'success', data: wallet.balance })
    } else {
      throw new Error('Wallet not found')
    }
  })
}
```

**Benefits:**
- Cleaner, more readable code
- Automatic error propagation to error middleware
- No need to manually call `next(error)`
- Errors are automatically caught and handled

### 2. StandardErrorResponse Function

Use `standardErrorResponse` for consistent error formatting in route handlers.

**Usage:**
```typescript
import { standardErrorResponse } from '../lib/errorHandler'

module.exports.addRating = function addRating () {
  return async (req: Request, res: Response, next: NextFunction) => {
    const rating = req.body.rating
    
    if (!rating || rating < 1 || rating > 5) {
      return standardErrorResponse(res, 400, 'Rating must be between 1 and 5')
    }
    
    // Process rating...
  }
}
```

**Parameters:**
- `res`: Express response object
- `statusCode`: HTTP status code (400, 401, 403, 404, 500, etc.)
- `message`: User-friendly error message
- `error`: (Optional) Error object for additional details in development

### 3. Error Classification

The error middleware automatically classifies errors based on type and message:

| Error Type | Status Code | Example |
|------------|-------------|---------|
| Validation errors | 400 | `ValidationError`, `SequelizeValidationError` |
| Authentication errors | 401 | Message contains "Unauthorized" or "authentication" |
| Authorization errors | 403 | Message contains "Forbidden" or "permission" |
| Not found errors | 404 | Message contains "not found" or "does not exist" |
| Conflict errors | 409 | `SequelizeUniqueConstraintError` |
| Server errors | 500 | All other errors |

**Example:**
```typescript
// Automatically returns 404
throw new Error('User not found')

// Automatically returns 401
throw new Error('Unauthorized access')

// Automatically returns 400
throw new ValidationError('Invalid input')
```

## Migration Guide

### Step 1: Import Error Handler Utilities

Add import at the top of your route file:
```typescript
import { asyncHandler, standardErrorResponse } from '../lib/errorHandler'
```

### Step 2: Wrap Async Route Handlers

Replace try-catch blocks with `asyncHandler`:

**Before:**
```typescript
module.exports.myRoute = function myRoute () {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Route logic
      const result = await someAsyncOperation()
      res.json({ status: 'success', data: result })
    } catch (error) {
      next(error)
    }
  }
}
```

**After:**
```typescript
module.exports.myRoute = function myRoute () {
  return asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    // Route logic
    const result = await someAsyncOperation()
    res.json({ status: 'success', data: result })
  })
}
```

### Step 3: Use Standard Error Responses

Replace manual error responses with `standardErrorResponse`:

**Before:**
```typescript
if (!isValid) {
  res.status(400).json({ status: 'error', message: 'Invalid input' })
  return
}
```

**After:**
```typescript
if (!isValid) {
  return standardErrorResponse(res, 400, 'Invalid input')
}
```

### Step 4: Throw Errors Instead of Manual Handling

Let the error middleware handle error responses:

**Before:**
```typescript
const user = await UserModel.findOne({ where: { id } })
if (!user) {
  res.status(404).json({ status: 'error', message: 'User not found' })
  return
}
```

**After:**
```typescript
const user = await UserModel.findOne({ where: { id } })
if (!user) {
  throw new Error('User not found')
}
```

## Code Examples

### Example 1: Simple GET Endpoint

```typescript
import { asyncHandler } from '../lib/errorHandler'

module.exports.getProduct = function getProduct () {
  return asyncHandler(async (req: Request, res: Response) => {
    const product = await ProductModel.findOne({ where: { id: req.params.id } })
    
    if (!product) {
      throw new Error('Product not found')
    }
    
    res.json({ status: 'success', data: product })
  })
}
```

### Example 2: POST Endpoint with Validation

```typescript
import { asyncHandler, standardErrorResponse } from '../lib/errorHandler'

module.exports.createOrder = function createOrder () {
  return asyncHandler(async (req: Request, res: Response) => {
    // Validate input
    if (!req.body.items || req.body.items.length === 0) {
      return standardErrorResponse(res, 400, 'Order must contain at least one item')
    }
    
    // Create order
    const order = await OrderModel.create({
      userId: req.body.UserId,
      items: req.body.items
    })
    
    res.status(201).json({ status: 'success', data: order })
  })
}
```

### Example 3: Authorization Check

```typescript
import { asyncHandler } from '../lib/errorHandler'

module.exports.deleteUser = function deleteUser () {
  return asyncHandler(async (req: Request, res: Response) => {
    const user = await UserModel.findOne({ where: { id: req.params.id } })
    
    if (!user) {
      throw new Error('User not found')
    }
    
    // Check authorization
    if (req.body.UserId !== user.id && req.body.role !== 'admin') {
      throw new Error('Forbidden: insufficient permissions')
    }
    
    await user.destroy()
    res.json({ status: 'success', message: 'User deleted' })
  })
}
```

## Best Practices

### DO:
✅ Use `asyncHandler` for all async route handlers  
✅ Throw descriptive errors with clear messages  
✅ Use `standardErrorResponse` for validation errors  
✅ Let the error middleware handle error classification  
✅ Include error context in error messages  
✅ Log errors for debugging and monitoring  

### DON'T:
❌ Use try-catch blocks in every route handler  
❌ Return inconsistent error response formats  
❌ Expose sensitive error details in production  
❌ Ignore errors or fail silently  
❌ Use generic error messages like "Error occurred"  
❌ Mix error handling patterns across the codebase  

## Testing Error Handling

### Unit Tests

Test that errors are properly thrown:
```typescript
it('throws error for invalid input', async () => {
  await expect(myFunction(invalidInput)).rejects.toThrow('Invalid input')
})
```

### Integration Tests

Test that error responses have correct format and status codes:
```typescript
it('returns 400 for invalid rating', () => {
  return frisby.post(`${REST_URL}/products/1/rating`, {
    headers: authHeader,
    body: { rating: 10 }
  })
    .expect('status', 400)
    .expect('json', {
      status: 'error',
      message: 'Rating must be between 1 and 5'
    })
})
```

## Debugging

### Enable Detailed Error Logging

Set environment variable for development:
```bash
NODE_ENV=development npm start
```

This will include detailed error messages and stack traces in responses.

### Check Error Logs

Errors are logged to console with context:
```javascript
console.error('Error:', {
  message: error.message,
  stack: error.stack,
  statusCode,
  path: req.path,
  method: req.method
})
```

## References

- Error handler implementation: `lib/errorHandler.ts`
- Server configuration: `server.ts` (line 560)
- Example usage: `routes/rating.ts`
- Express error handling: https://expressjs.com/en/guide/error-handling.html
