# Quick Testing Guide - Temporary Hash Certificate Search

## How to Test the Feature

### Prerequisites
- Backend running on `http://localhost:4000`
- Frontend running on `http://localhost:5173`
- Database connected and populated with test students

### Step-by-Step Testing

#### Step 1: Register & Login as Employee
1. Go to `http://localhost:5173/employee/register`
2. Fill in:
   - Name: `Test Employee`
   - Email: `test@example.com`
   - Password: `password123`
   - Company: `Test Company`
3. Verify email (click verification link)
4. Login at `http://localhost:5173/employee/login`

#### Step 2: Request Certificate
1. Navigate to **"Request Certificate"** from sidebar
2. Fill in:
   - Student Name: `John Doe` (must exist in database)
   - DOB: `01/01/2000`
   - Year of Passing: `2022` (must match student in database)
   - Company: `Test Company`
   - Purpose: `Job Verification`
3. Click **"Submit Request"**
4. Should see confirmation message

#### Step 3: Get Admin Approval
**Important**: Switch to admin portal or directly update database to approve the request

**Option A - Via Admin Portal**:
1. Go to `http://localhost:5173/institute/login`
2. Login as admin
3. Navigate to **"Certificate Requests"**
4. Find your request
5. Click **"Approve"**

**Option B - Via Database** (faster for testing):
```javascript
// In MongoDB, find your CertificateRequest and update:
db.certificaterequests.updateOne(
  { _id: ObjectId("...") },
  { 
    $set: { 
      status: "APPROVED",
      approvedBy: ObjectId("admin_id"),
      approvedAt: new Date()
    }
  }
)
```

#### Step 4: Make Payment
1. Navigate to **"My Requests"**
2. Filter by **"Approved"** tab
3. Find your request showing **"Pay ₹500 to Access"**
4. Click the payment button
5. In Mock Payment Modal:
   - Click **"Pay Now"** (no real payment needed)
   - Click **"Simulate Payment Success"**
6. Should see: **"✅ Mock Payment Successful!"**

#### Step 5: Verify Temporary Hash Generated
1. Stay on or refresh **"My Requests"**
2. Find your approved request
3. You should now see:
   - **"Temporary Access Hash"** displayed with full hash code
   - **"Valid until"** date showing 30 days from today

#### Step 6: Search by Temporary Hash
1. Navigate to **"Search Certificate"** from sidebar (new menu item)
2. You'll see the search form with instructions
3. Copy the temporary hash from your request
4. Paste it in the search box
5. Click **"Search"**

#### Step 7: Verify Results
You should see two cards:

**Certificate Request Information**:
- Status: APPROVED
- Student Name
- Year of Passing
- Company Name
- Purpose
- Payment Status: ✅ Paid
- Hash Expiry Date

**Student Details**:
- Full Name
- Roll Number
- DOB
- Branch
- Year of Joining
- Year of Passing
- Certificate Hash
- Certificate Status (Valid/Revoked)
- **"View Complete Certificate"** button

#### Step 8: View Complete Certificate
1. Click **"View Complete Certificate"** button
2. Should navigate to certificate view page
3. Verify all student details and certificate hash match

### Test Cases - Error Scenarios

#### Test: Invalid Hash
1. Go to "Search Certificate"
2. Enter: `invalidehashabcdefg123`
3. Click Search
4. Expected: Error message: "Invalid or expired temporary hash"

#### Test: Expired Hash
1. Go to "Search Certificate"
2. Use a hash that's older than 30 days
3. Click Search
4. Expected: Error message: "Temporary hash has expired"

#### Test: Access Another Employee's Hash
1. Get hash from Employee A's request
2. Login as Employee B
3. Go to "Search Certificate"
4. Paste Employee A's hash
5. Click Search
6. Expected: Error message: "Unauthorized access to this certificate"

#### Test: Unpaid Request
1. Create a request but DON'T pay
2. Get admin approval
3. Try to search using hash (if one exists)
4. Expected: Error message: "Certificate payment pending"

### Debugging Tips

#### Check if Hash Was Generated
```javascript
// In MongoDB, check CertificateRequest:
db.certificaterequests.findOne(
  { _id: ObjectId("...") },
  { temporaryHash: 1, temporaryHashExpiry: 1, isPaid: 1, paidAt: 1 }
)
```

#### Check Backend Logs
```bash
# Look for these log messages in backend console:
# "Payment verified successfully" - Should have temp hash generation
# "Search by hash error: ..." - Any errors during search
```

#### Test API Directly (curl)
```bash
# Get your token first
TOKEN="your_employee_token_here"
HASH="your_temp_hash_here"

# Search by hash
curl -X GET "http://localhost:4000/api/payments/search-by-hash/$HASH" \
  -H "Authorization: Bearer $TOKEN"
```

### Feature Checklist

- [ ] Employee can request certificate
- [ ] Admin can approve certificate request
- [ ] Employee can make payment
- [ ] Temporary hash is generated after payment
- [ ] Hash displayed in "My Requests" page
- [ ] Hash validity period shown (30 days)
- [ ] Employee can navigate to "Search Certificate" page
- [ ] Search by hash returns correct student details
- [ ] Search displays certificate request information
- [ ] Student details match database
- [ ] "View Complete Certificate" button works
- [ ] Invalid hash shows error
- [ ] Expired hash shows error
- [ ] Unauthorized access shows error
- [ ] UI is responsive on mobile

### Performance Notes

- ⚡ Hash search should complete within 1-2 seconds
- 📊 Search queries indexed on `temporaryHash` field
- 🔐 All operations authenticated and authorized
- 💾 No unnecessary database queries

### Common Issues & Solutions

**Issue**: "Failed to search student details"
- **Solution**: Check if student exists in database with matching name and year

**Issue**: Hash not appearing after payment
- **Solution**: Refresh page, check backend logs for hash generation errors

**Issue**: Student details not matching hash details
- **Solution**: Verify student record in database matches certificate request data

**Issue**: "Unauthorized access"
- **Solution**: Make sure you're logged in with correct employee account that made the request

---

**For More Details**, see: `EMPLOYEE_HASH_SEARCH_FEATURE.md`
