# Cấu hình WhatsApp cho số +84355947522 (App ID 788090680330236)

Backend cần **2 giá trị** từ Meta, **không** dùng trực tiếp số điện thoại hay App ID trong code.

---

## 1. Access token (bạn đã có)

- Bạn đã có **Access token** (chuỗi dài bắt đầu `EAA...`).
- **Lưu ý bảo mật:** Nếu bạn đã gửi token qua chat/email, nên **tạo lại token mới** trong Meta để tránh lộ: developers.facebook.com → App → WhatsApp → API setup → **Generate** token mới.

---

## 2. Phone number ID (bắt buộc phải lấy trong Meta)

Backend dùng **Phone number ID**, **không** phải số +84355947522.

- **Phone number ID** là một dãy số (ví dụ `123456789012345`) do Meta gán cho số điện thoại của bạn trong app.
- Cách lấy:
  1. Vào **https://developers.facebook.com/apps/**
  2. Mở app **788090680330236**
  3. Menu bên trái → **WhatsApp** → **API setup** (hoặc Getting started)
  4. Ở mục **From** (số gửi tin), bên cạnh số **+84 355 947 522** (hoặc +84355947522) sẽ có **Phone number ID**
  5. Copy dãy số **Phone number ID** đó (thường 15–16 chữ số)

---

## 3. Điền vào backend

### Chạy local

1. Vào thư mục `backend/`
2. Copy `env-example.txt` thành file tên **`.env`**
3. Mở `.env`, sửa 2 dòng:

```env
WHATSAPP_TOKEN=EAAxxxxxx...   # token của bạn (từ Meta → WhatsApp → API setup → Generate)
WHATSAPP_PHONE_ID=932027286668400   # Phone number ID cho số +84355947522
```

4. Lưu file, khởi động lại backend (nếu đang chạy)

### Deploy Vercel

1. Vercel → project backend → **Settings** → **Environment Variables**
2. Thêm:
   - `WHATSAPP_TOKEN` = access token
   - `WHATSAPP_PHONE_ID` = `932027286668400` (Phone number ID cho số +84355947522)
3. **Save** → **Deployments** → **Redeploy**

---

## Tóm tắt

| Bạn có | Backend cần | Ghi chú |
|--------|-------------|--------|
| App ID 788090680330236 | Không dùng trong code | Chỉ để vào đúng app trong dashboard |
| Access token (EAA...) | `WHATSAPP_TOKEN` | Dán vào .env / Vercel |
| Số +84355947522 | Không dùng trực tiếp | Dùng để tìm **Phone number ID** trong API setup |
| Phone number ID **932027286668400** | `WHATSAPP_PHONE_ID` | Đã có; điền vào .env / Vercel |

Sau khi điền đủ `WHATSAPP_TOKEN` và `WHATSAPP_PHONE_ID`, khi admin xác nhận lịch, tin nhắn sẽ gửi từ số +84355947522 (qua API Meta).
