const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json());

// ============================================
// CONFIGURATION
// ============================================

// Email Configuration (IONOS SMTP)
const emailTransporter = nodemailer.createTransport({
    host: 'smtp.ionos.de',
    port: 587,
    secure: false,
    auth: {
        user: process.env.SMTP_USER || 'info@paradise-nail-studio.de',
        pass: process.env.SMTP_PASS
    }
});

// WhatsApp Configuration (Meta Cloud API)
const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN;
const WHATSAPP_PHONE_ID = process.env.WHATSAPP_PHONE_ID;
const WHATSAPP_VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN || 'paradise-nail-verify';

// ============================================
// ROUTES
// ============================================

// Health check
app.get('/api', (req, res) => {
    res.json({ status: 'ok', service: 'Paradise Nail Studio API' });
});

// ============================================
// WHATSAPP WEBHOOK (Meta verification + nhận sự kiện)
// ============================================

// GET: Meta gửi request để xác minh webhook (khi bạn cấu hình trong App Dashboard)
app.get('/api/webhook/whatsapp', (req, res) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode === 'subscribe' && token === WHATSAPP_VERIFY_TOKEN) {
        console.log('✅ WhatsApp webhook verified');
        res.status(200).send(challenge);
    } else {
        res.sendStatus(403);
    }
});

// POST: Meta gửi sự kiện (tin nhắn đến, trạng thái đã gửi/đã đọc, v.v.)
app.post('/api/webhook/whatsapp', (req, res) => {
    res.sendStatus(200); // Trả lời 200 ngay để Meta không gửi lại

    const body = req.body;
    if (body.object !== 'whatsapp_business_account') return;

    try {
        (body.entry || []).forEach(entry => {
            (entry.changes || []).forEach(change => {
                if (change.field !== 'messages') return;
                const value = change.value || {};
                // Tin nhắn khách gửi đến
                if (value.messages) {
                    value.messages.forEach(msg => {
                        console.log('📩 WhatsApp message received:', msg.type, 'from', value.metadata?.display_phone_number);
                        // Có thể xử lý: trả lời tự động, lưu vào DB, v.v.
                    });
                }
                // Trạng thái (sent, delivered, read)
                if (value.statuses) {
                    value.statuses.forEach(s => {
                        console.log('📤 WhatsApp status:', s.status, 'for', s.id);
                    });
                }
            });
        });
    } catch (e) {
        console.error('Webhook parse error:', e.message);
    }
});

// Send all notifications
app.post('/api/notifications/send', async (req, res) => {
    const {
        bookingId,
        customerName,
        customerEmail,
        customerPhone,
        serviceName,
        date,
        time,
        salonName,
        status
    } = req.body;

    console.log('📬 Sending notifications for booking:', bookingId);

    const results = {
        email: false,
        whatsapp: false
    };

    // Send Email
    if (customerEmail) {
        try {
            await sendEmail({
                to: customerEmail,
                customerName,
                serviceName,
                date,
                time,
                salonName,
                bookingId,
                status
            });
            results.email = true;
            console.log('✅ Email sent to:', customerEmail);
        } catch (error) {
            console.error('❌ Email error:', error.message);
        }
    }

    // Send WhatsApp
    if (customerPhone && WHATSAPP_TOKEN && WHATSAPP_PHONE_ID) {
        try {
            await sendWhatsApp({
                to: customerPhone,
                customerName,
                serviceName,
                date,
                time,
                salonName,
                bookingId,
                status
            });
            results.whatsapp = true;
            console.log('✅ WhatsApp sent to:', customerPhone);
        } catch (error) {
            console.error('❌ WhatsApp error:', error.message);
        }
    }

    res.json(results);
});

