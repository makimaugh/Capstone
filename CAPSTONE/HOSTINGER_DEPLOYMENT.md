# 🚀 Hostinger Deployment Checklist

## ✅ Pre-Deployment Checklist

### 1. Files Updated for Production:
- [x] `api/auth.php` - Added update_profile, forgot_password, reset_password endpoints
- [x] `api/database.sql` - Added password_resets table
- [x] `js/register.js` - Sends plain password to API (backend hashes)
- [x] `js/login.js` - Sends plain password to API (backend verifies)
- [x] `js/staff-dashboard-blockchain.js` - Profile updates save to API
- [x] `js/forgot-password.js` - Password reset functionality
- [x] `forgot-password.html` - Password reset page

### 2. Features Implemented:
- [x] Registration with bcrypt password hashing (backend)
- [x] Login with password_verify (backend)
- [x] Staff profile edit with API integration
- [x] Forgot password with verification code
- [x] Password reset functionality
- [x] Medical records upload (IPFS + AES-128)
- [x] Download & decrypt from IPFS
- [x] Delete record (soft delete with audit)
- [x] Request patient access (doctor/staff)
- [x] Grant/revoke access

### 3. Database Tables Required:
- [x] users
- [x] medical_records
- [x] access_requests
- [x] permissions
- [x] audit_logs
- [x] password_resets (NEW)

## 📋 Deployment Steps

### Step 1: Hostinger Database Setup

1. **Login to Hostinger Control Panel**
2. **Create MySQL Database:**
   - Go to: Databases → MySQL Databases
   - Database name: `u123456789_ehr` (or your preference)
   - Create username and password
   - **SAVE CREDENTIALS!**

3. **Import Database Schema:**
   - Go to phpMyAdmin
   - Select your database
   - Click "Import" tab
   - Upload: `api/database.sql`
   - Click "Go"
   - ✅ All tables created!

### Step 2: Update Configuration Files

#### 2.1 Update `api/config.php`

Replace with your Hostinger credentials:

```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'u123456789_ehr');  // Your database name
define('DB_USER', 'u123456789_user'); // Your database username
define('DB_PASS', 'your_password_here'); // Your database password
```

#### 2.2 Update API Base URL (if needed)

If your domain is different from the file location, update `js/api-client.js`:

```javascript
this.baseURL = 'https://yourdomain.com/api';
```

For most Hostinger setups, the default should work:
```javascript
this.baseURL = window.location.origin + '/api';
```

### Step 3: Upload Files to Hostinger

#### Using File Manager:

1. Go to: File Manager in Hostinger
2. Navigate to: `public_html`
3. Upload ALL files maintaining structure:

```
public_html/
├── api/
│   ├── config.php (UPDATE CREDENTIALS!)
│   ├── auth.php
│   ├── records.php
│   ├── requests.php
│   ├── permissions.php
│   └── audit.php
├── css/
│   ├── style.css
│   └── dashboard.css
├── js/
│   ├── login.js
│   ├── register.js
│   ├── patient-dashboard.js
│   ├── doctor-dashboard-blockchain.js
│   ├── staff-dashboard-blockchain.js
│   ├── forgot-password.js
│   ├── blockchain.js
│   ├── encryption.js
│   ├── ipfs.js
│   └── ... (all other JS files)
├── index.html
├── register.html
├── forgot-password.html
├── patient-dashboard.html
├── doctor-dashboard.html
└── staff-dashboard.html
```

#### Using FTP (Alternative):

1. Use FileZilla or similar FTP client
2. Host: ftp.yourdomain.com
3. Username: Your Hostinger FTP username
4. Password: Your Hostinger FTP password
5. Upload all files to `public_html`

### Step 4: Set File Permissions

1. Right-click `api` folder → Permissions → **755**
2. For each PHP file in `api/` → Permissions → **644**
3. For `public_html` → Permissions → **755**

### Step 5: Enable SSL Certificate

1. Go to: Hostinger Control Panel → SSL
2. Enable **Free SSL Certificate**
3. Wait 5-10 minutes for activation
4. Your site will be accessible via `https://`

### Step 6: Test the Deployment

#### 6.1 Test Database Connection
Visit: `https://yourdomain.com/api/test.php`
Expected: `{"success":true,"message":"API is working"}`

#### 6.2 Test Registration
1. Visit: `https://yourdomain.com/register.html`
2. Register a new account
3. Check phpMyAdmin - user should appear in `users` table

#### 6.3 Test Login
1. Visit: `https://yourdomain.com/`
2. Login with registered credentials
3. Should redirect to appropriate dashboard

#### 6.4 Test Password Reset
1. Visit: `https://yourdomain.com/forgot-password.html`
2. Enter email
3. Get verification code
4. Reset password
5. Login with new password

#### 6.5 Test Medical Records
1. Login as patient
2. Upload a medical record
3. Check database - record should be in `medical_records` table
4. Download and decrypt the record

