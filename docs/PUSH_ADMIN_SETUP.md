# Push notification cho Admin (chuông khi có lịch mới)

Admin nhận **chuông** (push notification) khi có booking mới, **dù app đang mở, thu nhỏ hay đóng**.

## Luồng hoạt động

1. **Admin** mở màn "Quản lý" / Admin Bookings → app đăng ký push và lưu Expo push token vào Firestore (`adminPushTokens/primary`).
2. **Khách** đặt lịch (pending) → app gọi backend `POST /api/notifications/notify-admin-new-booking` → backend gửi push tới token admin qua Expo Push API.
3. Admin nhận thông báo (title: "🔔 Lịch hẹn mới", body: tên khách · dịch vụ · ngày · giờ).

## Cấu hình

### App (Expo)

- Copy file `.env.example` thành `.env` (trong thư mục gốc app).
- Trong `.env`, đặt **base URL backend**:
  - `EXPO_PUBLIC_API_URL=https://your-backend.vercel.app`  
  (không dấu `/` ở cuối)
- Khi chạy build EAS / production, cấu hình biến `EXPO_PUBLIC_API_URL` tương ứng trong EAS hoặc host.

### Backend

Chọn **một** trong hai cách:

**Cách 1 – Token trong env (đơn giản)**  
- Admin mở app (màn Admin Bookings) một lần để token được lưu Firestore.  
- Vào Firebase Console → Firestore → collection `adminPushTokens` → document `primary` → copy giá trị field `token` (dạng `ExponentPushToken[xxx]`).  
- Trong backend (Vercel/host), thêm biến môi trường:
  - `EXPO_PUSH_TOKEN_ADMIN=ExponentPushToken[xxx]`

**Cách 2 – Backend tự đọc từ Firestore**  
- Tạo Service Account trong Firebase Console → JSON.  
- Trong backend, thêm biến môi trường (chuỗi JSON một dòng):
  - `FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account",...}`  
- Backend sẽ đọc token từ Firestore `adminPushTokens/primary.token` (không cần copy tay).

Chi tiết env backend: xem `backend/env-example.txt`.

## Lưu ý

- Push **chỉ hoạt động trên thiết bị thật** (iOS/Android), không trên web hoặc simulator (trừ khi cấu hình đặc biệt).
- Cần build app bằng EAS (hoặc build có cấu hình push) và cấu hình FCM/APNs nếu chưa có.
