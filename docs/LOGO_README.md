# Logo Paradise Nails

Logo hiện tại: **Paradise** (chữ vàng), hai tay móng đỏ, **WE LOVE BEAUTY**, **THAI HOANG GMBH**.

## Dùng logo trong app (màn hình chính)

1. **Lưu ảnh logo** vào:
   ```
   assets/images/logo.png
   ```
   (Copy từ ảnh bạn đã gửi hoặc từ file thiết kế.)

2. **Bật logo trong header:** mở `app/(tabs)/index.tsx`, trong phần header:
   - Xóa hoặc comment dòng: `<Text style={styles.headerTitle}>Paradise Nails</Text>`
   - Bỏ comment và dùng:
   ```tsx
   <Image
     source={require("@/assets/images/logo.png")}
     style={styles.headerLogo}
     resizeMode="contain"
   />
   ```

## Nơi có thể dùng thêm logo

- **Splash / App icon:** thay `assets/images/icon.png` và `splash-icon.png` bằng phiên bản logo (vuông 1024×1024 cho icon).
- **Web (public/):** chèn logo vào `impressum.html`, `privacy-policy.html`, `terms.html` nếu cần.

## Kích thước gợi ý

| Mục đích       | Gợi ý            |
|----------------|-------------------|
| Logo header app | 160×80 pt (hoặc 320×160 px) |
| App icon       | 1024×1024 px      |
| Favicon        | 48×48 px          |
