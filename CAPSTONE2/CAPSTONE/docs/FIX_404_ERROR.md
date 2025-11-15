# 🔧 Fix 404 Not Found Error

## Problem
Getting "404 Not Found" when accessing:
```
http://localhost/CAPSTONE/api/test.php
```

## Possible Causes & Solutions

### **Solution 1: Check File Location** ⭐ (Most Common)

**Problem:** Files might not be in the correct Laragon folder

**Check:**
1. Open File Explorer
2. Go to: `C:\laragon\www\`
3. Look for `CAPSTONE` folder
4. Inside should be `api` folder
5. Inside `api` should be `test.php`

**Expected structure:**
```
C:\laragon\www\
└── CAPSTONE\
    ├── api\
    │   ├── test.php      ← Should be here!
    │   ├── config.php
    │   ├── auth.php
    │   └── ...
    ├── js\
    ├── css\
    └── index.html
```

**If CAPSTONE folder is NOT in C:\laragon\www\:**
1. Copy your CAPSTONE folder
2. Paste it into `C:\laragon\www\`
3. Try again: http://localhost/CAPSTONE/api/test.php

---

### **Solution 2: Check Laragon is Running**

**Make sure:**
1. Open Laragon
2. Click "Start All"
3. Wait for green lights:
   - Apache: ✅ Green
   - MySQL: ✅ Green

**If not green:**
- Click "Stop All"
- Wait 5 seconds
- Click "Start All" again

---

### **Solution 3: Try Different URL**

**Instead of:**
```
http://localhost/CAPSTONE/api/test.php
```

**Try:**
```
http://localhost:80/CAPSTONE/api/test.php
```

**Or:**
```
http://127.0.0.1/CAPSTONE/api/test.php
```

---

### **Solution 4: Check Apache Configuration**

**In Laragon:**
1. Right-click Laragon icon
2. Click "Apache" → "httpd.conf"
3. Find line with `DocumentRoot`
4. Should be: `DocumentRoot "C:/laragon/www"`
5. If different, change it
6. Save file
7. Restart Laragon

---

### **Solution 5: Create test.php if Missing**

**If test.php doesn't exist, create it:**

1. Go to: `C:\laragon\www\CAPSTONE\api\`
2. Create new file: `test.php`
3. Paste this code:

```php
<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

echo json_encode([
    'success' => true,
    'message' => 'API is working!',
    'timestamp' => date('Y-m-d H:i:s'),
    'php_version' => phpversion()
]);
?>
```

4. Save file
5. Try again: http://localhost/CAPSTONE/api/test.php

---

## Quick Diagnostic Steps

### **Step 1: Check if Apache is serving files**
Try: http://localhost/

**Expected:** Should see Laragon welcome page or folder listing

**If you see 404:** Apache is not running properly
- Restart Laragon
- Check port 80 is not used by other programs

---

### **Step 2: Check if CAPSTONE folder is accessible**
Try: http://localhost/CAPSTONE/

**Expected:** Should see folder listing or index.html

**If you see 404:** CAPSTONE folder is not in the right place
- Move CAPSTONE to C:\laragon\www\

---

### **Step 3: Check if api folder exists**
Try: http://localhost/CAPSTONE/api/

**Expected:** Should see folder listing or error

**If you see 404:** api folder doesn't exist
- Create api folder
- Add PHP files

---

### **Step 4: Check specific file**
Try: http://localhost/CAPSTONE/api/test.php

**Expected:** Should see JSON response

**If you see 404:** test.php doesn't exist
- Create test.php (see Solution 5 above)

---

## Most Likely Solution

**Based on the error, the most likely issue is:**

**Your CAPSTONE folder is NOT in `C:\laragon\www\`**

**Fix:**
1. Find your CAPSTONE folder (probably on Desktop)
2. Copy the entire CAPSTONE folder
3. Paste it into: `C:\laragon\www\`
4. Final path should be: `C:\laragon\www\CAPSTONE\`
5. Try again: http://localhost/CAPSTONE/api/test.php

---

## Verification Checklist

After fixing, verify:

- [ ] Laragon is running (green lights)
- [ ] CAPSTONE folder is in C:\laragon\www\
- [ ] api folder exists inside CAPSTONE
- [ ] test.php exists inside api folder
- [ ] http://localhost/ works
- [ ] http://localhost/CAPSTONE/ works
- [ ] http://localhost/CAPSTONE/api/test.php works ✅

---

## Alternative: Use Python Server Instead

**If Laragon still doesn't work, use Python server:**

1. Open Command Prompt
2. Navigate to CAPSTONE folder:
   ```
   cd Desktop\CAPSTONE
   ```
3. Start Python server:
   ```
   python -m http.server 8000
   ```
4. Open browser:
   ```
   http://localhost:8000/
   ```

**Note:** Python server won't run PHP files, but you can use the mock backend instead!

---

## Need More Help?

**Send me:**
1. Screenshot of C:\laragon\www\ folder
2. Screenshot of Laragon (showing Apache/MySQL status)
3. The exact URL you're trying to access

**I'll help you fix it!** 🔧
