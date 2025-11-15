# Background Image Setup Guide

## 🖼️ How to Add Your Custom Background Image

The login and registration pages now support a custom background image instead of the blue gradient.

---

## 📁 Quick Setup (3 Steps)

### Step 1: Prepare Your Image

**Requirements:**
- **File name:** Must be exactly `BG IMAGE.jpg` or `BG IMAGE.png`
- **Recommended size:** 1920x1080 pixels or higher
- **Format:** JPG or PNG
- **File size:** Under 5MB for best performance

### Step 2: Place the Image

**Location:** Place your image file in the **root folder** of the project

```
CAPSTONE/
├── BG IMAGE.jpg  ← Place your image here
├── index.html
├── register.html
├── css/
├── js/
└── ...
```

### Step 3: Refresh the Page

That's it! The background will automatically appear on:
- ✅ Login page (`index.html`)
- ✅ Registration page (`register.html`)

---

## 🎨 Image Recommendations

### Best Image Types:
- Medical/healthcare themed images
- Abstract patterns
- Soft gradients
- Professional office settings
- Technology/blockchain visuals

### Tips for Best Results:
1. **Use high resolution** - 1920x1080 or higher
2. **Avoid busy images** - Simple backgrounds work best
3. **Consider contrast** - Dark overlay is applied automatically
4. **Optimize file size** - Compress to under 2MB
5. **Test readability** - Make sure text is still readable

---

## 🔧 Technical Details

### How It Works:

The CSS automatically tries to load the background image:

```css
background: url('../BG IMAGE.jpg') center center / cover no-repeat fixed,
            url('../BG IMAGE.png') center center / cover no-repeat fixed,
            linear-gradient(135deg, var(--primary-blue) 0%, var(--dark-blue) 100%);
```

**Fallback Order:**
1. Tries to load `BG IMAGE.jpg`
2. If not found, tries `BG IMAGE.png`
3. If neither found, shows blue gradient (default)

### Dark Overlay:

A 30% dark overlay is automatically applied for better text readability:

```css
body::before {
    background: rgba(0, 0, 0, 0.3);
}
```

---

## 🎨 Customization Options

### Change Overlay Darkness:

Edit `css/style.css` and find:

```css
body::before {
    background: rgba(0, 0, 0, 0.3); /* Change 0.3 to adjust darkness */
}
```

**Values:**
- `0.1` = Very light overlay (10%)
- `0.3` = Medium overlay (30%) - Default
- `0.5` = Dark overlay (50%)
- `0.7` = Very dark overlay (70%)

### Remove Overlay Completely:

```css
body::before {
    display: none;
}
```

### Change Background Position:

```css
background: url('../BG IMAGE.jpg') top center / cover no-repeat fixed;
/*                                  ↑ Change position here */
```

**Options:**
- `center center` - Centered (default)
- `top center` - Top aligned
- `bottom center` - Bottom aligned
- `left center` - Left aligned
- `right center` - Right aligned

---

## 🖼️ Example Images to Use

### Free Stock Photo Sites:
- **Unsplash** - https://unsplash.com (search: medical, healthcare, technology)
- **Pexels** - https://pexels.com (search: hospital, doctor, health)
- **Pixabay** - https://pixabay.com (search: medical background)

### Recommended Searches:
- "medical technology"
- "healthcare abstract"
- "hospital modern"
- "blockchain technology"
- "data security"
- "medical professional"

---

## ✅ Checklist

Before adding your background image:

- [ ] Image is named exactly `BG IMAGE.jpg` or `BG IMAGE.png`
- [ ] Image is placed in root folder (same level as index.html)
- [ ] Image size is reasonable (under 5MB)
- [ ] Image resolution is good (1920x1080+)
- [ ] Tested on login page
- [ ] Tested on registration page
- [ ] Text is still readable
- [ ] Looks good on mobile

---

## 🐛 Troubleshooting

### Image Not Showing?

**Check 1: File Name**
- Must be exactly `BG IMAGE.jpg` or `BG IMAGE.png`
- Case sensitive on some systems
- Include the space in the name

**Check 2: File Location**
- Must be in root folder
- Same folder as `index.html`
- Not in `css/` or `images/` folder

**Check 3: File Format**
- Only JPG or PNG supported
- Convert other formats (WEBP, GIF, etc.) to JPG

**Check 4: Browser Cache**
- Hard refresh: Ctrl+F5 (Windows) or Cmd+Shift+R (Mac)
- Clear browser cache
- Try incognito/private mode

**Check 5: File Path**
- CSS looks for `../BG IMAGE.jpg` (one folder up from css/)
- Verify the path is correct

---

## 💡 Pro Tips

### For Best Performance:

1. **Optimize Image:**
   ```bash
   # Use online tools like:
   - TinyPNG.com
   - Squoosh.app
   - ImageOptim (Mac)
   ```

2. **Use WebP Format (Advanced):**
   ```css
   /* Add to css/style.css */
   background: url('../BG IMAGE.webp') center center / cover no-repeat fixed,
               url('../BG IMAGE.jpg') center center / cover no-repeat fixed,
               linear-gradient(...);
   ```

3. **Lazy Loading (Advanced):**
   ```javascript
   // Add to login.js
   const img = new Image();
   img.src = 'BG IMAGE.jpg';
   img.onload = () => {
       document.body.style.backgroundImage = `url('BG IMAGE.jpg')`;
   };
   ```

---

## 🎉 Summary

**To add background image:**
1. Name your image `BG IMAGE.jpg` or `BG IMAGE.png`
2. Place in root folder
3. Refresh page

**That's it!** Your custom background will appear on login and registration pages!

---

## 📞 Need Help?

If you have issues:
1. Check file name is exactly `BG IMAGE.jpg` (with space)
2. Verify file is in root folder
3. Try hard refresh (Ctrl+F5)
4. Check browser console for errors
5. Try a different image format

---

*Last Updated: 2024*  
*Difficulty: Beginner*  
*Time Required: 2 minutes*
