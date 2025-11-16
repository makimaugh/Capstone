# EHR System Fixes - Implementation Checklist

## Issues to Fix:

### 1. ✅ Doctor/Staff - "Request New Patient Access" Button
**Status:** Already implemented in doctor-dashboard-blockchain.js
**Location:** Lines 300-380
**Functionality:**
- Form submission handler exists
- Blockchain integration working
- Saves to localStorage
- Need to verify it's working in UI

### 2. ⚠️ Patient - "Upload New Record" Button  
**Status:** Already implemented but needs verification
**Location:** patient-dashboard.js, lines 400-550
**Functionality:**
- Upload form exists
- Encryption working (AES-128)
- IPFS upload working (Pinata)
- Blockchain logging working
- Need to verify button navigation

### 3. ❌ Staff - "Edit Profile" Button
**Status:** NOT WORKING - needs implementation
**Files to modify:**
- staff-dashboard.js (add edit functionality)
- api/auth.php (add profile update endpoint)
**Tasks:**
- [ ] Add profile edit form handler
- [ ] Enable/disable input fields
- [ ] Create API endpoint for profile updates
- [ ] Save to database

### 4. ❌ "Forgot Password" Functionality
**Status:** NOT IMPLEMENTED
**Files to create/modify:**
- forgot-password.html (new page)
- js/forgot-password.js (new file)
- api/auth.php (add password reset endpoints)
**Tasks:**
- [ ] Create forgot password page
- [ ] Implement email/verification code system
- [ ] Create password reset form
- [ ] Add database table for reset tokens
- [ ] Send verification codes
- [ ] Validate and update passwords

### 5. ❌ Registration/Login Password Issue (CRITICAL)
**Status:** DOUBLE HASHING PROBLEM
**Problem:** Frontend hashes with PBKDF2, backend expects bcrypt
**Files to modify:**
- js/register.js (remove frontend hashing)
- js/login.js (send plain password)
- api/auth.php (already correct - uses password_hash/password_verify)
**Tasks:**
- [ ] Remove CryptoUtils.hashPassword() from register.js
- [ ] Send plain password to backend
- [ ] Backend will hash with password_hash()
- [ ] Login will verify with password_verify()
- [ ] Update existing users in localStorage

## Hostinger Compatibility:

### Files to Update for Production:
- [ ] api/config.php - Update database credentials
- [ ] js/api-client.js - Update API base URL
- [ ] All API endpoints - Ensure CORS headers
- [ ] File permissions - Set correctly (755/644)

### Database Setup:
- [ ] Create MySQL database on Hostinger
- [ ] Import database.sql schema
- [ ] Update connection credentials
- [ ] Test connection

## Priority Order:
1. **CRITICAL:** Fix password hashing issue (#5)
2. **HIGH:** Verify upload button works (#2)
3. **HIGH:** Implement staff profile edit (#3)
4. **MEDIUM:** Verify request access button (#1)
5. **LOW:** Implement forgot password (#4)

## Testing Checklist:
- [ ] Registration with new password system
- [ ] Login with new password system
- [ ] Upload medical record
- [ ] Request patient access (doctor/staff)
- [ ] Edit staff profile
- [ ] Forgot password flow
- [ ] All features on Hostinger

## Notes:
- Keep encryption for medical records (AES-128)
- Only fix password authentication
- Maintain blockchain logging
- Ensure IPFS integration works
- Test on local before Hostinger deployment
