# Cấu hình Webhook WhatsApp (Meta)

Backend đã có sẵn endpoint webhook cho WhatsApp. Meta sẽ gọi các URL này để:
- **Xác minh** (verify) khi bạn bật webhook trong App.
- **Gửi sự kiện** khi có tin nhắn đến, trạng thái đã gửi/đã đọc.

---

## URL Webhook

Sau khi deploy backend (ví dụ lên Vercel), URL webhook sẽ là:

```
https://<ten-project>.vercel.app/api/webhook/whatsapp
```

Ví dụ: `https://paradise-nail-backend.vercel.app/api/webhook/whatsapp`

- **GET** → Meta dùng để verify (khi bạn lưu cấu hình).
- **POST** → Meta gửi sự kiện (tin nhắn, status) đến đây.

---

## Bước 1: Đặt Verify token (trùng với backend)

1. Trong backend, file `.env` (hoặc Vercel Environment Variables) đặt:
   ```env
   WHATSAPP_VERIFY_TOKEN=paradise-nail-verify
   ```
   (Có thể đổi thành chuỗi bí mật khác, nhưng phải **trùng** với bước 2.)

2. **Redeploy** backend nếu bạn đổi biến môi trường.

---

## Bước 2: Cấu hình trong Meta Developer

1. Vào **https://developers.facebook.com/apps/** → mở app WhatsApp của bạn.
2. Menu trái → **WhatsApp** → **Configuration** (hoặc **Setup** → **Configuration**).
3. Phần **Webhook**:
   - **Callback URL:**  
     `https://<domain-backend>/api/webhook/whatsapp`  
     (thay `<domain-backend>` bằng domain thật, ví dụ `paradise-nail-backend.vercel.app`)
   - **Verify token:**  
     Nhập đúng chuỗi đã đặt trong backend (ví dụ `paradise-nail-verify`).
4. Bấm **Verify and save**.
5. Trong **Webhook fields**, tick chọn ít nhất:
   - **messages** – nhận tin nhắn khách gửi đến.
   - **message_template_status_update** – (tùy chọn) nếu dùng template.
6. Lưu cấu hình.

Nếu verify token và URL đúng, Meta sẽ báo **Verified** và không còn bắt nhập lại (trừ khi bạn đổi URL/token).

---

## Backend đang xử lý gì

| Request | Hành động |
|--------|-----------|
| **GET** `/api/webhook/whatsapp` | So khớp `hub.verify_token` với `WHATSAPP_VERIFY_TOKEN`, trả về `hub.challenge` để Meta verify. |
| **POST** `/api/webhook/whatsapp` | Nhận payload, trả 200 ngay. Log tin nhắn đến và trạng thái (sent/delivered/read). Có thể mở rộng: trả lời tự động, lưu DB. |

---

## Biến môi trường

| Biến | Bắt buộc | Mô tả |
|------|----------|--------|
| `WHATSAPP_VERIFY_TOKEN` | Có (khi dùng webhook) | Chuỗi bất kỳ, phải **trùng** với "Verify token" trong Meta. Mặc định trong code: `paradise-nail-verify`. |
| `WHATSAPP_TOKEN` | Có (để gửi tin) | Access token từ Meta. |
| `WHATSAPP_PHONE_ID` | Có (để gửi tin) | Phone number ID. |

---

## Kiểm tra

1. Sau khi cấu hình và bấm **Verify and save**, Meta gửi GET tới callback URL. Backend trả về đúng challenge → trạng thái **Verified**.
2. Gửi tin nhắn đến số WhatsApp của app → trong log backend (Vercel Functions / terminal) sẽ thấy log dạng: `WhatsApp message received: ...`.
3. Khi admin xác nhận lịch, backend gửi tin đi → trong log có thể thấy `WhatsApp status: sent` (nếu Meta gửi status qua webhook).

---

## Tóm tắt

- **Có** cấu hình webhook: GET (verify) + POST (nhận sự kiện) tại `/api/webhook/whatsapp`.
- Đặt `WHATSAPP_VERIFY_TOKEN` trong backend (và Vercel) rồi nhập **cùng giá trị** vào Meta → **Verify and save**.
- Callback URL = `https://<domain>/api/webhook/whatsapp`.
