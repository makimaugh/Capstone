# 🔧 XAMPP Alternatives for Local PHP Testing

## Mga Options para sa Local Backend Testing

---

## Option 1: WAMP (Windows Only) ⭐ RECOMMENDED

### What is WAMP?
- **W**indows **A**pache **M**ySQL **P**HP
- Similar to XAMPP but lighter
- Easier to use
- Better for Windows

### Download & Install
1. **Download:** https://www.wampserver.com/en/
2. **Install:** Run installer (5 minutes)
3. **Start:** Click WAMP icon → Start All Services

### Setup Project
1. Copy `CAPSTONE` folder to: `C:\wamp64\www\CAPSTONE`
2. Open browser: `http://localhost/CAPSTONE/`
3. phpMyAdmin: `http://localhost/phpmyadmin`

### Database Setup
1. Open phpMyAdmin
2. Create database: `ehr_blockchain`
3. Import: `api/database.sql`
4. Update `api/config.php`:
```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'ehr_blockchain');
define('DB_USER', 'root');
define('DB_PASS', '');  // Empty for WAMP
```

**Pros:**
- ✅ Easy to install
- ✅ Lightweight
- ✅ Good for Windows
- ✅ Has phpMyAdmin

**Cons:**
- ❌ Windows only

---

## Option 2: Laragon ⭐⭐ BEST FOR BEGINNERS

### What is Laragon?
- Modern, fast, powerful
- Auto-setup everything
- Beautiful interface
- Supports multiple PHP versions

### Download & Install
1. **Download:** https://laragon.org/download/
2. **Install:** Run installer (3 minutes)
3. **Start:** Click "Start All"

### Setup Project
1. Copy `CAPSTONE` folder to: `C:\laragon\www\CAPSTONE`
2. Laragon auto-creates: `http://capstone.test`
3. Or use: `http://localhost/CAPSTONE/`

### Database Setup
1. Click "Database" button in Laragon
2. Opens HeidiSQL automatically
3. Create database: `ehr_blockchain`
4. Import: `api/database.sql`
5. Update `api/config.php`:
```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'ehr_blockchain');
define('DB_USER', 'root');
define('DB_PASS', '');  // Empty for Laragon
```

**Pros:**
- ✅ Super easy
- ✅ Modern interface
- ✅ Fast
- ✅ Auto-setup
- ✅ Multiple PHP versions

**Cons:**
- ❌ Windows only
- ❌ Larger download

---

## Option 3: PHP Built-in Server + MySQL

### What is it?
- Use PHP's built-in web server
- Install MySQL separately
- More manual but lightweight

### Step 1: Install PHP
1. **Download:** https://windows.php.net/download/
2. **Extract** to: `C:\php`
3. **Add to PATH:**
   - Search "Environment Variables"
   - Edit PATH
   - Add: `C:\php`

### Step 2: Install MySQL
1. **Download:** https://dev.mysql.com/downloads/installer/
2. **Install** MySQL Server
3. **Remember** root password!

### Step 3: Start PHP Server
```bash
cd C:\Users\Arwen.LAPTOP-53O8US2K\Desktop\CAPSTONE2\CAPSTONE
php -S localhost:8080
```

### Step 4: Setup Database
```bash
# Open MySQL command line
mysql -u root -p

# Create database
CREATE DATABASE ehr_blockchain;
USE ehr_blockchain;
SOURCE api/database.sql;
EXIT;
```

### Step 5: Update Config
```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'ehr_blockchain');
define('DB_USER', 'root');
define('DB_PASS', 'your_mysql_password');
```

**Pros:**
- ✅ Lightweight
- ✅ No extra software
- ✅ Learn more about PHP

**Cons:**
- ❌ More manual setup
- ❌ No phpMyAdmin
- ❌ Need to install separately

---

## Option 4: Docker (Advanced)

### What is Docker?
- Containerized environment
- Professional setup
- Same as production

