# API Documentation

## Wallet API Endpoints

### GET /rest/wallet/balance

Retrieves the wallet balance for the authenticated user.

**Authentication:** Required (Bearer Token)

**Request Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Response:**

Success (200 OK):
```json
{
  "status": "success",
  "data": 100.50
}
```

**Error Codes:**
- `401 Unauthorized` - Missing or invalid authentication token
- `404 Not Found` - Wallet not found for user

**cURL Example:**
```bash
curl -X GET http://localhost:3000/rest/wallet/balance \
  -H "Authorization: Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

### PUT /rest/wallet/balance

Adds balance to the wallet from a credit card payment.

**Authentication:** Required (Bearer Token)

**Request Headers:**
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Request Body Schema:**
```json
{
  "balance": "number (required) - Amount to add to wallet",
  "paymentId": "number (required) - Valid payment method ID"
}
```

**Request Body Example:**
```json
{
  "balance": 50.00,
  "paymentId": 1
}
```

**Response:**

Success (200 OK):
```json
{
  "status": "success",
  "data": 150.50
}
```

Error (402 Payment Required):
```json
{
  "status": "error",
  "message": "Payment not accepted"
}
```

**Error Codes:**
- `401 Unauthorized` - Missing or invalid authentication token
- `402 Payment Required` - Invalid payment method or payment declined
- `404 Not Found` - Wallet not found for user

**cURL Example:**
```bash
curl -X PUT http://localhost:3000/rest/wallet/balance \
  -H "Authorization: Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{"balance": 50.00, "paymentId": 1}'
```

---

## Common Error Response Format

All error responses follow this structure:

```json
{
  "status": "error",
  "message": "Human-readable error description"
}
```

## Authentication

All protected endpoints require a valid JWT token in the Authorization header:

```
Authorization: Bearer <JWT_TOKEN>
```

Tokens can be obtained through the login endpoint (`POST /rest/user/login`).

## Rate Limiting

Currently, no rate limiting is implemented on these endpoints.

## Versioning

API version is not explicitly versioned. All endpoints are under the `/rest/` prefix.
