# 🔧 Fix: MySQL Connection Failed Error

## Ano ang Error?

```
Connection failed
Can't connect to server on '127.0.0.1' (10061)
```

**Meaning:** MySQL is not running in Laragon!

---

## ✅ Quick Fix (1 Minute)

### **Solution: Start MySQL in Laragon**

**Step 1: Go Back to Laragon**
1. Close HeidiSQL error dialog (click OK)
2. Close HeidiSQL window
3. Go back to Laragon main window

**Step 2: Check MySQL Status**
Look at Laragon window:
```
Apache: [Status]
MySQL:  [Status]  ← Check this!
```

**If MySQL shows RED or STOPPED:**
- MySQL is not running ❌
- Need to start it!

**Step 3: Start MySQL**
1. In Laragon, click **"Start All"** button
2. Wait 10-20 seconds
3. Watch for MySQL to turn GREEN ✅

**Step 4: Verify MySQL is Running**
You should see:
```
Apache: ✅ Started (green)
MySQL:  ✅ Started (green)
```

**Step 5: Try HeidiSQL Again**
1. Click **"Database"** button in Laragon
2. HeidiSQL opens
3. Click **"Open"**
4. Should connect successfully! ✅

---

## 🔍 Detailed Troubleshooting

### **Problem 1: MySQL Won't Start**

**Symptoms:**
- Click "Start All" but MySQL stays red
- Error message appears
- MySQL keeps stopping

**Solutions:**

**A. Port 3306 is Already in Use**
```
Another program is using MySQL's port!

Fix:
1. Open Task Manager (Ctrl+Shift+Esc)
2. Look for "mysqld.exe" or "MySQL"
3. End those tasks
4. Try starting Laragon again
```

**B. Previous MySQL Installation**
```
You might have XAMPP or another MySQL installed

Fix:
1. Stop other MySQL services
2. Or change Laragon's MySQL port:
   - Laragon → Menu → MySQL → Change Port
   - Change to 3307
   - Restart Laragon
   - Update HeidiSQL port to 3307
```

**C. Corrupted MySQL Data**
```
MySQL data might be corrupted

Fix:
1. Laragon → Menu → MySQL → Remove Service
2. Laragon → Menu → MySQL → Install Service
3. Click "Start All"
```

---

### **Problem 2: Laragon Not Starting**

**Symptoms:**
- Can't start Apache or MySQL
- Both stay red
- Error messages

**Solutions:**

**A. Run as Administrator**
```
1. Close Laragon
2. Right-click Laragon icon
3. Select "Run as administrator"
4. Try starting services
```

**B. Antivirus Blocking**
```
1. Check your antivirus
2. Add Laragon to exceptions:
   - C:\laragon\
3. Try starting again
```

**C. Firewall Blocking**
```
1. Windows Firewall → Allow an app
2. Add: C:\laragon\bin\apache\httpd.exe
3. Add: C:\laragon\bin\mysql\mysqld.exe
4. Try starting again
```

---

### **Problem 3: HeidiSQL Still Can't Connect**

**After starting MySQL, still can't connect?**

**Check Settings:**
```
In HeidiSQL Session Manager:

✅ Host: 127.0.0.1 (or localhost)
✅ User: root
✅ Password: (empty/blank)
✅ Port: 3306
```

**Try Different Host:**
```
Change "127.0.0.1" to "localhost"
Or vice versa
```

**Check MySQL is Really Running:**
```
1. Open Command Prompt
2. Type: netstat -an | find "3306"
3. Should see: 0.0.0.0:3306 LISTENING
4. If not, MySQL is not running
```

---

## 🎯 Step-by-Step Fix

### **Complete Fix Process:**

**1. Close Everything**
```
- Close HeidiSQL
- Close error dialogs
- Go to Laragon window
```

**2. Stop All Services**
```
- In Laragon, click "Stop All"
- Wait for everything to stop
```

**3. Start All Services**
```
- Click "Start All"
- Wait 20-30 seconds
- Watch for green lights
```

**4. Verify Status**
```
Apache: ✅ Started (green)
MySQL:  ✅ Started (green)

If both are green, proceed!
If not, see troubleshooting above
```

**5. Open HeidiSQL Again**
```
- Click "Database" button in Laragon
- HeidiSQL opens
- Click "Open"
- Should connect! ✅
```

---

## 📋 Checklist

```
□ Closed HeidiSQL error dialog
□ Went back to Laragon window
□ Checked MySQL status (red/green)
□ Clicked "Stop All" in Laragon
□ Waited for services to stop
□ Clicked "Start All" in Laragon
□ Waited 20-30 seconds
□ Verified Apache is green ✅
□ Verified MySQL is green ✅
□ Clicked "Database" button
□ HeidiSQL opened
□ Clicked "Open"
□ Connected successfully ✅
```

---

## 🚨 If Still Not Working

### **Alternative: Use Command Line**

**Create database without HeidiSQL:**

```bash
# Open Command Prompt in Laragon
# (Laragon → Menu → Terminal)

# Connect to MySQL
mysql -u root

# Create database
CREATE DATABASE ehr_blockchain;

# Use database
USE ehr_blockchain;

# Import schema
SOURCE C:/laragon/www/CAPSTONE/api/database.sql;

# Verify tables
SHOW TABLES;

# Should see 5 tables!
# Exit
EXIT;
```

---

## 💡 Prevention Tips

### **To Avoid This Error:**

**1. Always Start Laragon First**
```
Before opening HeidiSQL:
1. Open Laragon
2. Click "Start All"
3. Wait for green lights
4. Then click "Database"
```

**2. Check Status Before Connecting**
```
Always verify:
- Apache: ✅ Green
- MySQL:  ✅ Green
```

**3. Don't Have Multiple MySQL**
```
- Don't run XAMPP and Laragon together
- Choose one!
- Uninstall others or stop their services
```

---

## 🎉 Success Indicators

### **You'll know it's fixed when:**

1. **Laragon shows:**
   ```
   Apache: ✅ Started
   MySQL:  ✅ Started
   ```

2. **HeidiSQL connects:**
   ```
   No error message
   Main window opens
   Can see database list
   ```

3. **Can create database:**
   ```
   Right-click works
   Can create ehr_blockchain
   Can import SQL file
   ```

---

## 📞 Quick Reference

### **Common Errors & Fixes:**

| Error | Cause | Fix |
|-------|-------|-----|
| Connection failed (10061) | MySQL not running | Start Laragon |
| Port 3306 in use | Another MySQL running | Stop other MySQL |
| Access denied | Wrong password | Use empty password |
| Can't start MySQL | Port conflict | Change port to 3307 |
| Service won't start | Need admin rights | Run as administrator |

---

## 🎯 What to Do NOW

**Your immediate steps:**

1. ✅ Click "OK" on error dialog
2. ✅ Close HeidiSQL
3. ✅ Go to Laragon window
4. ✅ Click "Stop All"
5. ✅ Wait 5 seconds
6. ✅ Click "Start All"
7. ✅ Wait for GREEN lights (Apache + MySQL)
8. ✅ Click "Database" button
9. ✅ HeidiSQL opens
10. ✅ Click "Open"
11. ✅ Should work now!

**Time needed:** 1-2 minutes

---

## 📖 Next Steps

**After MySQL connects:**
1. Create database: `ehr_blockchain`
2. Import: `database.sql`
3. Continue with: `HEIDI_SQL_SETUP.md`
4. Then: `QUICK_LARAGON_GUIDE.txt`

---

**Remember:** Always start Laragon FIRST before using HeidiSQL!

**MySQL must be GREEN in Laragon!** ✅