### Setup
1. **Install Docker Desktop:** https://www.docker.com/products/docker-desktop/
2. **Create docker-compose.yml** (I'll create this for you)
3. **Run:** `docker-compose up`

**Pros:**
- ✅ Professional
- ✅ Same as production
- ✅ Isolated environment

**Cons:**
- ❌ Complex for beginners
- ❌ Large download
- ❌ Requires learning Docker

---

## Option 5: Online PHP Hosting (Free)

### What is it?
- Use free online PHP hosting
- No local installation
- Test directly online

### Free Hosting Options:
1. **InfinityFree:** https://infinityfree.net/
2. **000webhost:** https://www.000webhost.com/
3. **AwardSpace:** https://www.awardspace.com/

### Setup
1. Sign up for free account
2. Upload files via FTP
3. Create MySQL database
4. Import `database.sql`
5. Update `config.php`

**Pros:**
- ✅ No installation
- ✅ Test online
- ✅ Free

**Cons:**
- ❌ Slower
- ❌ Limited features
- ❌ Need internet

---

## 🎯 RECOMMENDATION

### For Your Situation:

**Best Choice: Laragon** ⭐⭐⭐
- Easiest to install
- Modern interface
- Auto-setup everything
- Perfect for beginners

**Alternative: WAMP** ⭐⭐
- If Laragon doesn't work
- Lighter weight
- Still easy

**Last Resort: Mock Backend** ⭐
- Already working!
- No installation
- Good for testing
- Use what you have now

---

## 📥 Quick Install Guide - Laragon

### 5-Minute Setup:

1. **Download Laragon**
   - Go to: https://laragon.org/download/
   - Download: Laragon Full (includes everything)
   - Size: ~200MB

2. **Install**
   - Run installer
   - Click "Next" until done
   - Takes 3 minutes

3. **Start Laragon**
   - Open Laragon
   - Click "Start All"
   - Wait for green lights

4. **Copy Project**
   - Copy `CAPSTONE` folder
   - Paste to: `C:\laragon\www\`

5. **Setup Database**
   - Click "Database" in Laragon
   - Create database: `ehr_blockchain`
   - Import: `api/database.sql`

6. **Update Config**
   - Edit `api/config.php`
   - Set password to empty: `''`

7. **Test!**
   - Open: `http://localhost/CAPSTONE/`
   - Test API: `http://localhost/CAPSTONE/api/test.php`

**DONE! 5 minutes total!**

---

## 🔄 Switching from Mock to Real Backend

### After installing Laragon/WAMP:

1. **Update `js/api-client.js`:**
```javascript
// Change this line:
this.useMockBackend = true;

// To this:
this.useMockBackend = false;
```

2. **Test:**
```
http://localhost/CAPSTONE/test-backend-api.html
```

3. **All done!** Now using real PHP backend!

---

## 💡 My Recommendation

**Para sa inyo, gamitin niyo:**

### **Option 1: Laragon (5 minutes)**
- Download: https://laragon.org/download/
- Install and start
- Copy project to `C:\laragon\www\`
- Setup database
- Test!

### **Option 2: Keep Mock Backend**
- Already working!
- No installation
- Good enough for testing
- Deploy to Hostinger later

**Ano ang gusto ninyo?**
- A) Install Laragon (5 min setup)
- B) Install WAMP (10 min setup)
- C) Keep using Mock Backend (0 min setup)

---

## 📊 Comparison Table

| Feature | Laragon | WAMP | PHP+MySQL | Mock Backend |
|---------|---------|------|-----------|--------------|
| Install Time | 5 min | 10 min | 20 min | 0 min ✅ |
| Ease of Use | ⭐⭐⭐ | ⭐⭐ | ⭐ | ⭐⭐⭐ |
| Real Database | ✅ | ✅ | ✅ | ❌ |
| phpMyAdmin | ✅ | ✅ | ❌ | ❌ |
| Production-like | ✅ | ✅ | ✅ | ❌ |
| Works Now | ❌ | ❌ | ❌ | ✅ |

---

## 🎯 Final Recommendation

**For quick testing:** Use Mock Backend (already working!)
**For real testing:** Install Laragon (5 minutes)
**For deployment:** Use Hostinger (when ready)

**Ano ang gusto ninyo gawin?**
