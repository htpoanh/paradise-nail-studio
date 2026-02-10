# 📱 Hướng dẫn nhắn tin WhatsApp cho khách hàng

Backend Paradise Nail Studio đã tích hợp **WhatsApp Business API** (Meta Cloud API). Khi admin **xác nhận** đặt lịch, hệ thống tự gửi **Email** + **WhatsApp** cho khách (nếu bạn đã cấu hình).

---

## ⚠️ Số điện thoại đang dùng cho hệ thống đặt lịch cũ

Nếu **số WhatsApp hiện tại** đang gắn với **hệ thống đặt lịch cũ** và bạn muốn giữ nguyên:

- **Cách 1 – Chỉ dùng Email cho hệ thống mới (Paradise):**  
  **Không** cấu hình `WHATSAPP_TOKEN` / `WHATSAPP_PHONE_ID` trong backend Paradise. Khi admin xác nhận lịch, khách chỉ nhận **Email**. Số cũ tiếp tục dùng cho hệ thống cũ như bình thường.

- **Cách 2 – Dùng số khác cho Paradise:**  
  Dùng **một số điện thoại / SIM khác** (số phụ, số chỉ cho đặt lịch mới). Tạo **app Meta mới** (riêng cho Paradise), kết nối **số mới** với WhatsApp Business API → lấy **Phone number ID** và **token** → điền vào backend Paradise.  
  **→ Xem hướng dẫn từng bước:** [META_API_TAO_SO_KHAC.md](META_API_TAO_SO_KHAC.md)  
  Kết quả: Số cũ → hệ thống đặt lịch cũ; Số mới → Paradise.

**Lưu ý:** Một số WhatsApp thường chỉ gắn với **một** app Meta. Số cũ đã gắn hệ thống cũ thì không gắn thêm vào app Paradise; dùng số khác hoặc chỉ bật Email.

---

## Cách hoạt động

1. Khách đặt lịch trên web → nhập số điện thoại.
2. Admin vào **admin.html** → bấm **Bestätigen** (Xác nhận) cho booking.
3. Backend gửi:
   - **Email** (IONOS SMTP) – luôn gửi nếu đã cấu hình SMTP.
   - **WhatsApp** – chỉ gửi nếu đã cấu hình Meta WhatsApp (token + Phone ID).

Nội dung tin nhắn: xác nhận lịch (ngày, giờ, dịch vụ, mã đặt lịch).

---

## Thiết lập WhatsApp (Meta Cloud API)

### Bước 1: Tạo app trên Meta for Developers

1. Vào **https://developers.facebook.com/**
2. Đăng nhập bằng tài khoản Facebook (nên dùng trang cá nhân hoặc fanpage của salon).
3. Menu **My Apps** → **Create App** → chọn **Other** → **Business** → đặt tên (ví dụ: Paradise Nail) → **Create App**.

### Bước 2: Thêm sản phẩm WhatsApp

1. Trong app vừa tạo → **Add Products** (hoặc **Set up** trên ô **WhatsApp**).
2. Chọn **WhatsApp** → **Set up**.
3. Chọn **API setup** (hoặc **Getting started**).

### Bước 3: Lấy Phone Number ID và Access Token

1. **Temporary access token (test):**
   - Trong **API setup** bạn sẽ thấy:
     - **Phone number ID** (ví dụ: `123456789012345`) → đây là **WHATSAPP_PHONE_ID**.
     - **Access token** (nút **Generate**) → đây là **WHATSAPP_TOKEN** (token tạm dùng được ~24h, dùng để test).
   - Copy 2 giá trị này.

2. **Số điện thoại WhatsApp Business:**
   - Meta cung cấp **số test** (có sẵn) để gửi tin nhắn cho một số tài khoản đã thêm vào “test users”.
   - Để gửi cho **bất kỳ khách hàng nào**, bạn cần:
     - **Meta Business Suite** → kết nối số điện thoại doanh nghiệp (số thật của salon), **hoặc**
     - Dùng số test và thêm số điện thoại khách hàng vào danh sách **test users** (chỉ những số này nhận được tin).

### Bước 4: Thêm số điện thoại test (khi dùng số test)

1. Trong **WhatsApp** → **API setup** → phần **Send and receive messages**.
2. **To** → **Manage phone number list** (hoặc **Add phone number**).
3. Thêm số điện thoại khách (định dạng quốc tế, ví dụ: 49123456789) để số đó nhận được tin từ số test.

### Bước 5: Cấu hình biến môi trường

**Nếu chạy local:**  
Tạo file `.env` trong thư mục `backend/` (hoặc dùng `env-example.txt` đổi tên thành `.env`):

```env
WHATSAPP_TOKEN=EAAxxxxxx...
WHATSAPP_PHONE_ID=123456789012345
```

**Nếu deploy Vercel:**  
Vào project → **Settings** → **Environment Variables** → thêm:

| Name              | Value           |
|-------------------|------------------|
| `WHATSAPP_TOKEN`  | Access token từ Meta |
| `WHATSAPP_PHONE_ID` | Phone number ID từ Meta |

Sau đó **Redeploy** để áp dụng.

---

## Lưu ý quan trọng

1. **Token tạm (temporary):** Chỉ dùng test, hết hạn sau khoảng 24h. Để dùng lâu dài cần tạo **System User** trong Meta Business và tạo token không hết hạn (permanent token).
2. **Số test:** Chỉ gửi được đến các số đã thêm vào “test users”. Muốn gửi cho mọi khách thì cần **verify business** và dùng **số điện thoại doanh nghiệp** đã được Meta duyệt.
3. **Định dạng số:** Khách nhập số Đức (ví dụ 0123 456789) → backend tự đổi thành 49123456789. Số phải có mã quốc gia (Đức = 49).
4. **Không cấu hình WhatsApp:** Nếu không điền `WHATSAPP_TOKEN` / `WHATSAPP_PHONE_ID`, backend vẫn chạy bình thường, chỉ **không** gửi WhatsApp (vẫn gửi Email nếu đã cấu hình SMTP).

---

## Kiểm tra đã gửi WhatsApp chưa

1. Cấu hình xong → vào **admin.html** → xác nhận một booking có số điện thoại hợp lệ (và nếu dùng số test thì số đó đã được thêm vào test users).
2. Xem log backend (Vercel **Functions** → log, hoặc terminal khi chạy local): có dòng `✅ WhatsApp sent to: ...` là đã gửi thành công.
3. Khách kiểm tra WhatsApp trên điện thoại.

---

## Tóm tắt

| Việc | Ghi chú |
|------|--------|
| Tạo app Meta | developers.facebook.com → Create App → Business |
| Thêm WhatsApp | Add Product → WhatsApp → API setup |
| Lấy **Phone number ID** | Trong API setup → dán vào `WHATSAPP_PHONE_ID` |
| Lấy **Access token** | Generate token → dán vào `WHATSAPP_TOKEN` |
| Cấu hình env | `.env` (local) hoặc Vercel Environment Variables |
| Gửi cho mọi khách | Cần verify business + số điện thoại doanh nghiệp (hoặc dùng số test + thêm từng số vào test users) |

Sau khi cấu hình đúng, mỗi lần admin xác nhận đặt lịch, khách sẽ nhận tin nhắn WhatsApp (và email) tự động.
