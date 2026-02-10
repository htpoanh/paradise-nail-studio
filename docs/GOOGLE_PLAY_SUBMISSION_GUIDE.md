# 🚀 Google Play Store Submission Guide

## Hướng Dẫn Đưa App Lên Google Play Store

---

## 📋 TỔNG QUAN

### Yêu Cầu
- ✅ Google Developer Account ($25 một lần)
- ✅ App đã build AAB (Android App Bundle)
- ✅ Store assets (icon, screenshots, feature graphic)
- ✅ Privacy Policy URL
- ✅ App description

### Thời Gian Dự Kiến
- **Chuẩn bị:** 2-4 giờ
- **Review của Google:** 1-7 ngày

---

## 📝 BƯỚC 1: Tạo Google Developer Account

1. Vào **https://play.google.com/console**
2. Click **"Get started"**
3. Đăng nhập Google Account
4. Thanh toán **$25 USD** (một lần duy nhất)
5. Điền thông tin developer:
   - **Developer name:** Paradise Nail (hoặc Thai Hoang GmbH)
   - **Email:** info@paradise-nail-salon.de
   - **Address:** Kotternerstraße 70, 87435 Kempten (Allgäu), Germany

---

## 📱 BƯỚC 2: Build Production AAB

### Chạy lệnh:
```bash
cd C:\PW-code\rork-paradusenew-main
eas build --platform android --profile production
```

### Kết quả:
- File `.aab` được upload lên Expo
- Download từ: https://expo.dev/accounts/oanhhuynh/projects/paradise-nail-studio/builds

---

## 🏪 BƯỚC 3: Tạo App Trên Google Play Console

### 3.1 Tạo App Mới
1. Vào **Google Play Console**
2. Click **"Create app"**
3. Điền thông tin:
   - **App name:** Paradise Nail Studio
   - **Default language:** German (Germany)
   - **App or game:** App
   - **Free or paid:** Free

### 3.2 Store Listing
1. Vào **Main store listing**
2. Điền:
   - **Short description:** (từ GOOGLE_PLAY_LISTING.md)
   - **Full description:** (từ GOOGLE_PLAY_LISTING.md)
3. Upload:
   - **App icon:** 512x512
   - **Feature graphic:** 1024x500
   - **Screenshots:** min 2

### 3.3 App Content
1. **Privacy Policy:** `https://www.paradise-nail-studio.de/datenschutzerklarung`
2. **App access:** Đầy đủ (không cần login để xem)
3. **Ads:** Không có quảng cáo
4. **Content rating:** Hoàn thành questionnaire
5. **Target audience:** 18+ (Adults)
6. **News apps:** Không

### 3.4 Data Safety
Trả lời các câu hỏi về:
- **Data collection:** Có (tên, email, phone)
- **Data sharing:** Không chia sẻ với bên thứ 3
- **Security practices:** Dữ liệu được mã hóa

---

## 📤 BƯỚC 4: Upload AAB

1. Vào **Production** → **Create new release**
2. Click **"Upload"**
3. Chọn file `.aab` đã download
4. Thêm **Release notes:**

```
🎉 Ra mắt Paradise Nail Studio v1.0.0!

✨ Tính năng:
• Đặt lịch nail online
• Quản lý lịch hẹn
• Thông báo WhatsApp & Email
• Check-in bằng QR Code
• Hỗ trợ 3 ngôn ngữ: DE, EN, VI

📧 Liên hệ: info@paradise-nail-salon.de
```

5. Click **"Review release"**
6. Click **"Start rollout to Production"**

---

## ⏳ BƯỚC 5: Chờ Review

### Timeline:
- **Lần đầu:** 3-7 ngày
- **Updates sau:** 1-3 ngày

### Nếu Bị Reject:
1. Đọc kỹ email từ Google
2. Sửa vấn đề được nêu
3. Submit lại

### Lý Do Phổ Biến Bị Reject:
- Thiếu Privacy Policy
- Screenshots không đúng
- App crash khi mở
- Vi phạm policy (ads, content)

---

## ✅ CHECKLIST CUỐI CÙNG

### Trước Khi Submit:

**App:**
- [x] app.json configured correctly
- [x] Version: 1.0.0
- [x] Package: de.paradise_nail_studio.app
- [ ] AAB built successfully

**Store Listing:**
- [x] App name (3 languages)
- [x] Short description (3 languages)
- [x] Full description (3 languages)
- [ ] App icon 512x512
- [ ] Feature graphic 1024x500
- [ ] Screenshots (min 4)

**Legal:**
- [x] Privacy Policy HTML
- [x] Terms of Service HTML
- [x] Impressum HTML
- [ ] URLs live on website

**Developer Account:**
- [ ] $25 paid
- [ ] Developer info completed
- [ ] Company address verified

---

## 🔗 LINKS QUAN TRỌNG

| Resource | URL |
|----------|-----|
| Google Play Console | https://play.google.com/console |
| Expo Builds | https://expo.dev/accounts/oanhhuynh/projects/paradise-nail-studio/builds |
| Privacy Policy | https://www.paradise-nail-studio.de/datenschutzerklarung |
| Terms of Service | https://www.paradise-nail-studio.de/nutzungsbedingungen |
| Impressum | https://www.paradise-nail-studio.de/impressum |

---

## 📞 HỖ TRỢ

Nếu gặp vấn đề:
- **Email:** info@paradise-nail-salon.de
- **Google Support:** https://support.google.com/googleplay/android-developer

---

**Chúc bạn thành công! 🎉**