// ============================================
// PUSH NOTIFICATION CHO ADMIN (booking mới – chuông dù app mở hay đóng)
// ============================================
// Admin token: đặt EXPO_PUSH_TOKEN_ADMIN trong .env (lấy từ app khi admin mở màn Admin Bookings, token được lưu Firestore; có thể copy từ Firebase Console hoặc thêm màn "Sao chép token" trong app).
// Hoặc backend dùng Firebase Admin đọc từ Firestore adminPushTokens/primary.token (cấu hình FIREBASE_SERVICE_ACCOUNT_JSON).
const EXPO_PUSH_TOKEN_ADMIN = process.env.EXPO_PUSH_TOKEN_ADMIN;

async function getAdminPushToken() {
    if (EXPO_PUSH_TOKEN_ADMIN) return EXPO_PUSH_TOKEN_ADMIN;
    try {
        const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
        if (serviceAccountJson) {
            const admin = require('firebase-admin');
            if (!admin.apps.length) {
                const cred = JSON.parse(serviceAccountJson);
                admin.initializeApp({ credential: admin.credential.cert(cred) });
            }
            const db = admin.firestore();
            const doc = await db.collection('adminPushTokens').doc('primary').get();
            if (doc.exists && doc.data().token) return doc.data().token;
        }
    } catch (e) {
        console.warn('Firebase Admin read admin token:', e.message);
    }
    return null;
}

app.post('/api/notifications/notify-admin-new-booking', async (req, res) => {
    const { bookingId, customerName, serviceName, date, time } = req.body || {};
    if (!bookingId || !customerName) {
        return res.status(400).json({ error: 'Missing bookingId or customerName' });
    }

    const token = await getAdminPushToken();
    if (!token) {
        console.warn('No EXPO_PUSH_TOKEN_ADMIN or Firestore admin token configured');
        return res.status(503).json({ error: 'Admin push token not configured' });
    }

    const title = '🔔 Lịch hẹn mới';
    const body = [customerName, serviceName, date, time].filter(Boolean).join(' · ');
    const payload = {
        to: token,
        title,
        body,
        sound: 'default',
        priority: 'high',
        data: { screen: 'admin-bookings', bookingId },
    };

    try {
        const pushRes = await axios.post('https://exp.host/--/api/v2/push/send', payload, {
            headers: { 'Content-Type': 'application/json' },
        });
        if (pushRes.data?.data?.[0]?.status === 'error') {
            console.error('Expo push error:', pushRes.data.data[0].message);
            return res.status(500).json({ error: 'Push failed', details: pushRes.data.data[0] });
        }
        res.json({ ok: true, pushed: true });
    } catch (err) {
        console.error('Expo push request failed:', err.message);
        res.status(500).json({ error: 'Push request failed' });
    }
});

// ============================================
// EMAIL FUNCTION
// ============================================

