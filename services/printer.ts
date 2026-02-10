import * as Print from 'expo-print';
import { Platform } from 'react-native';
import { generateQRCodeSVG } from '@/utils/qrcode';

interface PrintTicketData {
  queueNumber: number;
  customerName: string;
  serviceName: string;
  time: string;
  date: string;
  bookingId: string;
}

export async function printQueueTicket(data: PrintTicketData): Promise<boolean> {
  try {
    console.log('🖨️ Printing queue ticket:', data);

    const qrSvg = generateQRCodeSVG(data.bookingId);

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no" />
          <style>
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            body {
              font-family: 'Courier New', monospace;
              width: 80mm;
              padding: 10mm;
              text-align: center;
            }
            .header {
              font-size: 24px;
              font-weight: bold;
              margin-bottom: 10px;
              border-bottom: 2px dashed #000;
              padding-bottom: 10px;
            }
            .queue-number {
              font-size: 72px;
              font-weight: bold;
              margin: 20px 0;
              border: 3px solid #000;
              padding: 20px;
              border-radius: 10px;
            }
            .info {
              text-align: left;
              margin: 15px 0;
              font-size: 14px;
              line-height: 1.8;
            }
            .info-row {
              display: flex;
              justify-content: space-between;
              margin: 8px 0;
              border-bottom: 1px dotted #ccc;
              padding-bottom: 5px;
            }
            .label {
              font-weight: bold;
            }
            .qr-code {
              margin: 20px auto;
              display: flex;
              justify-content: center;
            }
            .footer {
              margin-top: 20px;
              font-size: 12px;
              border-top: 2px dashed #000;
              padding-top: 10px;
            }
          </style>
        </head>
        <body>
          <div class="header">SALON BOOKING</div>
          
          <div class="queue-number">
            SỐ ${data.queueNumber}
          </div>

          <div class="info">
            <div class="info-row">
              <span class="label">Khách hàng:</span>
              <span>${data.customerName}</span>
            </div>
            <div class="info-row">
              <span class="label">Dịch vụ:</span>
              <span>${data.serviceName}</span>
            </div>
            <div class="info-row">
              <span class="label">Giờ hẹn:</span>
              <span>${data.time}</span>
            </div>
            <div class="info-row">
              <span class="label">Ngày:</span>
              <span>${new Date(data.date).toLocaleDateString('vi-VN')}</span>
            </div>
          </div>

          <div class="qr-code">
            ${qrSvg}
          </div>

          <div class="footer">
            Mã: ${data.bookingId.substring(0, 10)}<br/>
            <strong>📱 Scan mã QR trên điện thoại để nhận thông báo khi đến lượt!</strong><br/>
            Vui lòng giữ phiếu này<br/>
            Cảm ơn quý khách!
          </div>
        </body>
      </html>
    `;

    if (Platform.OS === 'web') {
      const printWindow = window.open('', '', 'width=800,height=600');
      if (printWindow) {
        printWindow.document.write(html);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
          printWindow.print();
          printWindow.close();
        }, 250);
      }
      console.log('✅ Print dialog opened (web)');
      return true;
    } else {
      await Print.printAsync({ html });
      console.log('✅ Ticket printed successfully');
      return true;
    }
  } catch (error) {
    console.error('❌ Error printing ticket:', error);
    return false;
  }
}

export function generateESCPOSCommands(data: PrintTicketData): string {
  const ESC = '\x1B';
  const GS = '\x1D';
  
  let commands = '';
  
  commands += ESC + '@';
  commands += ESC + 'a' + '\x01';
  commands += ESC + '!' + '\x30';
  commands += 'SALON BOOKING\n';
  commands += ESC + '!' + '\x00';
  commands += '\n';
  
  commands += ESC + '!' + '\x38';
  commands += `SỐ ${data.queueNumber}\n`;
  commands += ESC + '!' + '\x00';
  commands += '\n';
  
  commands += ESC + 'a' + '\x00';
  commands += `Khách: ${data.customerName}\n`;
  commands += `Dịch vụ: ${data.serviceName}\n`;
  commands += `Giờ: ${data.time}\n`;
  commands += `Ngày: ${new Date(data.date).toLocaleDateString('vi-VN')}\n`;
  commands += '\n';
  
  commands += ESC + 'a' + '\x01';
  commands += `Mã: ${data.bookingId.substring(0, 10)}\n`;
  commands += 'Vui lòng giữ phiếu này\n';
  commands += 'Cảm ơn quý khách!\n';
  commands += '\n\n\n';
  
  commands += GS + 'V' + '\x00';
  
  return commands;
}
