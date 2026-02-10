import { StyleSheet, Text, View, TouchableOpacity, Alert, ActivityIndicator, ScrollView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack, useRouter } from "expo-router";
import { useState, useEffect } from "react";
import { CameraView, useCameraPermissions } from "expo-camera";
import { ChevronLeft, Bell, BellOff, QrCode as QrCodeIcon } from "lucide-react-native";
import { doc, getDoc, onSnapshot } from "firebase/firestore";
import { db } from "@/config/firebase";
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

interface BookingData {
  id: string;
  customerName: string;
  queueNumber?: number;
  serviceName: string;
  time: string;
  date: string;
  status: string;
}

export default function TrackBookingScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [bookingData, setBookingData] = useState<BookingData | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [showScanner, setShowScanner] = useState(true);

  useEffect(() => {
    if (permission && !permission.granted) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  useEffect(() => {
    registerForPushNotificationsAsync();
  }, []);

  const registerForPushNotificationsAsync = async () => {
    if (Platform.OS === 'web') {
      console.log('Push notifications not supported on web');
      return;
    }

    if (!Device.isDevice) {
      console.log('Must use physical device for Push Notifications');
      return;
    }

    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Failed to get push token for push notification!');
        return;
      }

      const token = (await Notifications.getExpoPushTokenAsync()).data;
      console.log('📱 Push token:', token);
      setNotificationsEnabled(true);
    } catch (error) {
      console.error('Error registering for push notifications:', error);
    }
  };

  const handleBarCodeScanned = async ({ data }: { type: string; data: string }) => {
    if (scanned || isProcessing) return;

    setScanned(true);
    setIsProcessing(true);

    try {
      console.log('📷 QR Code scanned:', data);

      const bookingRef = doc(db, 'bookings', data);
      const bookingSnap = await getDoc(bookingRef);

      if (!bookingSnap.exists()) {
        Alert.alert(
          '❌ Không tìm thấy',
          'Mã QR không hợp lệ hoặc đã hết hạn.',
          [
            {
              text: 'Thử lại',
              onPress: () => {
                setScanned(false);
                setIsProcessing(false);
              },
            },
          ]
        );
        return;
      }

      const data_booking = bookingSnap.data();
      const queueNum = Math.floor(Math.random() * 900) + 100;

      setBookingData({
        id: bookingSnap.id,
        customerName: data_booking.customerName,
        queueNumber: queueNum,
        serviceName: data_booking.service?.name || 'N/A',
        time: data_booking.time,
        date: data_booking.date,
        status: data_booking.status,
      });

      setShowScanner(false);
      setIsProcessing(false);

      onSnapshot(bookingRef, (doc) => {
        if (doc.exists()) {
          const updatedData = doc.data();
          if (updatedData.status === 'ready') {
            Notifications.scheduleNotificationAsync({
              content: {
                title: '🎉 Đến lượt bạn!',
                body: `Xin chào ${data_booking.customerName}, đã đến lượt của bạn. Vui lòng đến quầy phục vụ!`,
                sound: true,
                vibrate: [0, 250, 250, 250],
              },
              trigger: null,
            });

            Alert.alert(
              '🎉 Đến lượt bạn!',
              'Vui lòng đến quầy phục vụ!'
            );
          }
        }
      });

      Alert.alert(
        '✅ Đăng ký thành công!',
        `Bạn sẽ nhận thông báo khi đến lượt.\n\nSố thứ tự: ${queueNum}\nKhách hàng: ${data_booking.customerName}`,
        [{ text: 'OK' }]
      );
    } catch (error: any) {
      console.error('❌ QR scan error:', error);
      Alert.alert(
        'Lỗi',
        'Không thể xử lý mã QR. Vui lòng thử lại.',
        [
          {
            text: 'Thử lại',
            onPress: () => {
              setScanned(false);
              setIsProcessing(false);
            },
          },
        ]
      );
    }
  };

  const renderScanner = () => {
    if (!permission) {
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#E8C4BC" />
          <Text style={styles.loadingText}>Đang tải camera...</Text>
        </View>
      );
    }

    if (!permission.granted) {
      return (
        <View style={styles.centerContainer}>
          <QrCodeIcon size={64} color="#9CA3AF" />
          <Text style={styles.permissionText}>Cần quyền truy cập camera</Text>
          <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
            <Text style={styles.permissionButtonText}>Cho phép Camera</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={styles.cameraContainer}>
        <CameraView
          style={styles.camera}
          facing="back"
          onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
          barcodeScannerSettings={{
            barcodeTypes: ["qr"],
          }}
        >
          <View style={styles.overlay}>
            <View style={styles.scanArea}>
              <View style={[styles.corner, styles.cornerTopLeft]} />
              <View style={[styles.corner, styles.cornerTopRight]} />
              <View style={[styles.corner, styles.cornerBottomLeft]} />
              <View style={[styles.corner, styles.cornerBottomRight]} />
            </View>
          </View>
        </CameraView>

        {isProcessing && (
          <View style={styles.processingOverlay}>
            <ActivityIndicator size="large" color="#E8C4BC" />
            <Text style={styles.processingText}>Đang xử lý...</Text>
          </View>
        )}
      </View>
    );
  };

  const renderBookingInfo = () => {
    if (!bookingData) return null;

    return (
      <ScrollView style={styles.bookingContainer}>
        <View style={styles.statusCard}>
          <Text style={styles.statusTitle}>✅ Đã đăng ký nhận thông báo</Text>
          <View style={styles.notificationStatus}>
            {notificationsEnabled ? (
              <>
                <Bell size={20} color="#10B981" />
                <Text style={styles.notificationStatusText}>Thông báo đã bật</Text>
              </>
            ) : (
              <>
                <BellOff size={20} color="#EF4444" />
                <Text style={styles.notificationStatusText}>Chưa bật thông báo</Text>
              </>
            )}
          </View>
        </View>

        <View style={styles.queueCard}>
          <Text style={styles.queueLabel}>Số thứ tự của bạn</Text>
          <Text style={styles.queueNumber}>{bookingData.queueNumber}</Text>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Khách hàng:</Text>
            <Text style={styles.infoValue}>{bookingData.customerName}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Dịch vụ:</Text>
            <Text style={styles.infoValue}>{bookingData.serviceName}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Giờ hẹn:</Text>
            <Text style={styles.infoValue}>{bookingData.time}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Ngày:</Text>
            <Text style={styles.infoValue}>{new Date(bookingData.date).toLocaleDateString('vi-VN')}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Trạng thái:</Text>
            <Text style={[styles.infoValue, styles.statusBadge]}>
              {bookingData.status === 'confirmed' ? 'Đã xác nhận' : bookingData.status}
            </Text>
          </View>
        </View>

        <View style={styles.instructionCard}>
          <Text style={styles.instructionTitle}>📱 Bạn sẽ nhận thông báo khi:</Text>
          <Text style={styles.instructionText}>• Sắp đến lượt của bạn</Text>
          <Text style={styles.instructionText}>• Đã đến lượt của bạn</Text>
          <Text style={styles.instructionText}>• Cần thông báo quan trọng khác</Text>
          <Text style={styles.instructionNote}>Vui lòng giữ app mở hoặc bật thông báo để không bỏ lỡ!</Text>
        </View>

        <TouchableOpacity
          style={styles.scanAgainButton}
          onPress={() => {
            setBookingData(null);
            setShowScanner(true);
            setScanned(false);
          }}
        >
          <QrCodeIcon size={20} color="#000000" />
          <Text style={styles.scanAgainText}>Quét mã khác</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <ChevronLeft size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Theo dõi lịch hẹn</Text>
          <View style={{ width: 40 }} />
        </View>

        {showScanner ? (
          <>
            {renderScanner()}
            <View style={styles.instructions}>
              <Text style={styles.instructionsTitle}>Hướng dẫn</Text>
              <Text style={styles.instructionsText}>
                Quét mã QR trên phiếu số bạn nhận được từ kiosk để theo dõi và nhận thông báo khi đến lượt
              </Text>
            </View>
          </>
        ) : (
          renderBookingInfo()
        )}
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#1F1F1F",
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: "#FFFFFF",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    color: "#FFFFFF",
    marginTop: 16,
  },
  permissionText: {
    fontSize: 18,
    color: "#FFFFFF",
    textAlign: "center",
    marginTop: 16,
    marginBottom: 20,
  },
  permissionButton: {
    backgroundColor: "#E8C4BC",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  permissionButtonText: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#000000",
  },
  cameraContainer: {
    flex: 1,
    position: "relative",
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  scanArea: {
    width: 250,
    height: 250,
    position: "relative",
  },
  corner: {
    position: "absolute",
    width: 40,
    height: 40,
    borderColor: "#E8C4BC",
  },
  cornerTopLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
  },
  cornerTopRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
  },
  cornerBottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
  },
  cornerBottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
  },
  processingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    justifyContent: "center",
    alignItems: "center",
  },
  processingText: {
    fontSize: 18,
    color: "#FFFFFF",
    marginTop: 16,
  },
  instructions: {
    padding: 20,
    backgroundColor: "#1F1F1F",
    borderTopWidth: 1,
    borderTopColor: "#2F2F2F",
  },
  instructionsTitle: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: "#FFFFFF",
    marginBottom: 8,
  },
  instructionsText: {
    fontSize: 14,
    color: "#9CA3AF",
    lineHeight: 20,
  },
  bookingContainer: {
    flex: 1,
    padding: 20,
  },
  statusCard: {
    backgroundColor: "#1F1F1F",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: "#10B981",
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: "#FFFFFF",
    marginBottom: 12,
  },
  notificationStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  notificationStatusText: {
    fontSize: 14,
    color: "#9CA3AF",
  },
  queueCard: {
    backgroundColor: "#E8C4BC",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    marginBottom: 16,
  },
  queueLabel: {
    fontSize: 16,
    color: "#1F1F1F",
    marginBottom: 8,
  },
  queueNumber: {
    fontSize: 64,
    fontWeight: "700" as const,
    color: "#000000",
  },
  infoCard: {
    backgroundColor: "#1F1F1F",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#2F2F2F",
  },
  infoLabel: {
    fontSize: 14,
    color: "#9CA3AF",
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#FFFFFF",
  },
  statusBadge: {
    backgroundColor: "#10B981",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
    color: "#000000",
  },
  instructionCard: {
    backgroundColor: "#1F1F1F",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  instructionTitle: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: "#FFFFFF",
    marginBottom: 12,
  },
  instructionText: {
    fontSize: 14,
    color: "#9CA3AF",
    marginBottom: 8,
    lineHeight: 20,
  },
  instructionNote: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 8,
    fontStyle: "italic" as const,
  },
  scanAgainButton: {
    backgroundColor: "#E8C4BC",
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 40,
  },
  scanAgainText: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#000000",
  },
});
