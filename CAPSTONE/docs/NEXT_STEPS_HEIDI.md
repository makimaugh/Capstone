# 🎯 Next Steps - Create Database in HeidiSQL

## ✅ Success! MySQL Connected!

You can see:
- HeidiSQL main window is open
- Left sidebar shows "mysql" database
- Bottom shows: "Connected: MySQL 8.4.3"
- Status: "Idle" ✅

---

## 📋 What to Do Next (5 Steps)

### **STEP 1: Create New Database**

**Action:**
1. Look at LEFT SIDEBAR
2. Find "mysql" (the database currently shown)
3. **RIGHT-CLICK** on "mysql"
4. Select **"Create new"** → **"Database"**

**Visual:**
```
LEFT SIDEBAR:
┌─────────────────┐
│ ▼ mysql         │ ← Right-click HERE!
│   ├─ columns_...│
│   ├─ component  │
│   ├─ db         │
│   └─ ...        │
└─────────────────┘
```

---

### **STEP 2: Name the Database**

**A dialog will appear:**
```
┌──────────────────────────┐
│ Create Database          │
├──────────────────────────┤
│ Name: [____________]     │ ← Type: ehr_blockchain
│                          │
│ Collation: utf8mb4_...   │ ← Leave default
│                          │
│ [OK] [Cancel]            │ ← Click OK
└──────────────────────────┘
```

**Type exactly:** `ehr_blockchain`

**Then click:** OK

---

### **STEP 3: Select Your New Database**

**After creating:**
1. Look at left sidebar
2. You'll see **"ehr_blockchain"** listed
3. **CLICK** on it to select it
4. It should be highlighted/selected

**Important:** Must select it before importing!

---

### **STEP 4: Import Database Schema**

**Now import the tables:**

1. **Go to menu bar** (top of window)
2. Click **"File"** menu
3. Select **"Run SQL file..."**
4. **Browse** to: `C:\laragon\www\CAPSTONE\api\database.sql`
5. Click **"Open"**
6. Click **"Execute"** button (or press F9)

**Visual:**
```
Menu Bar:
File → Run SQL file... → Browse → database.sql → Open → Execute
```

---

### **STEP 5: Verify Tables Created**

**Check if it worked:**

1. Look at left sidebar
2. Click on **"ehr_blockchain"** to expand it
3. You should see **5 tables**:
   - ✅ access_requests
   - ✅ audit_logs
   - ✅ medical_records
   - ✅ permissions
   - ✅ users

**Success message:**
- Bottom of window shows: "Query executed successfully"
- Or: "5 rows affected" or similar

---

## 🎯 Quick Summary

**Do these 5 things:**

1. ✅ Right-click "mysql" → Create new → Database
2. ✅ Name: `ehr_blockchain` → OK
3. ✅ Click on `ehr_blockchain` to select it
4. ✅ File → Run SQL file → Browse → database.sql → Execute
5. ✅ Verify 5 tables created

**Time:** 2-3 minutes

---

## 🔍 Troubleshooting

### **Problem: Can't find "Create new"**
**Solution:**
- Make sure you RIGHT-CLICK (not left-click)
- Click on "mysql" or "Laragon.MySQL" in left sidebar
- Menu should appear

### **Problem: Can't find database.sql**
**Solution:**
- File should be at: `C:\laragon\www\CAPSTONE\api\database.sql`
- If not there, copy CAPSTONE folder to C:\laragon\www\ again

### **Problem: Import failed**
**Solution:**
- Make sure you SELECTED "ehr_blockchain" first (click on it)
- Then run the SQL file
- Check error message for details

### **Problem: Tables not showing**
**Solution:**
- Click the refresh button (circular arrow icon)
- Or right-click "ehr_blockchain" → Refresh
- Or close and reopen HeidiSQL

---

## ✅ Success Indicators

**You'll know it worked when:**

1. **Database created:**
   - See "ehr_blockchain" in left sidebar ✅

2. **Tables created:**
   - Expand "ehr_blockchain"
   - See 5 tables listed ✅

3. **No errors:**
   - "Query executed successfully" message ✅
   - No red error messages ✅

4. **Can browse data:**
   - Click on "users" table
   - See columns: id, email, password_hash, name, role ✅

---

## 📋 After Database Setup

**Once database is created, you need to:**

1. **Update config.php**
   - Open: `C:\laragon\www\CAPSTONE\api\config.php`
   - Verify: DB_NAME = 'ehr_blockchain'
   - Verify: DB_USER = 'root'
   - Verify: DB_PASS = '' (empty)

2. **Update api-client.js**
   - Open: `C:\laragon\www\CAPSTONE\js\api-client.js`
   - Change: `useMockBackend = true`
   - To: `useMockBackend = false`

3. **Test the API**
   - Open browser: `http://localhost/CAPSTONE/api/test.php`
   - Should see: "API is working" ✅

4. **Test the system**
   - Open: `http://localhost/CAPSTONE/`
   - Try registering a user
   - Try logging in
   - Upload a record

---

## 🎉 You're Almost Done!

**Current progress:**
- ✅ Laragon installed
- ✅ MySQL running
- ✅ HeidiSQL connected
- ⏳ Create database (next!)
- ⏳ Import schema
- ⏳ Update config
- ⏳ Test system

**Only 5 more steps to go!**

---

## 📞 Quick Reference

**What to do RIGHT NOW:**

1. Right-click "mysql" in left sidebar
2. Create new → Database
3. Name: ehr_blockchain
4. Click OK
5. Select ehr_blockchain
6. File → Run SQL file
7. Browse to database.sql
8. Execute (F9)
9. Verify 5 tables

**Then continue with:**
- Update config.php
- Update api-client.js
- Test system

---

**Time to complete:** 5-10 minutes
**Difficulty:** Easy ⭐
**Status:** Almost there! 🚀

**Let's do this!** 💪
