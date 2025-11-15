# 🖥️ Local Testing Setup Guide

## Para Ma-test ang Backend Locally (Before Hostinger)

---

## Option 1: XAMPP (Recommended - Easiest!)

### Step 1: Download XAMPP
1. Go to: https://www.apachefriends.org/download.html
2. Download **XAMPP for Windows** (PHP 7.4 or 8.0)
3. Install XAMPP (default location: `C:\xampp`)

### Step 2: Setup Project
1. Copy your entire `CAPSTONE` folder to:
   ```
   C:\xampp\htdocs\CAPSTONE
   ```

2. Your structure should be:
   ```
   C:\xampp\htdocs\CAPSTONE\
   ├── api/
   ├── js/
   ├── css/
   ├── index.html
   └── [other files]
   ```

### Step 3: Start XAMPP
1. Open **XAMPP Control Panel**
2. Click **Start** on:
   - ✅ Apache (for PHP)
   - ✅ MySQL (for database)

### Step 4: Create Database
1. Open browser: http://localhost/phpmyadmin
2. Click **New** (left sidebar)
3. Database name: `ehr_blockchain`
4. Click **Create**
5. Click **Import** tab
6. Choose file: `C:\xampp\htdocs\CAPSTONE\api\database.sql`
7. Click **Go**

### Step 5: Configure Database
1. Open: `C:\xampp\htdocs\CAPSTONE\api\config.php`
2. Update these lines:
```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'ehr_blockchain');
define('DB_USER', 'root');           // Default XAMPP user
define('DB_PASS', '');               // Default XAMPP password (empty)
```

### Step 6: Test!
1. Open browser: http://localhost/CAPSTONE/
2. Test API: http://localhost/CAPSTONE/api/test.php
3. Should see: `{"success":true,"message":"API is working"}`

### Step 7: Run Tests
1. Open: http://localhost/CAPSTONE/test-backend-api.html
2. Update API URL to: `/CAPSTONE/api`
3. Click "Run All Tests"

---

## Option 2: PHP Built-in Server (Simpler but Limited)

### Step 1: Install PHP
1. Download PHP: https://windows.php.net/download/
2. Extract to: `C:\php`
3. Add to PATH:
   - Search "Environment Variables"
   - Edit PATH
   - Add: `C:\php`

### Step 2: Install MySQL
1. Download MySQL: https://dev.mysql.com/downloads/installer/
2. Install MySQL Server
3. Remember your root password!

### Step 3: Start PHP Server
```bash
cd C:\Users\Arwen.LAPTOP-53O8US2K\Desktop\CAPSTONE2\CAPSTONE
php -S localhost:8080
```

### Step 4: Create Database
```bash
mysql -u root -p
CREATE DATABASE ehr_blockchain;
USE ehr_blockchain;
SOURCE api/database.sql;
EXIT;
```

### Step 5: Configure
Edit `api/config.php`:
```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'ehr_blockchain');
define('DB_USER', 'root');
define('DB_PASS', 'your_mysql_password');
```

### Step 6: Test
- Open: http://localhost:8080/
- Test API: http://localhost:8080/api/test.php

---

## Option 3: Use Existing Python Server + Mock Backend

### Kung ayaw niyo mag-install ng PHP, pwede natin i-mock ang backend!

Let me create a mock backend that works with your current Python server...

---

## 🎯 Recommended: XAMPP

**Why XAMPP?**
- ✅ Easiest to install
- ✅ Includes PHP + MySQL
- ✅ Has phpMyAdmin (visual database tool)
- ✅ One-click start/stop
- ✅ Same environment as Hostinger

**Installation Time:** 10 minutes
**Setup Time:** 5 minutes
**Total:** 15 minutes to start testing!

---

## 🧪 After Setup, Test These:

### 1. API Health
```
http://localhost/CAPSTONE/api/test.php
```

### 2. Registration
```
http://localhost/CAPSTONE/register.html
```

### 3. Login
```
http://localhost/CAPSTONE/index.html
```

### 4. Patient Dashboard
```
http://localhost/CAPSTONE/patient-dashboard.html
```

### 5. Complete Testing Suite
```
http://localhost/CAPSTONE/test-backend-api.html
```

---

## 🐛 Troubleshooting

### Problem: "Port 80 already in use"
**Solution:** 
- Stop Skype or other apps using port 80
- Or change Apache port in XAMPP config

### Problem: "Access denied for user 'root'"
**Solution:**
- Check password in `config.php`
- Default XAMPP password is empty: `''`

### Problem: "Database connection failed"
**Solution:**
- Make sure MySQL is running in XAMPP
- Check database name is correct
- Verify credentials in `config.php`

### Problem: "404 Not Found"
**Solution:**
- Make sure files are in `C:\xampp\htdocs\CAPSTONE`
- Check Apache is running
- Use correct URL: `http://localhost/CAPSTONE/`

---

## 📊 What You Can Test Locally

### ✅ Full Backend Testing:
- User registration
- User login
- Record upload
- Access requests
- Permission management
- Audit logs
- Cross-device sync (open 2 browsers)

### ✅ Database Testing:
- View data in phpMyAdmin
- Check if records are saved
- Verify relationships
- Test queries

### ✅ Integration Testing:
- Patient uploads → Doctor sees
- Doctor requests → Patient sees
- Patient approves → Permission created
- All actions logged in audit

---

## 🎯 Quick Start (5 Minutes)

1. **Install XAMPP** (5 min)
2. **Copy files** to `htdocs` (1 min)
3. **Start Apache + MySQL** (30 sec)
4. **Create database** (2 min)
5. **Update config.php** (1 min)
6. **Test!** (30 sec)

**Total: ~10 minutes to full local testing!**

---

## 💡 Alternative: Mock Backend (No Installation)

Kung ayaw niyo talaga mag-install, I can create a JavaScript mock backend that simulates the PHP API using localStorage. It won't be as realistic but you can test the workflows.

**Gusto niyo ba:**
- **A) Install XAMPP** (recommended, 15 min setup)
- **B) Create Mock Backend** (no installation, limited testing)

**Ano ang gusto ninyo?**
