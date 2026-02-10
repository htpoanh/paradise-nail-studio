# ✅ Checklist lên Google Play – Paradise Nail Studio

Kiểm tra lần cuối trước khi submit. Cập nhật: February 2026.

---

## 1. Cấu hình app (app.json)

| Mục | Yêu cầu | Trạng thái |
|-----|---------|------------|
| **name** | Paradise Nail Studio | ✅ |
| **version** | 1.0.0 | ✅ |
| **package (Android)** | de.paradise_nail_studio.app | ✅ |
| **versionCode** | 1 | ✅ |
| **privacyPolicyUrl** | https://www.paradise-nail-studio.de/datenschutzerklarung | ✅ |
| **termsOfServiceUrl** | https://www.paradise-nail-studio.de/nutzungsbedingungen | ✅ |
| **supportEmail** | info@paradise-nail-salon.de | ✅ |
| **Camera permission** | Có (QR) | ✅ |
| **Notifications** | expo-notifications | ✅ |

---

## 2. Build AAB

| Bước | Lệnh / Hành động | Trạng thái |
|------|------------------|------------|
| Đăng nhập EAS | `eas login` | ⬜ |
| Build production | `eas build --platform android --profile production` | ⬜ |
| Tải file .aab | Từ [Expo Builds](https://expo.dev/accounts/oanhhuynh/projects/paradise-nail-studio/builds) | ⬜ |

**Lưu ý:** Profile `production` trong `eas.json` đã dùng `app-bundle` (đúng chuẩn Play).

---

## 3. Google Play Console – Tài khoản & App

| Mục | Trạng thái |
|-----|------------|
| Đã đóng phí $25 (Developer account) | ⬜ |
| Tạo app mới (Paradise Nail Studio, Free, App) | ⬜ |
| Default language: German (Germany) | ⬜ |

---

## 4. Store Listing (bắt buộc)

| Asset | Yêu cầu | Trạng thái |
|-------|---------|------------|
| **App icon** | 512×512 px, PNG, nền đặc | ⬜ Kiểm tra `assets/images/icon.png` |
| **Feature graphic** | 1024×500 px | ❌ Chưa có – cần tạo |
| **Screenshots (phone)** | Tối thiểu 2, khuyến nghị 4–8 | ❌ Chưa có – cần chụp |
| **Short description** | ≤ 80 ký tự (DE/EN/VI) | ✅ Trong `GOOGLE_PLAY_LISTING.md` |
| **Full description** | (DE/EN/VI) | ✅ Trong `GOOGLE_PLAY_LISTING.md` |

**Gợi ý screenshot:** Home (Salons), Chi tiết salon + dịch vụ, Màn hình đặt lịch, Bookings, Profile.

---

## 5. App content (trong Console)

| Mục | Nhập |
|-----|------|
| **Privacy Policy** | https://www.paradise-nail-studio.de/datenschutzerklarung |
| **App access** | Mô tả: Không bắt buộc đăng nhập để xem salon và đặt lịch |
| **Ads** | Không có quảng cáo |
| **Content rating** | Hoàn thành questionnaire (chọn phù hợp, thường 3+) |
| **Target audience** | Chọn nhóm tuổi (ví dụ 18+ hoặc All ages) |
| **News app** | Không |
| **COVID-19** | Không (nếu có mục) |

---

## 6. Data safety (trong Console)

Trả lời theo đúng Datenschutzerklärung:

| Câu hỏi | Gợi ý trả lời |
|---------|----------------|
| Thu thập dữ liệu? | Có |
| Loại dữ liệu | Tên, email, số điện thoại (tùy chọn); dữ liệu đặt lịch |
| Mục đích | Cung cấp dịch vụ đặt lịch, xác nhận, thông báo |
| Chia sẻ với bên thứ ba? | Có (Firebase, Expo, nhà cung cấp email, Meta/WhatsApp nếu dùng) – không bán, không quảng cáo |
| Mã hóa? | Có (HTTPS, Firebase) |
| Cho phép xóa dữ liệu? | Có (theo yêu cầu, mô tả trong Privacy Policy) |

---

## 7. Upload release

| Bước | Trạng thái |
|------|------------|
| Vào Production → Create new release | ⬜ |
| Upload file .aab | ⬜ |
| Release name / Release notes (DE hoặc EN) | ⬜ |
| Review release → Start rollout to Production | ⬜ |

---

## 8. Submit (tùy chọn – EAS Submit)

Nếu dùng `eas submit`:

| Mục | Trạng thái |
|-----|------------|
| Tạo Service Account trong Play Console (API access) | ⬜ |
| Tải key JSON → lưu `google-service-account.json` (root project) | ⬜ |
| Chạy: `eas submit --platform android --profile production --latest` | ⬜ |

**Lưu ý:** File `google-service-account.json` hiện chưa có trong repo; có thể upload AAB tay trong Console thay vì dùng EAS submit.

---

## 9. Chức năng app – kiểm tra nhanh

Trước khi submit, nên chạy app và kiểm tra:

| Chức năng | Ghi chú |
|-----------|--------|
| Mở app, xem danh sách Salon | Không crash |
| Vào chi tiết salon, chọn dịch vụ | Không crash |
| Đặt lịch (điền form, gửi) | Firebase/backend hoạt động |
| Tab Bookings (tìm theo email) | Hiển thị đúng |
| Tab Profile | Hiển thị đúng |
| Link Datenschutz/Terms/Impressum (trong app nếu có) | Mở đúng URL https://www.paradise-nail-studio.de/... |
| Camera (Track booking / Kiosk scan) | Xin quyền, quét QR (test nếu có thiết bị) |

---

## 10. Tóm tắt việc còn làm

1. **Bắt buộc:** Tạo **Feature graphic** 1024×500 và ít nhất **2 screenshots** (điện thoại).
2. **Bắt buộc:** Kiểm tra **App icon** 512×512 (hoặc export từ logo/icon hiện tại).
3. **Bắt buộc:** Build AAB thành công và tạo app trên Play Console.
4. **Bắt buộc:** Điền App content, Data safety, Content rating, upload AAB, release.
5. **Tùy chọn:** Cấu hình EAS Submit với `google-service-account.json` nếu muốn submit bằng CLI.

---

**Link nhanh**

- [Google Play Console](https://play.google.com/console)
- [Expo Builds](https://expo.dev/accounts/oanhhuynh/projects/paradise-nail-studio/builds)
- [Privacy Policy](https://www.paradise-nail-studio.de/datenschutzerklarung) | [Terms](https://www.paradise-nail-studio.de/nutzungsbedingungen) | [Impressum](https://www.paradise-nail-studio.de/impressum)
