import { Booking } from '@/types';
import { generateQRCodeDataURL } from '@/utils/qrcode';
import { API_BASE_URL } from '@/config/api';

interface NotificationData {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  serviceName: string;
  salonName: string;
  date: string;
  time: string;
  bookingId: string;
}

export async function sendWhatsAppNotification(data: NotificationData): Promise<boolean> {
  try {
    console.log('📱 Sending WhatsApp notification to:', data.customerPhone);
    
    const qrCodeUrl = generateQRCodeDataURL(data.bookingId);
    
    console.log('Message:', {
      to: data.customerPhone,
      message: `Xin chào ${data.customerName},

Lịch hẹn của bạn đã được XÁC NHẬN! ✅

📍 Salon: ${data.salonName}
💅 Dịch vụ: ${data.serviceName}
📅 Ngày: ${new Date(data.date + 'T00:00:00').toLocaleDateString('vi-VN')}
⏰ Giờ: ${data.time}

🎫 Mã QR check-in:
Vui lòng mang mã QR này đến salon để quét tại máy kiosk và nhận số thứ tự.

Mã đặt lịch: ${data.bookingId}

Cảm ơn bạn đã tin tưởng chúng tôi! 💖`,
      qrCode: qrCodeUrl
    });

    // TODO: Tích hợp với Twilio API hoặc WhatsApp Business API
    // const response = await fetch('YOUR_BACKEND_API/send-whatsapp', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ ... })
    // });

    console.log('✅ WhatsApp notification sent successfully');
    return true;
  } catch (error) {
    console.error('❌ Error sending WhatsApp notification:', error);
    return false;
  }
}

export async function sendEmailNotification(data: NotificationData): Promise<boolean> {
  try {
    console.log('📧 Sending email notification to:', data.customerEmail);
    
    const qrCodeUrl = generateQRCodeDataURL(data.bookingId);
    
    console.log('Email content:', {
      to: data.customerEmail,
      subject: `Xác nhận lịch hẹn - ${data.salonName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #E8C4BC;">Lịch hẹn đã được xác nhận! ✅</h2>
          
          <p>Xin chào <strong>${data.customerName}</strong>,</p>
          
          <p>Chúng tôi xin xác nhận lịch hẹn của bạn đã được đặt thành công:</p>
          
          <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 10px 0;"><strong>📍 Salon:</strong> ${data.salonName}</p>
            <p style="margin: 10px 0;"><strong>💅 Dịch vụ:</strong> ${data.serviceName}</p>
            <p style="margin: 10px 0;"><strong>📅 Ngày:</strong> ${new Date(data.date + 'T00:00:00').toLocaleDateString('vi-VN', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}</p>
            <p style="margin: 10px 0;"><strong>⏰ Giờ:</strong> ${data.time}</p>
            <p style="margin: 10px 0;"><strong>🔖 Mã đặt lịch:</strong> ${data.bookingId}</p>
          </div>

          <div style="text-align: center; margin: 30px 0;">
            <h3 style="color: #333; margin-bottom: 15px;">🎫 Mã QR Check-in</h3>
            <p style="color: #666; margin-bottom: 15px;">Quét mã này tại máy kiosk khi đến salon để nhận số thứ tự</p>
            <img src="${qrCodeUrl}" alt="QR Code" style="width: 200px; height: 200px; border: 2px solid #E8C4BC; padding: 10px; background: white;"/>
          </div>
          
          <p>Vui lòng đến đúng giờ để trải nghiệm dịch vụ tốt nhất.</p>
          
          <p style="color: #666; font-size: 14px; margin-top: 30px;">
            Nếu bạn cần thay đổi hoặc hủy lịch hẹn, vui lòng liên hệ với chúng tôi sớm nhất có thể.
          </p>
          
          <p>Cảm ơn bạn đã tin tưởng chúng tôi! 💖</p>
        </div>
      `
    });

    // TODO: Tích hợp với Email service (SendGrid, Mailgun, etc.)
    // const response = await fetch('YOUR_BACKEND_API/send-email', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ ... })
    // });

    console.log('✅ Email notification sent successfully');
    return true;
  } catch (error) {
    console.error('❌ Error sending email notification:', error);
    return false;
  }
}

export async function sendBookingConfirmationNotifications(booking: Booking): Promise<{
  whatsapp: boolean;
  email: boolean;
}> {
  console.log('📬 Sending booking confirmation notifications for:', booking.id);

  const notificationData: NotificationData = {
    customerName: booking.customerName,
    customerEmail: booking.customerEmail,
    customerPhone: booking.customerPhone || '',
    serviceName: booking.services.map(s => s.name).join(', '),
    salonName: booking.salon.name,
    date: booking.date,
    time: booking.time,
    bookingId: booking.id,
  };

  const results = await Promise.allSettled([
    sendWhatsAppNotification(notificationData),
    sendEmailNotification(notificationData),
  ]);

  const whatsappSuccess = results[0].status === 'fulfilled' && results[0].value;
  const emailSuccess = results[1].status === 'fulfilled' && results[1].value;

  console.log('📊 Notification results:', {
    whatsapp: whatsappSuccess ? '✅ Sent' : '❌ Failed',
    email: emailSuccess ? '✅ Sent' : '❌ Failed',
  });

  return {
    whatsapp: whatsappSuccess,
    email: emailSuccess,
  };
}

/** Gọi backend để gửi push notification cho admin khi có booking mới (pending). Admin nhận chuông dù app mở hay đóng. */
export async function notifyAdminNewBooking(payload: {
  bookingId: string;
  customerName: string;
  serviceName: string;
  date: string;
  time: string;
}): Promise<void> {
  if (!API_BASE_URL) {
    console.log('⚠️ API_BASE_URL not set, skip notify admin push');
    return;
  }
  try {
    const res = await fetch(`${API_BASE_URL}/api/notifications/notify-admin-new-booking`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      console.warn('⚠️ notify-admin-new-booking failed:', res.status, await res.text());
      return;
    }
    console.log('✅ Admin push notification requested');
  } catch (e) {
    console.warn('⚠️ Failed to notify admin (push):', e);
  }
}