#### 6.6 Test Access Requests
1. Login as doctor/staff
2. Request access to patient
3. Check database - request in `access_requests` table
4. Login as patient
5. Approve request
6. Check database - permission in `permissions` table

## 🔧 Configuration for Production

### Update API URLs

If deploying to subdomain or different path, update these files:

**js/api-client.js:**
```javascript
this.baseURL = 'https://ehr.yourdomain.com/api';
```

**All dashboard JS files:**
```javascript
const API_BASE = 'https://ehr.yourdomain.com/api';
```

### Environment Variables

Create `.htaccess` in root for security:

```apache
# Prevent directory listing
Options -Indexes

# Protect sensitive files
<FilesMatch "\.(sql|md|json|log)$">
    Order allow,deny
    Deny from all
</FilesMatch>

# Enable CORS (if needed)
Header set Access-Control-Allow-Origin "*"
Header set Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS"
Header set Access-Control-Allow-Headers "Content-Type, Authorization"
```

## 🔐 Security Recommendations

### 1. Remove Demo Data
After testing, remove demo users:
```sql
DELETE FROM users WHERE email IN ('patient@test.com', 'doctor@test.com', 'staff@test.com');
```

### 2. Update Demo Passwords
Change all default passwords in production

### 3. Enable Rate Limiting
Add to `api/config.php`:
```php
// Rate limiting (simple implementation)
session_start();
if (!isset($_SESSION['api_calls'])) {
    $_SESSION['api_calls'] = 0;
    $_SESSION['api_reset'] = time() + 60;
}
if (time() > $_SESSION['api_reset']) {
    $_SESSION['api_calls'] = 0;
    $_SESSION['api_reset'] = time() + 60;
}
$_SESSION['api_calls']++;
if ($_SESSION['api_calls'] > 100) {
    http_response_code(429);
    die(json_encode(['error' => 'Too many requests']));
}
```

### 4. Secure API Keys
- Store Pinata JWT in environment variables
- Never commit API keys to git
- Use `.env` file (not tracked in git)

## 📊 Database Backup

### Automatic Backups (Hostinger):
1. Go to: Backups in Control Panel
2. Enable automatic backups
3. Set frequency: Daily

### Manual Backup:
1. Go to phpMyAdmin
2. Select database
3. Click "Export"
4. Choose "Quick" method
5. Download SQL file
6. Store securely

## 🌐 Domain Configuration

### Custom Domain:
1. Point domain to Hostinger nameservers
2. Wait for DNS propagation (24-48 hours)
3. Enable SSL for custom domain
4. Update API URLs in code

### Subdomain:
1. Create subdomain in Hostinger
2. Point to `public_html` or subfolder
3. Enable SSL
4. Update API URLs

## 📱 Mobile Optimization

Already implemented:
- ✅ Responsive design
- ✅ Touch-friendly interface
- ✅ Mobile navigation
- ✅ Optimized for all screen sizes

## 🧪 Production Testing Checklist

After deployment, test:

- [ ] User registration (all roles)
- [ ] User login (all roles)
- [ ] Password reset flow
- [ ] Profile editing (staff)
- [ ] Medical record upload
- [ ] Medical record download/decrypt
- [ ] Record deletion
- [ ] Access request (doctor/staff)
- [ ] Access approval (patient)
- [ ] Access revocation
- [ ] Audit log viewing
- [ ] IPFS integration
- [ ] Blockchain logging
- [ ] Mobile responsiveness
- [ ] SSL certificate
- [ ] Database connections
- [ ] Error handling

## 🚨 Troubleshooting

### "Database connection failed"
- Check credentials in `api/config.php`
- Verify database exists in phpMyAdmin
- Check user permissions

### "API not available"
- Check file permissions (755/644)
- Verify PHP version (7.4+)
- Check error logs in Hostinger

### "CORS errors"
- Add CORS headers in `api/config.php`
- Check `.htaccess` configuration

### "IPFS upload fails"
- Verify Pinata JWT is valid
- Check network connectivity
- Review browser console for errors

## 📞 Support Resources

- **Hostinger Support:** https://www.hostinger.com/support
- **Documentation:** Check `/docs` folder
- **Error Logs:** Hostinger Control Panel → Error Logs

## 🎉 Go Live!

Once all tests pass:

1. ✅ Remove demo data
2. ✅ Update passwords
3. ✅ Enable SSL
4. ✅ Configure backups
5. ✅ Monitor error logs
6. ✅ Test all features
7. ✅ Announce to users!

**Your EHR System is now LIVE on Hostinger! 🚀**

---

**Production URL:** https://yourdomain.com
**Admin Panel:** https://yourdomain.com/admin (if created)
**API Endpoint:** https://yourdomain.com/api
**phpMyAdmin:** Via Hostinger Control Panel

**Version:** 3.0.0 (Production)
**Last Updated:** 2024
