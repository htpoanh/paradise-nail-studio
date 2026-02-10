# 🎨 Google Play Store Assets Checklist

## ✅ Required Assets

### 1. App Icon
| Spec | Requirement |
|------|-------------|
| Size | 512 x 512 px |
| Format | PNG (32-bit) |
| Shape | Square (Google adds rounding) |
| Transparency | No (must have solid background) |

**Current Status:** ⚠️ Need to verify size
**Location:** `assets/images/icon.png`

---

### 2. Feature Graphic (Wichtig!)
| Spec | Requirement |
|------|-------------|
| Size | 1024 x 500 px |
| Format | PNG or JPEG |
| Text | Minimal, readable at small sizes |

**Current Status:** ❌ NOT CREATED
**Suggestion:** Design with:
- App name "Paradise Nail Studio"
- Beautiful nail art imagery
- Brand colors (#E8C4BC, #000000)

---

### 3. Screenshots (Minimum 2, Recommended 8)

#### Phone Screenshots
| Spec | Requirement |
|------|-------------|
| Min Size | 320 px on shortest side |
| Max Size | 3840 px on longest side |
| Ratio | 16:9 or 9:16 |
| Format | PNG or JPEG |

**Recommended Screenshots:**
1. 📱 Home Screen - Salon selection
2. 📅 Booking Screen - Date/time picker
3. 💅 Services Screen - Service list
4. 👤 Profile Screen - User account
5. ✅ Confirmation - Booking success
6. 📊 Admin Dashboard (if targeting business users)
7. 🔔 Notifications - Push notification example
8. 📱 QR Check-in - Kiosk mode

**Current Status:** ❌ NOT CREATED

---

### 4. Video (Optional but Recommended)
| Spec | Requirement |
|------|-------------|
| Duration | 30 seconds - 2 minutes |
| Format | YouTube link |
| Content | App walkthrough |

**Current Status:** ❌ NOT CREATED

---

## 📁 File Organization

Create this folder structure:
```
store-assets/
├── icon/
│   └── icon-512x512.png
├── feature-graphic/
│   └── feature-1024x500.png
├── screenshots/
│   ├── phone/
│   │   ├── 01-home.png
│   │   ├── 02-booking.png
│   │   ├── 03-services.png
│   │   ├── 04-profile.png
│   │   ├── 05-confirmation.png
│   │   └── ...
│   └── tablet/ (optional)
│       └── ...
└── video/
    └── promo-video.mp4 (optional)
```

---

## 🛠️ How to Create Screenshots

### Option 1: From Expo Go
1. Run app on phone: `npx expo start`
2. Navigate to each screen
3. Take screenshot (Power + Volume Down)
4. Transfer to computer

### Option 2: From Emulator
1. Open Android Studio
2. Run app in emulator
3. Use emulator screenshot button
4. Screenshots saved to Desktop

### Option 3: Using Expo CLI
```bash
npx expo export:embed
```

---

## 🎨 Design Guidelines

### Brand Colors
- **Primary:** #E8C4BC (Rose/Pink)
- **Secondary:** #D4A5A5 (Dusty Rose)
- **Background:** #000000 (Black) or #FFFFFF (White)
- **Text:** #333333 (Dark Gray)

### Typography
- Clean, modern fonts
- Easy to read at small sizes
- Consistent across all assets

### Style
- Elegant & professional
- Focus on nail art/beauty imagery
- Show real app screens (not mockups)

---

## ⏱️ Estimated Time

| Task | Time |
|------|------|
| App Icon (if redesigning) | 1-2 hours |
| Feature Graphic | 2-3 hours |
| Screenshots (8) | 1-2 hours |
| Video (optional) | 4-8 hours |
| **Total** | **4-8 hours** |

---

## 🔧 Tools Recommended

### Free
- **Canva** - Feature graphic, screenshots
- **Figma** - All design work
- **GIMP** - Image editing

### Paid
- **Adobe Photoshop**
- **Adobe Illustrator**
- **Sketch** (Mac only)

---

## ✅ Final Checklist

- [ ] App Icon 512x512 (verified)
- [ ] Feature Graphic 1024x500
- [ ] Screenshot 1: Home
- [ ] Screenshot 2: Booking
- [ ] Screenshot 3: Services
- [ ] Screenshot 4: Profile
- [ ] Screenshot 5+: Additional screens
- [ ] All images optimized (< 1MB each)
- [ ] No placeholder text in screenshots
- [ ] Screenshots show real data

