import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, Stack, useRouter } from "expo-router";
import { useState } from "react";
import { Clock, User, Mail, Phone, ChevronLeft } from "lucide-react-native";
import { salons } from "@/data/salons";
import { services } from "@/data/services";
import { saveBooking } from "@/services/firebase";
import { notifyAdminNewBooking } from "@/services/notification";

export default function BookingScreen() {
  const { salonId, serviceIds } = useLocalSearchParams<{ salonId: string; serviceIds: string }>();
  const router = useRouter();
  
  console.log('🔍 Booking screen params:', { salonId, serviceIds });
  
  const salon = salons.find(s => s.id === salonId);
  const selectedServiceIds = serviceIds?.split(',') || [];
  const selectedServices = services.filter(s => selectedServiceIds.includes(s.id));
  
  console.log('✅ Found salon:', salon?.name);
  console.log('📋 Selected service IDs:', selectedServiceIds);
  console.log('✅ Found services:', selectedServices.map(s => s.name));

  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!salon || selectedServices.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Booking information not found</Text>
      </SafeAreaView>
    );
  }

  const totalPrice = selectedServices.reduce((sum, s) => sum + s.price, 0);
  const totalDuration = selectedServices.reduce((sum, s) => sum + s.duration, 0);

  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 9; hour <= 18; hour++) {
      slots.push(`${hour.toString().padStart(2, '0')}:00`);
      if (hour < 18) {
        slots.push(`${hour.toString().padStart(2, '0')}:30`);
      }
    }
    return slots;
  };

  const generateDates = () => {
    const dates = [];
    const today = new Date();
    for (let i = 0; i < 14; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push(date);
    }
    return dates;
  };

  const timeSlots = generateTimeSlots();
  const availableDates = generateDates();

  const handleSubmit = async () => {
    if (!selectedDate || !selectedTime || !customerName || !customerEmail || !customerPhone) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setIsSubmitting(true);

    try {
      console.log('🚀 Submitting booking...');
      console.log('Salon ID:', salon.id);
      console.log('Selected services:', selectedServices.map(s => ({ id: s.id, name: s.name })));
      
      console.log(`📝 Saving single booking with ${selectedServices.length} services (pending approval)`);
      const bookingId = await saveBooking({
        customerName,
        customerEmail,
        customerPhone,
        salonId: salon.id,
        serviceIds: selectedServices.map(s => s.id),
        date: selectedDate,
        time: selectedTime,
        status: 'pending',
        bookingType: 'online',
      });

      // Gửi push cho admin (chuông khi có lịch mới, dù app mở hay đóng)
      const serviceName = selectedServices.map(s => s.name).join(', ');
      notifyAdminNewBooking({
        bookingId,
        customerName,
        serviceName,
        date: selectedDate,
        time: selectedTime,
      }).catch(() => {});

      // Thông báo xác nhận chỉ gửi khi admin duyệt (trong admin-bookings)

      Alert.alert(
        '📩 Yêu cầu đặt lịch đã gửi',
        `Yêu cầu đặt ${selectedServices.length} dịch vụ của quý khách đã được gửi đến salon.\n\n⏳ Salon sẽ kiểm tra và xác nhận lịch. Sau khi được duyệt, quý khách sẽ nhận thông báo qua Email và WhatsApp.\n\n💡 Mã yêu cầu: ${bookingId.substring(0, 8)}...\n\nVui lòng kiểm tra mục "Bookings" để theo dõi trạng thái.`,
        [
          {
            text: '✓ Đã hiểu',
            onPress: () => router.push('/(tabs)/bookings'),
          },
        ]
      );
    } catch (error: any) {
      console.error('❌ Booking error:', error);
      const errorMessage = error?.message || 'Failed to submit booking';
      Alert.alert('Error', `${errorMessage}\n\nPlease try again or contact support.`);
    } finally {
      setIsSubmitting(false);
    }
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
          <Text style={styles.headerTitle}>Book Service</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <View style={styles.serviceCard}>
              <Text style={styles.serviceName}>Dịch vụ đã chọn ({selectedServices.length})</Text>
              {selectedServices.map((service) => (
                <View key={service.id} style={styles.serviceItem}>
                  <View style={styles.serviceItemInfo}>
                    <Text style={styles.serviceItemName}>{service.name}</Text>
                    <Text style={styles.serviceItemDuration}>{service.duration} min</Text>
                  </View>
                  <Text style={styles.serviceItemPrice}>€{service.price}</Text>
                </View>
              ))}
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Tổng cộng</Text>
                <View style={styles.totalInfo}>
                  <Text style={styles.totalDuration}>{totalDuration} phút</Text>
                  <Text style={styles.totalPrice}>€{totalPrice}</Text>
                </View>
              </View>
              <Text style={styles.salonName}>{salon.name}</Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Select Date</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateScroll}>
                <View style={styles.dateList}>
                  {availableDates.map((date) => {
                    const dateStr = date.toISOString().split('T')[0];
                    const isSelected = selectedDate === dateStr;
                    
                    return (
                      <TouchableOpacity
                        key={dateStr}
                        style={[styles.dateCard, isSelected && styles.dateCardSelected]}
                        onPress={() => setSelectedDate(dateStr)}
                        activeOpacity={0.7}
                      >
                        <Text style={[styles.dateDay, isSelected && styles.dateTextSelected]}>
                          {date.toLocaleDateString('en-US', { weekday: 'short' })}
                        </Text>
                        <Text style={[styles.dateNumber, isSelected && styles.dateTextSelected]}>
                          {date.getDate()}
                        </Text>
                        <Text style={[styles.dateMonth, isSelected && styles.dateTextSelected]}>
                          {date.toLocaleDateString('en-US', { month: 'short' })}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </ScrollView>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Select Time</Text>
              <View style={styles.timeGrid}>
                {timeSlots.map((time) => {
                  const isSelected = selectedTime === time;
                  
                  return (
                    <TouchableOpacity
                      key={time}
                      style={[styles.timeSlot, isSelected && styles.timeSlotSelected]}
                      onPress={() => setSelectedTime(time)}
                      activeOpacity={0.7}
                    >
                      <Clock size={16} color={isSelected ? "#000000" : "#9CA3AF"} />
                      <Text style={[styles.timeText, isSelected && styles.timeTextSelected]}>
                        {time}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Your Information</Text>
              
              <View style={styles.inputContainer}>
                <View style={styles.inputIcon}>
                  <User size={20} color="#9CA3AF" />
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="Full Name"
                  placeholderTextColor="#6B7280"
                  value={customerName}
                  onChangeText={setCustomerName}
                />
              </View>

              <View style={styles.inputContainer}>
                <View style={styles.inputIcon}>
                  <Mail size={20} color="#9CA3AF" />
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="Email"
                  placeholderTextColor="#6B7280"
                  value={customerEmail}
                  onChangeText={setCustomerEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputContainer}>
                <View style={styles.inputIcon}>
                  <Phone size={20} color="#9CA3AF" />
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="Phone Number"
                  placeholderTextColor="#6B7280"
                  value={customerPhone}
                  onChangeText={setCustomerPhone}
                  keyboardType="phone-pad"
                />
              </View>
            </View>

            <TouchableOpacity
              style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={isSubmitting}
              activeOpacity={0.8}
            >
              <Text style={styles.submitButtonText}>
                {isSubmitting ? 'Submitting...' : 'Confirm Booking'}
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
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  serviceCard: {
    backgroundColor: "#1F1F1F",
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  serviceName: {
    fontSize: 22,
    fontWeight: "700" as const,
    color: "#FFFFFF",
    marginBottom: 8,
  },
  serviceDescription: {
    fontSize: 14,
    color: "#9CA3AF",
    marginBottom: 16,
    lineHeight: 20,
  },
  serviceInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#2F2F2F",
  },
  serviceInfoText: {
    fontSize: 14,
    color: "#9CA3AF",
  },
  servicePrice: {
    fontSize: 24,
    fontWeight: "700" as const,
    color: "#E8C4BC",
  },
  salonName: {
    fontSize: 14,
    color: "#9CA3AF",
  },
  serviceItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#2F2F2F",
  },
  serviceItemInfo: {
    flex: 1,
  },
  serviceItemName: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: "#FFFFFF",
    marginBottom: 4,
  },
  serviceItemDuration: {
    fontSize: 13,
    color: "#9CA3AF",
  },
  serviceItemPrice: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: "#E8C4BC",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 16,
    marginTop: 8,
    borderTopWidth: 2,
    borderTopColor: "#2F2F2F",
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: "#FFFFFF",
  },
  totalInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  totalDuration: {
    fontSize: 14,
    color: "#9CA3AF",
  },
  totalPrice: {
    fontSize: 24,
    fontWeight: "700" as const,
    color: "#E8C4BC",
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
  dateScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  dateList: {
    flexDirection: "row",
    gap: 12,
  },
  dateCard: {
    backgroundColor: "#1F1F1F",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    minWidth: 70,
    borderWidth: 2,
    borderColor: "transparent",
  },
  dateCardSelected: {
    backgroundColor: "#E8C4BC",
    borderColor: "#E8C4BC",
  },
  dateDay: {
    fontSize: 12,
    color: "#9CA3AF",
    marginBottom: 4,
    fontWeight: "600" as const,
  },
  dateNumber: {
    fontSize: 24,
    fontWeight: "700" as const,
    color: "#FFFFFF",
    marginBottom: 2,
  },
  dateMonth: {
    fontSize: 12,
    color: "#9CA3AF",
    fontWeight: "600" as const,
  },
  dateTextSelected: {
    color: "#000000",
  },
  timeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  timeSlot: {
    backgroundColor: "#1F1F1F",
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 2,
    borderColor: "transparent",
  },
  timeSlotSelected: {
    backgroundColor: "#E8C4BC",
    borderColor: "#E8C4BC",
  },
  timeText: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#9CA3AF",
  },
  timeTextSelected: {
    color: "#000000",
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
  submitButton: {
    backgroundColor: "#E8C4BC",
    borderRadius: 12,
    paddingVertical: 18,
    alignItems: "center",
    marginTop: 8,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: "#000000",
  },
  errorText: {
    fontSize: 16,
    color: "#FFFFFF",
    textAlign: "center",
    marginTop: 40,
  },
});
