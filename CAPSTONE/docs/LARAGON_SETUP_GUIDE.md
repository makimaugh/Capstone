# 🚀 Laragon Setup Guide - Step by Step

## Complete Tutorial para sa Laragon + EHR Blockchain System

---

## Part 1: Download Laragon

### Step 1: Go to Laragon Website
1. Open browser
2. Go to: **https://laragon.org/download/**
3. You'll see the download page

### Step 2: Choose Version
**Download:** Laragon Full (Latest Version)
- File: `laragon-wamp.exe` (around 200MB)
- Includes: Apache, PHP, MySQL, phpMyAdmin

### Step 3: Download
1. Click **"Download"** button
2. Save to: `Downloads` folder
3. Wait for download to finish (2-5 minutes)

---

## Part 2: Install Laragon

### Step 1: Run Installer
1. Go to `Downloads` folder
2. Double-click: `laragon-wamp.exe`
3. If Windows asks "Allow this app?", click **Yes**

### Step 2: Installation Wizard
1. **Welcome Screen**
   - Click **Next**

2. **Choose Installation Folder**
   - Default: `C:\laragon`
   - Click **Next**

3. **Select Components**
   - Keep all checked ✅
   - Click **Next**

4. **Create Desktop Icon**
   - Check ✅ "Create a desktop icon"
   - Click **Next**

5. **Install**
   - Click **Install**
   - Wait 3-5 minutes

6. **Finish**
   - Check ✅ "Run Laragon"
   - Click **Finish**

---

## Part 3: Start Laragon

### Step 1: Open Laragon
- Double-click Laragon icon on desktop
- Or search "Laragon" in Start menu

### Step 2: Start All Services
1. Laragon window will open
2. Click **"Start All"** button (big button at top)
3. Wait for services to start (30 seconds)
4. You'll see:
   - ✅ Apache (green)
   - ✅ MySQL (green)

### Step 3: Verify It's Working
1. Click **"Web"** button in Laragon
2. Browser opens: `http://localhost`
3. You should see Laragon welcome page ✅

---

## Part 4: Copy Your Project

### Step 1: Find Laragon www Folder
1. Open File Explorer
2. Go to: `C:\laragon\www`
3. This is where websites go

### Step 2: Copy CAPSTONE Folder
1. Go to: `C:\Users\Arwen.LAPTOP-53O8US2K\Desktop\CAPSTONE2\CAPSTONE`
2. **Copy** the entire `CAPSTONE` folder
3. **Paste** into: `C:\laragon\www\`

### Step 3: Verify Copy
Your structure should be:
```
C:\laragon\www\CAPSTONE\
├── api/
├── js/
├── css/
├── index.html
└── [all other files]
```

---

## Part 5: Create Database

### Step 1: Open Database Manager
1. In Laragon, click **"Database"** button
2. HeidiSQL will open (database manager)

### Step 2: Create Database
1. In HeidiSQL, right-click on **"Unnamed"** (left sidebar)
2. Select **"Create new" → "Database"**
3. Name: `ehr_blockchain`
4. Click **OK**

### Step 3: Import Database Schema
1. Click on `ehr_blockchain` database (left sidebar)
2. Go to menu: **File → Run SQL file...**
3. Browse to: `C:\laragon\www\CAPSTONE\api\database.sql`
4. Click **Open**
5. Click **Execute** (F9)
6. You'll see: "Query executed successfully" ✅

### Step 4: Verify Tables Created
1. Click on `ehr_blockchain` in left sidebar
2. You should see 5 tables:
   - ✅ users
   - ✅ medical_records
   - ✅ access_requests
   - ✅ permissions
   - ✅ audit_logs

---

## Part 6: Configure Database Connection

### Step 1: Open config.php
1. Go to: `C:\laragon\www\CAPSTONE\api\`
2. Right-click `config.php`
3. Open with: **Notepad** or **VS Code**

### Step 2: Update Database Credentials
Find these lines (around line 18-21):
```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'ehr_blockchain');
define('DB_USER', 'your_username');
define('DB_PASS', 'your_password');
```

Change to:
```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'ehr_blockchain');
define('DB_USER', 'root');
define('DB_PASS', '');  // Empty password for Laragon
```

### Step 3: Save File
- Press **Ctrl + S** to save
- Close the file

---

## Part 7: Switch to Real Backend

### Step 1: Open api-client.js
1. Go to: `C:\laragon\www\CAPSTONE\js\`
2. Right-click `api-client.js`
3. Open with: **Notepad** or **VS Code**

### Step 2: Change Mock Backend Setting
Find this line (around line 8):
```javascript
this.useMockBackend = true;
```

Change to:
```javascript
this.useMockBackend = false;
```

### Step 3: Update Base URL
Find this line (around line 11):
```javascript
this.baseURL = window.location.origin + '/api';
```

Make sure it looks like this:
```javascript
this.baseURL = 'http://localhost/CAPSTONE/api';
```

### Step 4: Save File
- Press **Ctrl + S** to save
- Close the file

---

## Part 8: Test Your Setup

### Step 1: Test API Health
1. Open browser
2. Go to: `http://localhost/CAPSTONE/api/test.php`
3. You should see:
```json
{
  "success": true,
  "data": {
    "message": "API is working",
    "database": "Connected",
    "php_version": "7.4.x",
    "timestamp": "2024-XX-XX XX:XX:XX"
  }
}
```

