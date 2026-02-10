import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { User, QrCode, Printer } from "lucide-react-native";
import { salons } from "@/data/salons";
import { services as allServices } from "@/data/services";
import { saveBooking } from "@/services/firebase";
import { printQueueTicket } from "@/services/printer";

export default function KioskScreen() {
  const router = useRouter();
  const [customerName, setCustomerName] = useState('');

  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const salon = salons[0];
  const salonServices = allServices.filter(s => salon.services.includes(s.id));

  const toggleService = (serviceId: string) => {
    if (selectedServices.includes(serviceId)) {
      setSelectedServices(selectedServices.filter(id => id !== serviceId));
    } else {
      setSelectedServices([...selectedServices, serviceId]);
    }
  };

  const handleWalkInBooking = async () => {
    if (!customerName.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên khách hàng');
      return;
    }

    if (selectedServices.length === 0) {
      Alert.alert('Lỗi', 'Vui lòng chọn ít nhất 1 dịch vụ');
      return;
    }

    setIsProcessing(true);

    try {
      const now = new Date();
      const date = now.toISOString().split('T')[0];
      const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

      const bookingId = await saveBooking({
        customerName,
        customerEmail: `walkin-${Date.now()}@kiosk.local`,
        customerPhone: '',
        salonId: salon.id,
        serviceIds: selectedServices,
        date,
        time,
        status: 'confirmed',
        bookingType: 'walkin',
      });

      const queueNumber = Math.floor(Math.random() * 900) + 100;

      const printed = await printQueueTicket({
        queueNumber,
        customerName,
        serviceName: selectedServices.map(id => 
          allServices.find(s => s.id === id)?.name
        ).join(', '),
        time,
        date,
        bookingId: bookingId,
      });

      Alert.alert(
        '✅ Đặt lịch thành công!',
        `Số thứ tự của bạn: ${queueNumber}\n\n${printed ? '🖨️ Đã in phiếu số thành công!\n\n💡 Scan mã QR trên phiếu để nhận thông báo khi đến lượt' : '⚠️ Không thể in phiếu, vui lòng liên hệ nhân viên'}`,
        [
          {
            text: 'Hoàn tất',
            onPress: () => {
              setCustomerName('');
              setSelectedServices([]);
            },
          },
        ]
      );
    } catch (error: any) {
      console.error('❌ Walk-in booking error:', error);
      Alert.alert('Lỗi', 'Không thể đặt lịch. Vui lòng thử lại hoặc liên hệ nhân viên.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Kiosk - Walk-in Booking</Text>
          <TouchableOpacity
            style={styles.scanButton}
            onPress={() => router.push('/kiosk-scan' as any)}
            activeOpacity={0.7}
          >
            <QrCode size={24} color="#000000" />
            <Text style={styles.scanButtonText}>Scan QR</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <View style={styles.welcomeCard}>
              <Text style={styles.welcomeTitle}>Chào mừng đến với {salon.name}</Text>
              <Text style={styles.welcomeSubtitle}>Vui lòng điền thông tin để đặt lịch</Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Thông tin khách hàng</Text>
              
              <View style={styles.inputContainer}>
                <View style={styles.inputIcon}>
                  <User size={20} color="#9CA3AF" />
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="Họ và tên *"
                  placeholderTextColor="#6B7280"
                  value={customerName}
                  onChangeText={setCustomerName}
                />
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Chọn dịch vụ ({selectedServices.length})</Text>
              
              {salonServices.map((service) => {
                const isSelected = selectedServices.includes(service.id);
                
                return (
                  <TouchableOpacity
                    key={service.id}
                    style={[styles.serviceCard, isSelected && styles.serviceCardSelected]}
                    onPress={() => toggleService(service.id)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.serviceInfo}>
                      <Text style={[styles.serviceName, isSelected && styles.serviceNameSelected]}>
                        {service.name}
                      </Text>
                      <Text style={[styles.serviceDescription, isSelected && styles.serviceDescriptionSelected]}>
                        {service.description}
                      </Text>
                      <Text style={[styles.serviceDuration, isSelected && styles.serviceDurationSelected]}>
                        {service.duration} phút
                      </Text>
                    </View>
                    <Text style={[styles.servicePrice, isSelected && styles.servicePriceSelected]}>
                      €{service.price}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={[styles.submitButton, isProcessing && styles.submitButtonDisabled]}
              onPress={handleWalkInBooking}
              disabled={isProcessing}
              activeOpacity={0.8}
            >
              <Printer size={24} color="#000000" />
              <Text style={styles.submitButtonText}>
                {isProcessing ? 'Đang xử lý...' : 'Xác nhận & In số'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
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
  headerTitle: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: "#FFFFFF",
  },
  scanButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#E8C4BC",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  scanButtonText: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#000000",
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  welcomeCard: {
    backgroundColor: "#1F1F1F",
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: "#E8C4BC",
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: "700" as const,
    color: "#FFFFFF",
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: "#9CA3AF",
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: "#FFFFFF",
    marginBottom: 16,
  },
  inputContainer: {
    backgroundColor: "#1F1F1F",
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    borderWidth: 2,
    borderColor: "transparent",
  },
  inputIcon: {
    paddingLeft: 16,
    paddingRight: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    paddingRight: 16,
    fontSize: 16,
    color: "#FFFFFF",
  },
  serviceCard: {
    backgroundColor: "#1F1F1F",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },
  serviceCardSelected: {
    backgroundColor: "#E8C4BC",
    borderColor: "#E8C4BC",
  },
  serviceInfo: {
    flex: 1,
  },
  serviceName: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#FFFFFF",
    marginBottom: 4,
  },
  serviceNameSelected: {
    color: "#000000",
  },
  serviceDescription: {
    fontSize: 13,
    color: "#9CA3AF",
    marginBottom: 4,
  },
  serviceDescriptionSelected: {
    color: "#1F1F1F",
  },
  serviceDuration: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  serviceDurationSelected: {
    color: "#1F1F1F",
  },
  servicePrice: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: "#E8C4BC",
    marginLeft: 16,
  },
  servicePriceSelected: {
    color: "#000000",
  },
  submitButton: {
    backgroundColor: "#E8C4BC",
    borderRadius: 12,
    paddingVertical: 18,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
    marginTop: 8,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: "#000000",
  },
});
