# 🗄️ HeidiSQL Setup - Create Database

## Ano ang Nakita Mo?

HeidiSQL Session Manager with:
- Session name: Laragon.MySQL
- Host: 127.0.0.1
- User: root
- Password: (empty)
- Port: 3306

## ✅ Step-by-Step Instructions

### **Step 1: Click "Open"**
```
1. Verify settings:
   ✅ User: root
   ✅ Password: (empty/blank)
   ✅ Port: 3306
   
2. Click "Open" button (bottom right)
3. HeidiSQL will connect to MySQL
```

### **Step 2: Create Database**
```
After clicking "Open", HeidiSQL main window opens:

1. Look at LEFT SIDEBAR
2. You'll see "Laragon.MySQL" or "Unnamed"
3. RIGHT-CLICK on it
4. Select "Create new" → "Database"
```

### **Step 3: Name the Database**
```
A dialog box appears:

1. Database name: ehr_blockchain
2. Collation: utf8mb4_general_ci (default is OK)
3. Click "OK"
```

### **Step 4: Import Database Schema**
```
Now import the tables:

1. Click on "ehr_blockchain" in left sidebar (to select it)
2. Go to menu: File → Run SQL file...
3. Browse to: C:\laragon\www\CAPSTONE\api\database.sql
4. Click "Open"
5. Click "Execute" button (or press F9)
6. Wait for "Query executed successfully" message
```

### **Step 5: Verify Tables Created**
```
Check if tables were created:

1. Click on "ehr_blockchain" in left sidebar
2. Expand it (click the + or arrow)
3. You should see 5 tables:
   ✅ users
   ✅ medical_records
   ✅ access_requests
   ✅ permissions
   ✅ audit_logs
```

---

## 🎯 Visual Guide

### **What You See Now:**
```
┌─────────────────────────────────────┐
│  HeidiSQL Session Manager           │
├─────────────────────────────────────┤
│  Session name: Laragon.MySQL        │
│  Host: 127.0.0.1                    │
│  User: root                         │
│  Password: [empty]                  │
│  Port: 3306                         │
│                                     │
│  [Open] [Cancel] [More]             │ ← Click "Open"
└─────────────────────────────────────┘
```

### **After Clicking "Open":**
```
┌─────────────────────────────────────┐
│  HeidiSQL - Main Window             │
├──────────┬──────────────────────────┤
│ LEFT     │  RIGHT SIDE              │
│ SIDEBAR  │  (Query/Data area)       │
│          │                          │
│ ▼ Laragon│                          │
│   .MySQL │                          │
│          │                          │
│ (Right-  │                          │
│  click   │                          │
│  here!)  │                          │
└──────────┴──────────────────────────┘
```

### **Right-Click Menu:**
```
┌─────────────────────┐
│ Create new    →     │ ← Hover here
│ Refresh             │
│ Disconnect          │
│ ...                 │
└─────────────────────┘
        ↓
┌─────────────────────┐
│ Database            │ ← Click this!
│ Table               │
│ View                │
│ ...                 │
└─────────────────────┘
```

### **Create Database Dialog:**
```
┌─────────────────────────────────────┐
│  Create Database                    │
├─────────────────────────────────────┤
│  Name: ehr_blockchain               │ ← Type this
│                                     │
│  Collation: utf8mb4_general_ci      │ ← Leave default
│                                     │
│  [OK] [Cancel]                      │ ← Click OK
└─────────────────────────────────────┘
```

---

## 🔍 Troubleshooting

### **Problem: Can't click "Open"**
**Solution:**
- Make sure User is: `root`
- Make sure Password is: empty (blank)
- Click "Open" button

### **Problem: Connection failed**
**Solution:**
1. Check if Laragon is running
2. Check if MySQL is green in Laragon
3. Try clicking "Stop All" then "Start All" in Laragon
4. Try again

### **Problem: Can't find "Create new"**
**Solution:**
1. Make sure you RIGHT-CLICK on "Laragon.MySQL" in left sidebar
2. Not left-click, must be RIGHT-CLICK
3. Menu will appear with "Create new" option

### **Problem: Can't find database.sql**
**Solution:**
1. Make sure you copied CAPSTONE folder to: C:\laragon\www\
2. File should be at: C:\laragon\www\CAPSTONE\api\database.sql
3. If not there, copy the CAPSTONE folder again

### **Problem: Import failed**
**Solution:**
1. Make sure you selected "ehr_blockchain" database first (click on it)
2. Then run the SQL file
3. Check for error messages in HeidiSQL

---

## ✅ Success Indicators

### **You'll know it worked when:**

1. **Database Created:**
   - See "ehr_blockchain" in left sidebar ✅

2. **Tables Created:**
   - Expand "ehr_blockchain"
   - See 5 tables listed ✅

3. **No Errors:**
   - "Query executed successfully" message ✅
   - No red error messages ✅

4. **Can Browse Tables:**
   - Click on any table (e.g., "users")
   - See columns in right panel ✅

---

## 📋 Quick Checklist

```
□ HeidiSQL opened
□ Clicked "Open" button
□ Connected to MySQL
□ Right-clicked on "Laragon.MySQL"
□ Selected "Create new" → "Database"
□ Named it: ehr_blockchain
□ Clicked OK
□ Selected ehr_blockchain database
□ Went to File → Run SQL file
□ Selected database.sql
□ Clicked Execute (F9)
□ Saw "Query executed successfully"
□ Verified 5 tables created
```

---

## 🎯 What to Do Now

### **Current Step:**
You're at the HeidiSQL Session Manager screen.

### **Next Action:**
**Click the "Open" button** (bottom right of the dialog)

### **After That:**
Follow the steps above to:
1. Create database
2. Import schema
3. Verify tables

### **Then:**
Continue with the Laragon setup guide:
- Update config.php
- Update api-client.js
- Test the system

---

## 📞 Need Help?

**If stuck at any step:**
1. Take a screenshot
2. Check the error message
3. Look at troubleshooting section above
4. Make sure Laragon is running (green lights)

**Common mistakes:**
- ❌ Forgot to click "Open" first
- ❌ Left-click instead of right-click
- ❌ Didn't select database before importing
- ❌ Wrong file path for database.sql

**Remember:**
- User: `root`
- Password: (empty/blank)
- Database name: `ehr_blockchain`
- File: `C:\laragon\www\CAPSTONE\api\database.sql`

---

## 🎉 Summary

**What you need to do RIGHT NOW:**

1. **Click "Open"** button in HeidiSQL
2. Wait for connection
3. Right-click → Create new → Database
4. Name: `ehr_blockchain`
5. Import: `database.sql`
6. Verify: 5 tables created

**Time needed:** 2-3 minutes

**Then you're done with database setup!** ✅

---

**Next file to read after this:** `QUICK_LARAGON_GUIDE.txt` (Step 7)
