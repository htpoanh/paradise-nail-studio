# Hướng dẫn tạo Meta API để dùng số điện thoại khác (cho Paradise)

Dùng **số điện thoại mới** (khác số đang dùng cho hệ thống đặt lịch cũ) với **Meta WhatsApp Cloud API** để gửi tin nhắn cho khách khi xác nhận lịch Paradise.

---

## Tổng quan

1. Tạo **app Meta mới** (riêng cho Paradise).
2. Thêm **WhatsApp** vào app → Meta sẽ cho **số test** (hoặc bạn thêm số SIM mới).
3. Lấy **Phone number ID** và **Access token** → điền vào backend Paradise.

**Kết quả:** Số cũ vẫn dùng cho hệ thống cũ; số mới (trong app mới) dùng cho Paradise.

---

## Bước 1: Vào Meta for Developers

1. Mở trình duyệt, vào: **https://developers.facebook.com/**
2. Đăng nhập bằng **tài khoản Facebook** (cá nhân hoặc quản trị fanpage đều được).

---

## Bước 2: Tạo app mới (cho Paradise)

1. Góc trên bên phải → bấm **My Apps**.
2. Chọn **Create App**.
3. Chọn loại app:
   - Chọn **Other** → **Business** (hoặc **Other** → **Consumer** nếu không thấy Business).
   - Bấm **Next**.
4. Điền thông tin:
   - **App name:** ví dụ `Paradise Nail Booking`
   - **App contact email:** email của bạn
   - **Business account:** có thể bỏ qua hoặc chọn (nếu đã có Business Manager).
5. Bấm **Create app** → xác nhận nếu có popup.

→ Bạn đã có **một app Meta mới**, chưa gắn số cũ.

---

## Bước 3: Thêm WhatsApp vào app

1. Trong app vừa tạo, vào **Dashboard** (trang chủ app).
2. Tìm ô **WhatsApp** → bấm **Set up** (hoặc **Add Product** → chọn **WhatsApp** → **Set up**).
3. Chọn **API setup** hoặc **Getting started** (tùy giao diện mới/cũ).

→ Vào được màn **WhatsApp → API setup**.

---

## Bước 4: Lấy Phone number ID và Access token

Trên màn **API setup** bạn sẽ thấy:

### 4.1 Phone number ID (→ WHATSAPP_PHONE_ID)

- Có mục **From** (hoặc **Phone number**).
- Hiển thị **số điện thoại test** (do Meta cấp) và bên cạnh có **Phone number ID** (dãy số, ví dụ `123456789012345`).
- **Copy** dãy số **Phone number ID** → lưu lại (sẽ dán vào `WHATSAPP_PHONE_ID`).

### 4.2 Access token (→ WHATSAPP_TOKEN)

- Có ô **Temporary access token** (hoặc **Access token**).
- Bấm **Generate** (hoặc **Copy** nếu đã có sẵn).
- **Copy** token (chuỗi dài bắt đầu kiểu `EAAxxxxx...`) → lưu lại (sẽ dán vào `WHATSAPP_TOKEN`).

**Lưu ý:** Token tạm (temporary) thường hết hạn sau khoảng 24 giờ. Dùng để test trước. Khi chạy thật có thể tạo **System User** + token lâu dài (hướng dẫn ở cuối file).

---

## Bước 5: Chọn dùng số test hay số của bạn (SIM mới)

### Cách A: Dùng số test của Meta (nhanh, để thử)

- **Số test** đã có sẵn trong API setup.
- Chỉ gửi được đến các số bạn thêm vào **“To”** (danh sách số được phép nhận tin).
- Cách thêm số nhận tin:
  1. Trong **API setup** → phần **Send and receive messages**.
  2. Ô **To** → **Manage phone number list** (hoặc **Add phone number**).
  3. Thêm số điện thoại khách (định dạng quốc tế, **không** có dấu +, ví dụ: `491234567890`).
  4. Lưu.

→ Chỉ những số trong danh sách mới nhận được tin từ số test.

### Cách B: Dùng số điện thoại của bạn (SIM/số mới – gửi cho mọi khách)

