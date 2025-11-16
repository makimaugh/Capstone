# 🧪 COMPREHENSIVE TESTING GUIDE

## Server Running
The server is already running at: `http://localhost:8000`

---

## 📋 TESTING CHECKLIST

### ✅ Phase 1: Already Tested (COMPLETE)

- [x] IPFS upload to Pinata
- [x] File encryption with AES-128
- [x] Patient upload workflow
- [x] LocalStorage persistence
- [x] Password hashing (PBKDF2)
- [x] Password verification
- [x] Registration system
- [x] Login system (demo accounts)

---

### 🔄 Phase 2: Doctor Dashboard Testing (NEW - NEEDS TESTING)

#### Test 1: Doctor Login
1. Go to: `http://localhost:8000/index.html`
2. Select Role: **Doctor**
3. Email: `doctor@test.com`
4. Password: `doctor123`
5. Click **Login**

**Expected Result:**
- ✅ Redirects to `doctor-dashboard.html`
- ✅ Shows "Doctor User" in header
- ✅ Dashboard loads without errors

#### Test 2: Doctor Dashboard Overview
1. Check the 4 stat cards display:
   - Authorized Patients: 0
   - Records Accessed: 0
   - Pending Requests: 0
   - Approved Today: 0

**Expected Result:**
- ✅ All stats show "0" (no data yet)
- ✅ No JavaScript errors in console

#### Test 3: Doctor Profile
1. Click **My Profile** in sidebar
2. Verify profile fields are populated
3. Click **Edit Profile**
4. Change "Full Name" to "Dr. Test User"
5. Click **Save Changes**

**Expected Result:**
- ✅ Profile fields are editable
- ✅ Success notification appears
- ✅ Changes are saved to sessionStorage

#### Test 4: Request Access to Patient
1. Click **Request Access** in sidebar
2. Fill in:
   - Patient ID: `patient@test.com`
   - Reason: `Medical consultation required`
   - Duration: `30 Days`
3. Click **Send Request**

**Expected Result:**
- ✅ "Submitting request to blockchain..." notification
- ✅ "Access request sent successfully!" notification
- ✅ Request appears in "Pending Requests" section
- ✅ Request saved to localStorage
- ✅ Audit log created

#### Test 5: View Patients
1. Click **My Patients** in sidebar
2. Check if any patients are listed

**Expected Result:**
- ✅ Shows "No Patients Yet" message (no access granted yet)
- ✅ "Request New Patient Access" button visible

#### Test 6: View Records
1. Click **Patient Records** in sidebar
2. Check if any records are listed

**Expected Result:**
- ✅ Shows "No Records Available" message
- ✅ Helpful text: "Request access from patients to view their records"

---

### 🔄 Phase 3: Staff Dashboard Testing (NEW - NEEDS TESTING)

#### Test 1: Staff Login
1. Logout from doctor account
2. Go to: `http://localhost:8000/index.html`
3. Select Role: **Staff**
4. Email: `staff@test.com`
5. Password: `staff123`
6. Click **Login**

**Expected Result:**
- ✅ Redirects to `staff-dashboard.html`
- ✅ Shows "Staff User" in header
- ✅ Dashboard loads without errors

#### Test 2: Staff Dashboard Overview
1. Check the 4 stat cards display correctly
2. Verify "Recent Patients" section
3. Verify "Recent Activity" section

**Expected Result:**
- ✅ All stats show "0" (no data yet)
- ✅ No JavaScript errors in console

#### Test 3: Staff Profile
1. Click **My Profile** in sidebar
2. Verify profile fields are populated
3. Click **Edit Profile**
4. Change "Full Name" to "Staff Test User"
5. Click **Save Changes**

**Expected Result:**
- ✅ Profile fields are editable
- ✅ Success notification appears
- ✅ Changes are saved to sessionStorage

#### Test 4: Request Access to Patient
1. Click **Request Access** in sidebar
2. Fill in:
   - Patient ID: `patient@test.com`
   - Reason: `Administrative record review`
   - Duration: `7 Days`
3. Click **Send Request**