async function sendEmail({ to, customerName, serviceName, date, time, salonName, bookingId, status }) {
    const formattedDate = new Date(date + 'T00:00:00').toLocaleDateString('de-DE', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });

    const isConfirmed = status === 'confirmed';
    const subject = isConfirmed 
        ? `✅ Termin bestätigt - ${salonName}` 
        : `📅 Terminanfrage - ${salonName}`;

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #E8C4BC, #D4A5A5); padding: 30px; text-align: center; border-radius: 12px 12px 0 0; }
            .header h1 { color: #000; margin: 0; font-size: 24px; }
            .content { background: #fff; padding: 30px; border: 1px solid #e0e0e0; border-top: none; }
            .status-badge { 
                display: inline-block; 
                padding: 8px 20px; 
                border-radius: 20px; 
                font-weight: bold;
                margin: 15px 0;
            }
            .status-confirmed { background: #E8F5E9; color: #2E7D32; }
            .status-pending { background: #FFF3E0; color: #E65100; }
            .booking-details { background: #f9f9f9; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .booking-details p { margin: 10px 0; }
            .booking-code { 
                background: #000; 
                color: #fff; 
                padding: 15px; 
                text-align: center; 
                border-radius: 8px;
                font-size: 20px;
                letter-spacing: 3px;
                margin: 20px 0;
            }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>💅 ${salonName}</h1>
            </div>
            <div class="content">
                <p>Hallo <strong>${customerName}</strong>,</p>
                
                ${isConfirmed ? `
                    <div class="status-badge status-confirmed">✅ Termin bestätigt!</div>
                    <p>Ihr Termin wurde bestätigt. Wir freuen uns auf Ihren Besuch!</p>
                ` : `
                    <div class="status-badge status-pending">⏳ Anfrage erhalten</div>
                    <p>Vielen Dank für Ihre Terminanfrage. Wir werden diese schnellstmöglich bearbeiten.</p>
                `}
                
                <div class="booking-details">
                    <p><strong>📅 Datum:</strong> ${formattedDate}</p>
                    <p><strong>⏰ Uhrzeit:</strong> ${time} Uhr</p>
                    <p><strong>💅 Service:</strong> ${serviceName}</p>
                </div>
                
                <p><strong>Ihr Buchungscode:</strong></p>
                <div class="booking-code">${bookingId.substring(0, 8).toUpperCase()}</div>
                
                <p>Mit diesem Code können Sie Ihren Terminstatus online verfolgen.</p>
                
                ${isConfirmed ? `
                    <p><strong>Wichtig:</strong> Bitte kommen Sie pünktlich. Falls Sie den Termin nicht wahrnehmen können, 
                    bitten wir um rechtzeitige Absage (mind. 24h vorher).</p>
                ` : ''}
                
                <p>Bei Fragen stehen wir Ihnen gerne zur Verfügung.</p>
                
                <p>Mit freundlichen Grüßen,<br>Ihr ${salonName} Team</p>
            </div>
            <div class="footer">
                <p>ThaiHoang GmbH | Hirschstraße 4, 87527 Sonthofen | info@thaihoanggroup.de</p>
            </div>
        </div>
    </body>
    </html>
    `;

    await emailTransporter.sendMail({
        from: `"${salonName}" <info@paradise-nail-studio.de>`,
        to,
        subject,
        html
    });
}

// ============================================
// WHATSAPP FUNCTION (Meta Cloud API)
// ============================================

async function sendWhatsApp({ to, customerName, serviceName, date, time, salonName, bookingId, status }) {
    // Format phone: chỉ giữ số, quốc tế (Meta API không có dấu +)
    let phone = (to || '').replace(/\D/g, '');
    if (phone.startsWith('0')) {
        phone = '49' + phone.substring(1); // Đức: 0123... -> 49123...
    }
    if (phone.length < 10) return; // Số không hợp lệ

    const formattedDate = new Date(date + 'T00:00:00').toLocaleDateString('de-DE', {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
    });

    const isConfirmed = status === 'confirmed';
    
    const message = isConfirmed 
        ? `✅ *Termin bestätigt!*

Hallo ${customerName},

Ihr Termin wurde bestätigt:

📅 ${formattedDate}
⏰ ${time} Uhr
💅 ${serviceName}
📍 ${salonName}

🎫 Code: *${bookingId.substring(0, 8).toUpperCase()}*

Wir freuen uns auf Sie! 💖`
        : `📅 *Terminanfrage erhalten*

Hallo ${customerName},

Vielen Dank für Ihre Anfrage:

📅 ${formattedDate}
⏰ ${time} Uhr
💅 ${serviceName}

🎫 Code: *${bookingId.substring(0, 8).toUpperCase()}*

Wir werden Ihre Anfrage prüfen und Sie benachrichtigen.

${salonName} 💅`;

    // Send via Meta WhatsApp Cloud API
    const response = await axios.post(
        `https://graph.facebook.com/v18.0/${WHATSAPP_PHONE_ID}/messages`,
        {
            messaging_product: 'whatsapp',
            to: phone,
            type: 'text',
            text: { body: message }
        },
        {
            headers: {
                'Authorization': `Bearer ${WHATSAPP_TOKEN}`,
                'Content-Type': 'application/json'
            }
        }
    );

    return response.data;
}

// ============================================
// START SERVER
// ============================================

const PORT = process.env.PORT || 3001;

// For Vercel serverless
module.exports = app;

// For local development
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`🚀 Server running on port ${PORT}`);
    });
}

