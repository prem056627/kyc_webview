# KYC API Documentation

## Base Configuration

```javascript
BASE_URL: https://api.example.com/v1
Headers: {
  'Content-Type': 'application/json',
  'X-API-Key': '<api-key>'
}
```

## API Endpoints

### 1. Verify Aadhaar
**Endpoint:** `POST /kyc/verify-aadhaar`

**Request Body:**
```json
{
  "number": "123456789012",        // Optional: 12-digit Aadhaar number
  "imageUploaded": true,           // Optional: Boolean indicating if image was uploaded
  "imageData": "base64_string"     // Optional: Base64 encoded Aadhaar card image
}
```

**Response:**
```json
{
  "success": true,
  "verified": true,
  "method": "number",              // "number" or "image"
  "aadharNumber": "123456789012",  // Extracted/verified Aadhaar number
  "message": "Aadhaar number verified successfully",
  "confidence": 0.95               // Optional: For image verification (0-1)
}
```

**Error Response:**
```json
{
  "success": false,
  "error": {
    "code": "INVALID_AADHAAR",
    "message": "Invalid Aadhaar number format"
  }
}
```

### 2. Fetch User Details
**Endpoint:** `POST /kyc/fetch-details`

**Request Body:**
```json
{
  "aadharNumber": "123456789012"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "name": "JOHN DOE",
    "dateOfBirth": "15/03/1985",
    "gender": "MALE",
    "address": "123 Main Street, Apartment 4B, Mumbai, Maharashtra - 400001",
    "aadharNumber": "XXXX XXXX 9012",  // Masked for security
    "isValid": true,
    "fetchedAt": "2024-01-15T10:30:00Z",
    "source": "UIDAI"                   // Data source identifier
  },
  "message": "User details fetched successfully"
}
```

**Error Response:**
```json
{
  "success": false,
  "error": {
    "code": "USER_NOT_FOUND",
    "message": "User data not found"
  }
}
```

### 3. Verify Selfie
**Endpoint:** `POST /kyc/verify-selfie`

**Request Body:**
```json
{
  "selfieData": {
    "image": "base64_string",           // Base64 encoded selfie image
    "timestamp": "2024-01-15T10:30:00Z",
    "deviceInfo": {                     // Optional
      "platform": "web",
      "userAgent": "Mozilla/5.0..."
    }
  },
  "userDetails": {
    "name": "JOHN DOE",
    "dateOfBirth": "15/03/1985",
    "aadharNumber": "XXXX XXXX 9012"
  }
}
```

**Response:**
```json
{
  "success": true,
  "matched": true,
  "confidence": 85,                     // Match confidence percentage (0-100)
  "message": "Face verification successful",
  "processedAt": "2024-01-15T10:30:00Z",
  "livenessScore": 0.92                // Optional: Liveness detection score (0-1)
}
```

**Error Response:**
```json
{
  "success": false,
  "matched": false,
  "confidence": 45,
  "error": {
    "code": "FACE_MATCH_FAILED",
    "message": "Face verification failed - please retake photo"
  }
}
```

### 4. Submit KYC Application
**Endpoint:** `POST /kyc/submit`

**Request Body:**
```json
{
  "aadharVerified": true,
  "detailsFetched": true,
  "selfieVerified": true,
  "withSelfie": true,                   // Indicates if selfie was part of the flow
  "timestamp": "2024-01-15T10:30:00Z",
  "aadharData": {
    "verified": true,
    "method": "number",
    "aadharNumber": "123456789012",
    "verifiedAt": "2024-01-15T10:25:00Z"
  },
  "userDetails": {
    "data": {
      "name": "JOHN DOE",
      "dateOfBirth": "15/03/1985",
      "gender": "MALE",
      "address": "123 Main Street, Apartment 4B, Mumbai, Maharashtra - 400001"
    }
  },
  "selfieResult": {
    "matched": true,
    "confidence": 85,
    "processedAt": "2024-01-15T10:29:00Z"
  }
}
```

**Response:**
```json
{
  "success": true,
  "kycId": "KYC_1705315800000",        // Unique KYC application ID
  "score": 95,                          // KYC completeness score (0-100)
  "status": "APPROVED",                 // "APPROVED", "PENDING_REVIEW", "REJECTED"
  "submittedAt": "2024-01-15T10:30:00Z",
  "expiresAt": "2025-01-15T10:30:00Z",
  "message": "KYC verification completed successfully",
  "nextSteps": []                       // Optional: Array of required actions if PENDING
}
```

**Error Response:**
```json
{
  "success": false,
  "error": {
    "code": "INCOMPLETE_KYC",
    "message": "Incomplete KYC data",
    "missingFields": ["userDetails", "selfieResult"]
  }
}
```

### 5. Get Service Status
**Endpoint:** `GET /kyc/status`

**Response:**
```json
{
  "status": "operational",              // "operational", "degraded", "outage"
  "services": {
    "aadhar_verification": "online",    // "online", "offline", "degraded"
    "data_fetch": "online",
    "face_match": "online",
    "kyc_submission": "online"
  },
  "lastUpdated": "2024-01-15T10:30:00Z",
  "maintenanceWindow": null             // Optional: Scheduled maintenance info
}
```

## Error Codes Reference

| Code | Description |
|------|-------------|
| INVALID_AADHAAR | Invalid Aadhaar number format |
| USER_NOT_FOUND | User data not found in system |
| FACE_MATCH_FAILED | Face verification failed |
| INCOMPLETE_KYC | Missing required KYC data |
| NETWORK_ERROR | Network connection failed |
| SERVER_ERROR | Internal server error |
| TIMEOUT_ERROR | Request timeout |
| AUTH_ERROR | Authentication failed |
| RATE_LIMIT | Too many requests |

## HTTP Status Codes

- **200**: Success
- **400**: Bad Request (validation errors)
- **401**: Unauthorized
- **404**: Resource not found
- **429**: Too Many Requests
- **500**: Internal Server Error
- **503**: Service Unavailable

## Rate Limiting

- 100 requests per minute per API key
- 1000 requests per hour per API key
- Headers returned: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`

## Security Considerations

1. All endpoints require HTTPS
2. API key authentication required
3. Aadhaar numbers should be masked in responses
4. Images should be transmitted as base64 encoded strings
5. Implement request signing for production
6. Log all KYC operations for audit trail
7. Implement IP whitelisting for production environments