**Expected Result:**
- ✅ "Submitting request to blockchain..." notification
- ✅ "Access request sent successfully!" notification
- ✅ Request appears in "Pending Requests" section
- ✅ Request saved to localStorage

---

### 🔄 Phase 4: Cross-User Workflow Testing (CRITICAL)

#### Test 1: Patient Uploads Record
1. Logout from staff account
2. Login as patient (`patient@test.com` / `patient123`)
3. Go to **Upload Record**
4. Fill in:
   - Record Title: `Blood Test Results`
   - Record Type: `Lab Report`
   - Description: `Complete blood count`
   - Select a test file (any PDF or image)
5. Click **Upload & Encrypt**

**Expected Result:**
- ✅ File encrypts successfully
- ✅ Uploads to IPFS (Pinata)
- ✅ Stores on blockchain (localStorage)
- ✅ Appears in "Medical Records" section
- ✅ Shows IPFS hash
- ✅ Shows encryption status

#### Test 2: Patient Views Access Requests
1. Stay logged in as patient
2. Go to **Access Requests** section
3. Check if doctor/staff requests appear

**Expected Result:**
- ✅ Shows requests from doctor and staff
- ✅ Shows requester name
- ✅ Shows reason for access
- ✅ Shows request timestamp

#### Test 3: Patient Grants Access (Manual)
Since the grant/revoke UI might need patient interaction:
1. Open browser console (F12)
2. Run this code to grant access:
```javascript
// Get the record ID
const records = JSON.parse(localStorage.getItem('ehr_records') || '[]');
const recordId = records[0]?.id;

// Grant access to doctor
const permissions = JSON.parse(localStorage.getItem('ehr_permissions') || '{}');
permissions[recordId] = ['0xdoctor123', '0xstaff123'];
localStorage.setItem('ehr_permissions', JSON.stringify(permissions));

// Update request status
const requests = JSON.parse(localStorage.getItem('ehr_access_requests') || '[]');
requests.forEach(r => r.status = 'approved');
localStorage.setItem('ehr_access_requests', JSON.stringify(requests));

console.log('✅ Access granted!');
```

#### Test 4: Doctor Views Patient Record
1. Logout from patient account
2. Login as doctor (`doctor@test.com` / `doctor123`)
3. Go to **Patient Records**
4. Check if patient's record appears
5. Click on the record to view details

**Expected Result:**
- ✅ Patient's record is visible
- ✅ Shows file name, type, date
- ✅ Shows IPFS hash
- ✅ Shows encryption status
- ✅ Can click to view details
- ✅ Modal opens with full details

#### Test 5: Staff Views Patient Record
1. Logout from doctor account
2. Login as staff (`staff@test.com` / `staff123`)
3. Go to **Patient Records**
4. Check if patient's record appears
5. Click on the record to view details

**Expected Result:**
- ✅ Patient's record is visible
- ✅ Can view full details
- ✅ Audit log created for access

---

### 🔄 Phase 5: Edge Cases & Error Handling

#### Test 1: Invalid Login
1. Go to login page
2. Enter invalid credentials
3. Try to login

**Expected Result:**
- ✅ Shows error message
- ✅ Doesn't redirect
- ✅ Form stays on page

#### Test 2: Empty Form Submission
1. Login as patient
2. Go to Upload Record
3. Click Upload without filling form

**Expected Result:**
- ✅ HTML5 validation prevents submission
- ✅ Shows "Please fill out this field" messages

#### Test 3: Missing File Upload
1. Fill in record details
2. Don't select a file
3. Try to upload

**Expected Result:**
- ✅ Shows error: "Please select a file"
- ✅ Doesn't proceed with upload

#### Test 4: Network Error Simulation
1. Disconnect internet
2. Try to upload a file

**Expected Result:**
- ✅ Shows error notification
- ✅ Handles error gracefully
- ✅ Doesn't crash the app

---

### 🔄 Phase 6: Data Persistence Testing

#### Test 1: Page Reload
1. Login as patient
2. Upload a record
3. Refresh the page (F5)

**Expected Result:**
- ✅ Still logged in
- ✅ Record still visible
- ✅ All data persists

#### Test 2: Browser Close & Reopen
1. Close the browser completely
2. Reopen and go to `http://localhost:8000`
3. Login again

