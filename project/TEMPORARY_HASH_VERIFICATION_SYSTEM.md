# Blockchain Certificate Verification System - Temporary Hash Code Implementation

## Overview
A secure certificate verification system using blockchain technology with temporary hash codes (24-hour validity) instead of QR codes. This approach provides better security, flexibility, and auditability.

## Architecture

### 1. **Certificate Issuance Flow**
```
Student Created → Certificate Issued on Blockchain → Certificate Hash Generated
                                                            ↓
                                                    Stored in MongoDB
```

### 2. **Temporary Hash Code Generation Flow**
```
Employer Request Certificate
        ↓
System checks if Admin approved the request
        ↓
If approved → Generate Temporary Hash Code (24-hour validity)
        ↓
Send Hash Code via Email/API to Employer
        ↓
Employer uses Hash Code to access certificate details
```

### 3. **Verification Flow**
```
Employer enters Temporary Hash Code
        ↓
System validates hash expiry (must be within 24 hours)
        ↓
System validates hash matches requested certificate
        ↓
Query Blockchain for certificate data using permanent hash
        ↓
Return verified certificate details with blockchain confirmation
```

## Database Schema

### CertificateRequest Model
```javascript
{
  _id: ObjectId,
  student: ObjectId,                    // Reference to Student
  requestedBy: ObjectId,                // Employee requesting
  reason: String,                       // Purpose of certificate
  status: String,                       // pending, approved, rejected
  approvedBy: ObjectId,                 // Admin who approved
  approvedAt: Date,
  
  // Temporary Hash Details
  temporaryHash: String,                // Unique temporary code (32 chars alphanumeric)
  hashExpiresAt: Date,                  // Expiry timestamp (24 hours from creation)
  hashCreatedAt: Date,
  hashUsageCount: Number,               // Track how many times accessed
  
  // Blockchain References
  blockchainHash: String,               // Permanent certificate hash on blockchain
  transactionHash: String,              // Blockchain TX hash
  
  // Audit Trail
  createdAt: Date,
  updatedAt: Date,
  accessLog: [{
    accessedAt: Date,
    ipAddress: String,
    userAgent: String
  }]
}
```

### EmployeeCertificateAccess Model
```javascript
{
  _id: ObjectId,
  employee: ObjectId,                   // Employee accessing
  student: ObjectId,                    // Student's certificate
  certificateRequest: ObjectId,         // Reference to request
  temporaryHash: String,                // Hash code used
  accessedAt: Date,
  ipAddress: String,
  userAgent: String,
  certificateDataJSON: String,          // Cached certificate data from blockchain
  verificationStatus: String            // verified, expired, invalid
}
```

## API Endpoints

### 1. Request Certificate (Employee)
```
POST /api/certificateRequests
Authorization: Employee Token
Body: {
  student: "studentId",
  reason: "Employment Verification",
  recipientEmail: "employer@company.com"
}

Response: {
  success: true,
  requestId: "reqId",
  status: "pending",
  message: "Certificate request submitted for admin approval"
}
```

### 2. List Pending Requests (Admin)
```
GET /api/certificateRequests/admin/pending
Authorization: Institute Token

Response: {
  success: true,
  requests: [{
    _id: "reqId",
    student: { name, rollNumber },
    requestedBy: { email },
    reason: "string",
    status: "pending",
    createdAt: Date
  }]
}
```

### 3. Approve Request & Generate Temporary Hash (Admin)
```
POST /api/certificateRequests/:requestId/approve
Authorization: Institute Token
Body: {
  reason: "Approved for employment verification"
}

Response: {
  success: true,
  temporaryHash: "A1B2C3D4E5F6G7H8I9J0K1L2M3N4O5P6",
  expiresAt: "2024-02-07T10:30:00Z",
  message: "Certificate approved. Temporary hash generated and email sent."
}
```

### 4. Verify Certificate with Temporary Hash (Public/Employee)
```
POST /api/certificateRequests/verify-hash
Body: {
  temporaryHash: "A1B2C3D4E5F6G7H8I9J0K1L2M3N4O5P6"
}

Response: {
  success: true,
  valid: true,
  certificate: {
    student: { name, rollNumber, dob },
    issuedAt: Date,
    expiresAt: Date,
    blockchainVerified: true,
    blockchainData: { ... }
  },
  expiresIn: 3600 (seconds)
}
```