1. Chuẩn bị **một SIM/số mới** (chưa dùng cho app Meta nào, chưa dùng cho hệ thống cũ).
2. Trong **Meta Business Suite** hoặc **WhatsApp** (trong app Meta):
   - Vào **WhatsApp Manager** / **Phone numbers**.
   - Chọn **Add phone number** (hoặc **Request access** nếu cần duyệt).
3. Nhập số mới → Meta gửi mã OTP đến số đó → xác minh.
4. Sau khi số được thêm, trong **API setup** sẽ hiển thị số này và **Phone number ID** tương ứng.
5. Copy lại **Phone number ID** của số mới (có thể khác với số test) → dùng làm `WHATSAPP_PHONE_ID`.

→ Số mới này dùng riêng cho Paradise; số cũ vẫn để cho hệ thống cũ.

---

## Bước 6: Điền vào backend Paradise

Bạn đã có:

- **WHATSAPP_PHONE_ID** = Phone number ID (bước 4.1 hoặc 5 – số test hoặc số mới).
- **WHATSAPP_TOKEN** = Access token (bước 4.2).

### Chạy local

1. Mở thư mục `backend/`.
2. Tạo hoặc sửa file `.env` (copy từ `env-example.txt` nếu chưa có).
3. Thêm hoặc sửa:

```env
WHATSAPP_TOKEN=EAAxxxxxx...   # token bạn vừa copy
WHATSAPP_PHONE_ID=123456789012345   # Phone number ID bạn vừa copy
```

4. Khởi động lại backend (nếu đang chạy).

### Deploy Vercel

1. Vào project trên **Vercel** → **Settings** → **Environment Variables**.
2. Thêm 2 biến:
   - Name: `WHATSAPP_TOKEN`  → Value: token vừa copy.
   - Name: `WHATSAPP_PHONE_ID` → Value: Phone number ID vừa copy.
3. **Save** → vào **Deployments** → **Redeploy** bản mới nhất.

---

## Kiểm tra

1. Vào **admin.html** (web Paradise).
2. Xác nhận một đặt lịch có **số điện thoại khách** hợp lệ.
   - Nếu dùng **số test:** số khách đó phải nằm trong danh sách “To” (Manage phone number list).
   - Nếu dùng **số của bạn (SIM mới):** có thể thử với bất kỳ số nào.
3. Kiểm tra:
   - Log backend: có dòng kiểu `✅ WhatsApp sent to: ...`.
   - Điện thoại khách: nhận tin WhatsApp từ số bạn đã cấu hình (số test hoặc số mới).

---

## Token hết hạn (token tạm ~24h)

Để không phải tạo token lại mỗi ngày:

1. Vào **Meta Business Settings** (business.facebook.com) → **Users** → **System users**.
2. Tạo **System user** (đặt tên, ví dụ “Paradise API”).
3. Gán quyền **WhatsApp** cho app Paradise (và số tương ứng).
4. Tạo **token** cho System user đó, chọn quyền **whatsapp_business_messaging**, **whatsapp_business_management**.
5. Copy token mới (token này có thể đặt **không hết hạn**) → thay vào `WHATSAPP_TOKEN` trong backend.

Chi tiết từng bước có thể xem trong tài liệu chính thức Meta: [WhatsApp Cloud API - Get Started](https://developers.facebook.com/docs/whatsapp/cloud-api/get-started).

---

## Tóm tắt nhanh

| Bước | Việc |
|------|------|
| 1 | Vào developers.facebook.com, đăng nhập |
| 2 | My Apps → Create App → Business → đặt tên (ví dụ Paradise Nail Booking) |
| 3 | Trong app → Add Product → WhatsApp → Set up → API setup |
| 4 | Copy **Phone number ID** → `WHATSAPP_PHONE_ID`; Generate và copy **Access token** → `WHATSAPP_TOKEN` |
| 5 | Dùng **số test** (chỉ gửi tới số trong danh sách “To”) hoặc **thêm số SIM mới** (gửi cho mọi khách) |
| 6 | Điền `WHATSAPP_TOKEN` và `WHATSAPP_PHONE_ID` vào `.env` (local) hoặc Vercel Environment Variables → Redeploy |

Sau khi làm xong, **số điện thoại khác** (số test hoặc số mới) sẽ dùng riêng cho Paradise; số cũ vẫn dùng cho hệ thống đặt lịch cũ.