**Expected Result:**
- ✅ Previous records still exist
- ✅ Access requests still exist
- ✅ Permissions still exist

#### Test 3: Multiple Records
1. Upload 3-5 different records
2. Check if all appear in dashboard
3. Reload page

**Expected Result:**
- ✅ All records visible
- ✅ Correct order (newest first)
- ✅ All metadata correct

---

### 🔄 Phase 7: UI/UX Testing

#### Test 1: Navigation
1. Click through all sidebar menu items
2. Verify each section loads
3. Check page titles update

**Expected Result:**
- ✅ All sections accessible
- ✅ Active menu item highlighted
- ✅ Page title changes correctly

#### Test 2: Responsive Design
1. Resize browser window
2. Test mobile view (< 768px)
3. Test tablet view (768px - 1024px)

**Expected Result:**
- ✅ Sidebar collapses on mobile
- ✅ Cards stack vertically
- ✅ All content accessible

#### Test 3: Notifications
1. Perform various actions
2. Check notification messages
3. Verify they auto-dismiss

**Expected Result:**
- ✅ Success notifications (green)
- ✅ Error notifications (red)
- ✅ Info notifications (blue)
- ✅ Auto-dismiss after 3-5 seconds

---

### 🔄 Phase 8: Console Error Check

#### Test 1: Check for JavaScript Errors
1. Open browser console (F12)
2. Navigate through all pages
3. Perform all actions
4. Check for errors

**Expected Result:**
- ✅ No red errors in console
- ✅ Only informational logs
- ✅ No 404 errors for resources

#### Test 2: Check Network Requests
1. Open Network tab in DevTools
2. Perform actions
3. Check for failed requests

**Expected Result:**
- ✅ All CSS/JS files load (200 status)
- ✅ IPFS uploads succeed
- ✅ No 404 or 500 errors

---

## 📊 TESTING SUMMARY TEMPLATE

After completing all tests, fill this out:

### Test Results:

**Phase 1: Already Tested** ✅ PASS
- All 8 tests passed

**Phase 2: Doctor Dashboard** ⏳ PENDING
- [ ] Test 1: Login
- [ ] Test 2: Dashboard Overview
- [ ] Test 3: Profile
- [ ] Test 4: Request Access
- [ ] Test 5: View Patients
- [ ] Test 6: View Records

**Phase 3: Staff Dashboard** ⏳ PENDING
- [ ] Test 1: Login
- [ ] Test 2: Dashboard Overview
- [ ] Test 3: Profile
- [ ] Test 4: Request Access

**Phase 4: Cross-User Workflow** ⏳ PENDING
- [ ] Test 1: Patient Upload
- [ ] Test 2: View Requests
- [ ] Test 3: Grant Access
- [ ] Test 4: Doctor View Record
- [ ] Test 5: Staff View Record

**Phase 5: Edge Cases** ⏳ PENDING
- [ ] Test 1: Invalid Login
- [ ] Test 2: Empty Form
- [ ] Test 3: Missing File
- [ ] Test 4: Network Error

**Phase 6: Data Persistence** ⏳ PENDING
- [ ] Test 1: Page Reload
- [ ] Test 2: Browser Close
- [ ] Test 3: Multiple Records

**Phase 7: UI/UX** ⏳ PENDING
- [ ] Test 1: Navigation
- [ ] Test 2: Responsive Design
- [ ] Test 3: Notifications

**Phase 8: Console Check** ⏳ PENDING
- [ ] Test 1: JavaScript Errors
- [ ] Test 2: Network Requests

---

## 🐛 BUGS FOUND

Document any bugs found during testing:

1. **Bug Title:**
   - Description:
   - Steps to reproduce:
   - Expected behavior:
   - Actual behavior:
   - Severity: (Critical/High/Medium/Low)

---

## ✅ TESTING COMPLETION

Once all phases are complete:
- [ ] All critical tests passed
- [ ] All bugs documented
- [ ] All bugs fixed (if critical)
- [ ] System ready for deployment

---

**Tester:** _____________  
**Date:** _____________  
**Status:** ⏳ IN PROGRESS