✅ If you see this, API is working!

### Step 2: Test Main Page
1. Go to: `http://localhost/CAPSTONE/`
2. You should see the login page
3. No errors in browser console (F12)

### Step 3: Test Backend API
1. Go to: `http://localhost/CAPSTONE/test-backend-api.html`
2. Click **"Test Connection"**
3. Should show: ✅ Connection successful!
4. Click **"Run All Tests"**
5. All tests should pass ✅

---

## Part 9: Test Complete Workflow

### Test 1: Registration
1. Go to: `http://localhost/CAPSTONE/register.html`
2. Fill in:
   - Name: Test User
   - Email: test@example.com
   - Password: test123
   - Role: Patient
3. Click **Register**
4. Should redirect to login ✅

### Test 2: Login
1. Go to: `http://localhost/CAPSTONE/`
2. Login with:
   - Email: test@example.com
   - Password: test123
3. Should redirect to patient dashboard ✅

### Test 3: Upload Record
1. In patient dashboard
2. Go to "Upload Record" section
3. Upload a test file
4. Should save to database ✅

### Test 4: Check Database
1. Open HeidiSQL (click "Database" in Laragon)
2. Click on `ehr_blockchain` → `medical_records`
3. Click "Data" tab
4. You should see your uploaded record ✅

---

## Part 10: Troubleshooting

### Problem: "Port 80 already in use"
**Solution:**
1. Stop Skype or other apps using port 80
2. Or in Laragon:
   - Click "Menu" → "Apache" → "Change Port"
   - Change to 8080
   - Restart Laragon

### Problem: "Database connection failed"
**Solution:**
1. Check if MySQL is running (green in Laragon)
2. Verify database name: `ehr_blockchain`
3. Check `config.php` credentials:
   - User: `root`
   - Password: `` (empty)

### Problem: "404 Not Found"
**Solution:**
1. Verify project is in: `C:\laragon\www\CAPSTONE`
2. Check URL: `http://localhost/CAPSTONE/`
3. Restart Laragon

### Problem: "API not working"
**Solution:**
1. Check `api-client.js`: `useMockBackend = false`
2. Check `config.php`: Database credentials correct
3. Test: `http://localhost/CAPSTONE/api/test.php`

---

## Part 11: Daily Usage

### Starting Laragon
1. Open Laragon
2. Click "Start All"
3. Wait for green lights
4. Open: `http://localhost/CAPSTONE/`

### Stopping Laragon
1. Click "Stop All" in Laragon
2. Close Laragon window

### Viewing Database
1. Click "Database" button in Laragon
2. HeidiSQL opens
3. Browse tables and data

### Viewing Logs
1. Click "Menu" → "Apache" → "Error log"
2. Or "Menu" → "MySQL" → "Error log"

---

## ✅ Checklist

After setup, verify:
- [ ] Laragon installed and running
- [ ] Apache (green) ✅
- [ ] MySQL (green) ✅
- [ ] Project copied to `C:\laragon\www\CAPSTONE`
- [ ] Database `ehr_blockchain` created
- [ ] 5 tables imported (users, medical_records, etc.)
- [ ] `config.php` updated (root, empty password)
- [ ] `api-client.js` updated (useMockBackend = false)
- [ ] API test works: `http://localhost/CAPSTONE/api/test.php`
- [ ] Main page works: `http://localhost/CAPSTONE/`
- [ ] Can register new user
- [ ] Can login
- [ ] Can upload record
- [ ] Data saves to database

---

## 🎉 You're Done!

**Your EHR Blockchain System is now running with:**
- ✅ Real PHP backend
- ✅ Real MySQL database
- ✅ Production-like environment
- ✅ Ready for testing
- ✅ Ready for deployment

**Access your system:**
- Main site: `http://localhost/CAPSTONE/`
- API test: `http://localhost/CAPSTONE/test-backend-api.html`
- Database: Click "Database" in Laragon

**Next steps:**
1. Test all features
2. Fix any issues
3. Deploy to Hostinger when ready

---

## 📞 Need Help?

**Common URLs:**
- Main site: `http://localhost/CAPSTONE/`
- Login: `http://localhost/CAPSTONE/index.html`
- Register: `http://localhost/CAPSTONE/register.html`
- Patient Dashboard: `http://localhost/CAPSTONE/patient-dashboard.html`
- API Test: `http://localhost/CAPSTONE/api/test.php`
- Backend Test: `http://localhost/CAPSTONE/test-backend-api.html`

**Laragon Buttons:**
- **Start All** - Start Apache + MySQL
- **Stop All** - Stop services
- **Web** - Open localhost in browser
- **Database** - Open HeidiSQL
- **Terminal** - Open command prompt
- **Root** - Open www folder

---

**Installation Time:** 10-15 minutes
**Difficulty:** Easy ⭐⭐
**Status:** Production-ready ✅

**Good luck!** 🚀
