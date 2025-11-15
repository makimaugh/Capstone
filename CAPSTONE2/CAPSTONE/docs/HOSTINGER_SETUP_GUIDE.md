# 🚀 Hostinger Deployment Guide

## Complete Setup Instructions for EHR Blockchain System

---

## 📋 Prerequisites

1. **Hostinger Account** with:
   - PHP support (7.4 or higher)
   - MySQL database
   - File Manager or FTP access

2. **Your Project Files** ready to upload

---

## 🗄️ Step 1: Setup MySQL Database

### 1.1 Create Database in Hostinger

1. Login to **Hostinger Control Panel**
2. Go to **Databases** → **MySQL Databases**
3. Click **Create New Database**
4. Database name: `ehr_blockchain` (or any name you prefer)
5. Create database user and password
6. **Save these credentials!** You'll need them later

### 1.2 Import Database Schema

1. Go to **phpMyAdmin** (in Hostinger control panel)
2. Select your database (`ehr_blockchain`)
3. Click **Import** tab
4. Upload the file: `api/database.sql`
5. Click **Go** to execute
6. ✅ Tables created!

---

## 📁 Step 2: Upload Files to Hostinger

### 2.1 Using File Manager

1. Go to **File Manager** in Hostinger
2. Navigate to `public_html` folder
3. Upload ALL project files:
   ```
   public_html/
   ├── api/
   │   ├── config.php
   │   ├── auth.php
   │   ├── records.php
   │   ├── requests.php
   │   └── permissions.php
   ├── css/
   ├── js/
   ├── index.html
   ├── patient-dashboard.html
   ├── doctor-dashboard.html
   └── staff-dashboard.html
   ```

### 2.2 Set File Permissions

1. Right-click on `api` folder
2. Set permissions to **755**
3. For PHP files inside `api/`, set to **644**

---

## ⚙️ Step 3: Configure Database Connection

### 3.1 Edit api/config.php

1. Open `api/config.php` in File Manager
2. Update these lines with YOUR database credentials:

```php
define('DB_HOST', 'localhost');  // Usually 'localhost'
define('DB_NAME', 'ehr_blockchain');  // Your database name
define('DB_USER', 'your_db_username');  // From Step 1.1
define('DB_PASS', 'your_db_password');  // From Step 1.1
```

3. Save the file

---

## 🔧 Step 4: Configure API Client

### 4.1 Update js/api-client.js

1. Open `js/api-client.js`
2. Find this line:
```javascript
this.baseURL = window.location.origin + '/api';
```

3. For production, update to:
```javascript
this.baseURL = 'https://yourdomain.com/api';
```

4. Replace `yourdomain.com` with your actual Hostinger domain

---

## 🧪 Step 5: Test the Setup

### 5.1 Test Database Connection

1. Visit: `https://yourdomain.com/api/test.php`
2. Should see: `{"success":true,"message":"API is working"}`

### 5.2 Test Registration

1. Visit: `https://yourdomain.com/register.html`
2. Register a new account
3. Check if it saves to database

### 5.3 Test Login

1. Visit: `https://yourdomain.com/`
2. Login with your credentials
3. Should redirect to dashboard

### 5.4 Test Complete Workflow

**Patient Upload:**
1. Login as patient
2. Upload a medical record
3. Check database - record should be saved

**Doctor Request:**
1. Login as doctor
2. Request access to patient
3. Check database - request should be saved

**Patient Approve:**
1. Login as patient
2. See doctor's request
3. Approve it
4. Check database - permission created

---

## 🔄 Step 6: Enable Real-Time Updates

The system now uses **database polling** for real-time updates:

- Auto-refreshes every 10 seconds
- Shows new requests immediately
- Works across different devices/browsers

No additional configuration needed!

---

## 🛠️ Troubleshooting

### Problem: "Database connection failed"
**Solution:**
- Check database credentials in `api/config.php`
- Verify database exists in phpMyAdmin
- Check if database user has proper permissions

### Problem: "API not available"
**Solution:**
- Check if PHP files are uploaded correctly
- Verify file permissions (755 for folders, 644 for files)
- Check PHP error logs in Hostinger control panel

### Problem: "CORS error"
**Solution:**
- Already handled in `config.php`
- If still occurs, contact Hostinger support

### Problem: "Records not showing"
**Solution:**
- Check browser console for errors
- Verify API endpoint URLs are correct
- Check database for actual data

---

## 📊 Database Management

### View Data in phpMyAdmin

1. Go to phpMyAdmin
2. Select `ehr_blockchain` database
3. Click on tables to view data:
   - `users` - All registered users
   - `medical_records` - Uploaded records
   - `access_requests` - Access requests
   - `permissions` - Granted permissions
   - `audit_logs` - All activities

### Backup Database

1. Go to phpMyAdmin
2. Select database
3. Click **Export**
4. Choose **Quick** export
5. Download SQL file

---

## 🔐 Security Recommendations

1. **Change Default Passwords**
   - Update demo user passwords in database

2. **Enable HTTPS**
   - Hostinger provides free SSL
   - Enable it in control panel

3. **Secure API**
   - Add authentication tokens
   - Implement rate limiting

4. **Regular Backups**
   - Backup database weekly
   - Backup files monthly

---

## 📱 Mobile Compatibility

The system is already mobile-responsive!
- Works on phones and tablets
- Touch-friendly interface
- Responsive design

---

## 🎯 Production Checklist

Before going live:

- [ ] Database created and configured
- [ ] All files uploaded to Hostinger
- [ ] Database credentials updated in config.php
- [ ] API endpoints tested
- [ ] SSL certificate enabled
- [ ] Demo users removed/passwords changed
- [ ] Backup system in place
- [ ] Error logging configured

---

## 📞 Support

If you encounter issues:

1. Check Hostinger documentation
2. Review error logs in control panel
3. Test API endpoints individually
4. Check database connections

---

## 🎉 You're Done!

Your EHR Blockchain System is now ready for production on Hostinger!

**Live URL:** https://yourdomain.com

**Features Working:**
✅ User registration and login
✅ Medical record upload (IPFS + Blockchain)
✅ Access request system
✅ Permission management
✅ Real-time updates via database
✅ Audit logging
✅ AES-128 encryption
✅ Cross-device synchronization

---

**Version:** 2.0.0 (Production Ready)
**Platform:** Hostinger Shared Hosting
**Database:** MySQL
**Backend:** PHP 7.4+
**Frontend:** HTML5, CSS3, JavaScript ES6+
