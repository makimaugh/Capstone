# 🔧 Alternative: Create Database Using SQL Query

## Problem: Can't Right-Click to Create Database

If "Create new" → "Database" is not available or grayed out, use this method instead!

---

## ✅ Solution: Use SQL Query (30 seconds)

### **Method 1: SQL Query Tab**

**STEP 1: Open Query Tab**
1. Look at the top of HeidiSQL window
2. Find the **"Query"** tab (next to "Database: mysql")
3. Click on it
4. A blank SQL editor will appear

**STEP 2: Type SQL Command**
In the SQL editor, type:
```sql
CREATE DATABASE ehr_blockchain;
```

**STEP 3: Execute**
1. Click the **green "Execute" button** (▶️ play icon)
2. Or press **F9** on keyboard
3. Or press **Ctrl + F9**

**STEP 4: Verify**
1. Look at left sidebar
2. Click the **refresh button** (circular arrow icon)
3. You should see **"ehr_blockchain"** listed!

---

### **Method 2: SQL Command Line**

**If Query tab doesn't work, use this:**

**STEP 1: Type in SQL Box**
1. Look at the BOTTOM of HeidiSQL window
2. Find the SQL command box (where you can type)
3. Type: `CREATE DATABASE ehr_blockchain;`
4. Press **Enter**

**STEP 2: Refresh**
1. Right-click on "mysql" in left sidebar
2. Select "Refresh"
3. Or click refresh button (circular arrow)

---

## 📋 Complete Steps with SQL

### **Full Process:**

**1. Create Database**
```sql
CREATE DATABASE ehr_blockchain;
```
Execute (F9)

**2. Select Database**
```sql
USE ehr_blockchain;
```
Execute (F9)

**3. Import Schema**
Now you can import the SQL file:
- File → Run SQL file...
- Browse to: `C:\laragon\www\CAPSTONE\api\database.sql`
- Click Execute

**OR continue with SQL commands:**

**4. Create Tables Manually**
Copy and paste from `database.sql` file:
- Open: `C:\laragon\www\CAPSTONE\api\database.sql` in Notepad
- Copy all content
- Paste in HeidiSQL Query tab
- Execute (F9)

---

## 🎯 Quick Method (Copy-Paste)

**Just copy this entire block and execute:**

```sql
-- Create database
CREATE DATABASE IF NOT EXISTS ehr_blockchain;

-- Use database
USE ehr_blockchain;

-- Create users table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role ENUM('patient', 'doctor', 'staff') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create medical_records table
CREATE TABLE medical_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    record_id VARCHAR(255) UNIQUE NOT NULL,
    owner_email VARCHAR(255) NOT NULL,
    owner_name VARCHAR(255) NOT NULL,
    title VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL,
    description TEXT,
    ipfs_hash VARCHAR(255) NOT NULL,
    encryption_algorithm VARCHAR(50) DEFAULT 'AES-128-GCM',
    size VARCHAR(50),
    tx_hash VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_email) REFERENCES users(email) ON DELETE CASCADE
);

-- Create access_requests table
CREATE TABLE access_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    request_id VARCHAR(255) UNIQUE NOT NULL,
    requester_email VARCHAR(255) NOT NULL,
    requester_name VARCHAR(255) NOT NULL,
    requester_role ENUM('doctor', 'staff') NOT NULL,
    patient_email VARCHAR(255) NOT NULL,
    reason TEXT NOT NULL,
    status ENUM('pending', 'approved', 'denied') DEFAULT 'pending',
    duration INT DEFAULT 30,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (requester_email) REFERENCES users(email) ON DELETE CASCADE,
    FOREIGN KEY (patient_email) REFERENCES users(email) ON DELETE CASCADE
);

-- Create permissions table
CREATE TABLE permissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_email VARCHAR(255) NOT NULL,
    user_email VARCHAR(255) NOT NULL,
    user_name VARCHAR(255) NOT NULL,
    user_role ENUM('doctor', 'staff') NOT NULL,
    status ENUM('active', 'revoked', 'expired') DEFAULT 'active',
    granted_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expiry_date TIMESTAMP NULL,
    FOREIGN KEY (patient_email) REFERENCES users(email) ON DELETE CASCADE,
    FOREIGN KEY (user_email) REFERENCES users(email) ON DELETE CASCADE,
    UNIQUE KEY unique_permission (patient_email, user_email)
);

-- Create audit_logs table
CREATE TABLE audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    actor_email VARCHAR(255) NOT NULL,
    action VARCHAR(100) NOT NULL,
    details TEXT,
    ip_address VARCHAR(45),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (actor_email) REFERENCES users(email) ON DELETE CASCADE
);

-- Show tables to verify
SHOW TABLES;
```

**Steps:**
1. Copy the entire SQL above
2. Paste in HeidiSQL Query tab
3. Press F9 to execute
4. Should see "5 tables" at the end!

---

## 🔍 Troubleshooting

### **Problem: "Query tab not found"**
**Solution:**
- Look for tabs at top: "Database: mysql" | "Query" | ...
- Click "Query" tab
- If not there, go to: Menu → Tools → Query tab

### **Problem: "Execute button not found"**
**Solution:**
- Look for green play button (▶️) in toolbar
- Or press F9 on keyboard
- Or press Ctrl + F9

### **Problem: "Access denied"**
**Solution:**
- Make sure you're connected as "root"
- Password should be empty
- Reconnect if needed

### **Problem: "Database already exists"**
**Solution:**
- That's OK! It means it worked before
- Just continue with: `USE ehr_blockchain;`
- Then import tables

---

## ✅ Success Indicators

**You'll know it worked when:**

1. **No error messages** ✅
2. **See "Query OK" or "5 rows affected"** ✅
3. **Left sidebar shows "ehr_blockchain"** ✅
4. **Can expand it to see 5 tables** ✅

---

## 📋 After Creating Database

**Once database is created:**

1. **Verify tables:**
   - Click on "ehr_blockchain" in left sidebar
   - Expand it
   - Should see 5 tables

2. **Update config.php:**
   - Open: `C:\laragon\www\CAPSTONE\api\config.php`
   - Verify settings are correct

3. **Update api-client.js:**
   - Open: `C:\laragon\www\CAPSTONE\js\api-client.js`
   - Change: `useMockBackend = false`

4. **Test:**
   - Browser: `http://localhost/CAPSTONE/api/test.php`

---

## 🎯 What to Do NOW

**Choose one method:**

**Method A: SQL Query (Recommended)**
1. Click "Query" tab in HeidiSQL
2. Copy the big SQL block above
3. Paste it
4. Press F9
5. Done! ✅

**Method B: Import File**
1. Type: `CREATE DATABASE ehr_blockchain;`
2. Press F9
3. Type: `USE ehr_blockchain;`
4. Press F9
5. File → Run SQL file → database.sql
6. Execute

**Time:** 1-2 minutes

---

## 💡 Why This Happens

**"Create new" might be grayed out because:**
- You're viewing a system database (mysql)
- Need admin privileges
- HeidiSQL version issue
- Connection permissions

**SQL method works because:**
- Direct SQL commands
- Bypasses UI limitations
- Always works
- Professional method

---

**This is actually the BETTER method!** 
**Professional developers use SQL commands!** 💪

**Try it now!** Copy the SQL block and execute it! 🚀