### 5. Reject Request (Admin)
```
POST /api/certificateRequests/:requestId/reject
Authorization: Institute Token
Body: {
  reason: "Duplicate request"
}

Response: {
  success: true,
  message: "Request rejected"
}
```

## Temporary Hash Code Details

### Generation
- **Length**: 32 characters (alphanumeric)
- **Method**: 
  ```javascript
  crypto.randomBytes(24).toString('hex')
  ```
- **Validation**: Cryptographically secure random generation

### Validity
- **Duration**: 24 hours from creation
- **Check**: `new Date() <= temporaryHash.expiresAt`
- **Expired Response**: 401 Unauthorized with "Hash code expired"

### Security Features
1. **One-time verification**: Can be accessed multiple times within 24 hours
2. **Audit logging**: All access attempts logged with IP and timestamp
3. **Rate limiting**: Maximum 5 verification attempts per hash per minute
4. **Email delivery**: Hash sent via email (not stored in plain text in user-facing UI)
5. **Blockchain confirmation**: Hash links to permanent blockchain record

## Workflow Example

### Step 1: Employee Requests Certificate
```
Employee A requests certificate for Student B
→ Request created with status: "pending"
→ Admin receives notification
```

### Step 2: Admin Reviews & Approves
```
Admin reviews request in dashboard
→ Confirms student identity and request legitimacy
→ Clicks "Approve"
→ System generates temporary hash: "7a9c3e1b5f2d8g4h6i0j1k3l5m7n9o2p"
→ System calculates expiry: now + 24 hours
→ Email sent to requesting employee with hash code
```

### Step 3: Employee Verifies Certificate
```
Employee receives email with hash code
→ Employee submits hash code in certificate verification form
→ System validates:
   ✓ Hash exists in database
   ✓ Hash has not expired
   ✓ Hash is associated with requested student
→ System queries blockchain for certificate
→ Returns verified certificate with blockchain confirmation
→ Access logged with timestamp and IP
```

### Step 4: Audit Trail
```
Admin can view:
- All certificates generated
- When temporary hash was created/approved
- When hash was accessed and by whom
- Blockchain verification confirmation
- Complete audit chain
```

## Error Handling

### Invalid Hash
```json
{
  "success": false,
  "error": "Invalid temporary hash code",
  "code": "INVALID_HASH"
}
```

### Expired Hash
```json
{
  "success": false,
  "error": "Temporary hash code has expired (24-hour validity period exceeded)",
  "code": "HASH_EXPIRED",
  "expiryTime": "2024-02-06T10:30:00Z"
}
```

### Request Not Approved
```json
{
  "success": false,
  "error": "Certificate request is still pending admin approval",
  "code": "REQUEST_PENDING"
}
```

### Blockchain Verification Failed
```json
{
  "success": false,
  "error": "Certificate could not be verified on blockchain",
  "code": "BLOCKCHAIN_VERIFICATION_FAILED",
  "details": "Certificate hash not found on blockchain"
}
```

## Benefits Over QR Codes

| Feature | Temporary Hash | QR Code |
|---------|---|---|
| **Validity Period** | Can be set to 24 hours | N/A |
| **Sharability** | Easy via email/text/chat | Requires image transfer |
| **Security** | Cryptographically signed | Can be copied without consent |
| **Audit Trail** | Complete access logging | Limited tracking |
| **Revokability** | Can be invalidated instantly | Cannot be revoked |
| **Mobile Friendly** | Type/paste/copy | Must scan |
| **Accessibility** | Works with screen readers | Requires camera |
| **Blockchain Integration** | Native support | Requires additional layer |

## Implementation Checklist

- [ ] Update CertificateRequest model with temporary hash fields
- [ ] Create hash generation utility function
- [ ] Implement admin approval endpoint
- [ ] Implement hash verification endpoint
- [ ] Add blockchain verification layer
- [ ] Create admin dashboard for request management
- [ ] Setup email notifications for hash delivery
- [ ] Implement rate limiting for verification attempts
- [ ] Add audit logging for all access
- [ ] Create error handling responses
- [ ] Setup 24-hour TTL cleanup for expired hashes
- [ ] Create employee-facing certificate request form
- [ ] Add certificate access verification page
- [ ] Setup admin dashboard analytics
- [ ] Document API for external integrations
