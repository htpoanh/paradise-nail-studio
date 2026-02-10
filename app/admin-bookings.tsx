import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, Alert, Modal, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import * as Clipboard from "expo-clipboard";
import { ArrowLeft, ChevronRight, Plus, Edit3, Trash2, Phone, Clock, Users, CheckCircle, Calendar, XCircle, Copy } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useState, useEffect, useRef, useCallback } from "react";
import { subscribeToBookings, updateBooking, deleteBooking, saveBooking, saveAdminPushToken } from "@/services/firebase";
import { sendBookingConfirmationNotifications } from "@/services/notification";
import { Booking } from "@/types";
import { salons } from "@/data/salons";

interface HourlySlot {
  hour: string;
  bookings: Booking[];
  count: number;
}

export default function StoreManagerScreen() {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [hourlySlots, setHourlySlots] = useState<HourlySlot[]>([]);
  const [currentQueue, setCurrentQueue] = useState<Booking[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const pendingAlertShownRef = useRef(false);
  const knownBookingIdsRef = useRef<Set<string>>(new Set());
  const isInitialLoadRef = useRef(true);
  const [newBookingsQueue, setNewBookingsQueue] = useState<Booking[]>([]);
  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    time: '09:00',
    bookingType: 'online' as 'online' | 'walkin',
  });
  const [adminPushToken, setAdminPushToken] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToBookings((updatedBookings) => {
      console.log('Real-time bookings update:', updatedBookings.length);
      setBookings(updatedBookings);

      // Lần đầu load: chỉ lưu danh sách id, không popup
      if (isInitialLoadRef.current) {
        updatedBookings.forEach((b) => knownBookingIdsRef.current.add(b.id));
        isInitialLoadRef.current = false;
        return;
      }

      // Phát hiện booking MỚI (pending, chưa từng thấy id)
      const newPending = updatedBookings.filter(
        (b) => b.status === "pending" && !knownBookingIdsRef.current.has(b.id)
      );
      if (newPending.length === 0) return;

      newPending.forEach((b) => knownBookingIdsRef.current.add(b.id));

      // Reo chuông / rung (kiểu Lieferando)
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      } catch (_) {}

      setNewBookingsQueue((prev) => [...prev, ...newPending]);
    });

    return () => unsubscribe();
  }, []);

  // Mỗi lần admin vào màn hình: reset để có thể hiện popup lại nếu vẫn còn lịch chờ xác nhận
  useFocusEffect(
    useCallback(() => {
      pendingAlertShownRef.current = false;
      return () => {};
    }, [])
  );

  // Đăng ký push và lưu token admin để nhận chuông khi có booking mới (dù app mở hay đóng)
  useFocusEffect(
    useCallback(() => {
      if (Platform.OS === 'web' || !Device.isDevice) return;
      (async () => {
        try {
          const { status: existing } = await Notifications.getPermissionsAsync();
          let final = existing;
          if (existing !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            final = status;
          }
          if (final !== 'granted') return;
          const tokenData = await Notifications.getExpoPushTokenAsync({
            projectId: process.env.EXPO_PUBLIC_EAS_PROJECT_ID || undefined,
          });
          const token = tokenData?.data;
          if (token) {
            setAdminPushToken(token);
            await saveAdminPushToken(token);
          }
        } catch (e) {
          console.warn('Admin push token registration:', e);
        }
      })();
      return () => {};
    }, [])
  );

  // Popup nhắc admin: có lịch hẹn chờ xác nhận (chỉ phía admin)
  useEffect(() => {
    if (bookings.length === 0) return;
    const pendingCount = bookings.filter((b) => b.status === "pending").length;
    if (pendingCount > 0 && !pendingAlertShownRef.current) {
      pendingAlertShownRef.current = true;
      Alert.alert(
        "⏳ Lịch hẹn chờ xác nhận",
        `Bạn có ${pendingCount} lịch hẹn từ khách chưa được xác nhận. Vui lòng kiểm tra và bấm "Xác nhận & Gửi thông báo" để duyệt và gửi Email/WhatsApp cho khách.`,
        [{ text: "Đã hiểu" }]
      );
    }
  }, [bookings]);

  useEffect(() => {
    const todayBookings = bookings.filter(b => b.date === selectedDate && b.status !== 'cancelled');
    
    const slots: { [key: string]: Booking[] } = {};
    for (let hour = 9; hour <= 20; hour++) {
      const hourStr = `${hour.toString().padStart(2, '0')}:00`;
      slots[hourStr] = [];
    }

    todayBookings.forEach(booking => {
      const hour = booking.time.split(':')[0] + ':00';
      if (slots[hour]) {
        slots[hour].push(booking);
      }
    });

    const hourlyData: HourlySlot[] = Object.entries(slots).map(([hour, bookings]) => ({
      hour,
      bookings,
      count: bookings.length,
    }));

    setHourlySlots(hourlyData);

    const upcomingBookings = todayBookings
      .filter(b => b.status === 'confirmed')
      .sort((a, b) => a.time.localeCompare(b.time));
    setCurrentQueue(upcomingBookings);
  }, [bookings, selectedDate]);

  const handleCallNext = async () => {
    if (currentQueue.length === 0) {
      Alert.alert('Thông báo', 'Không có khách hàng đang chờ');
      return;
    }

    const nextCustomer = currentQueue[0];
    
    try {
      console.log('📞 Calling next customer:', nextCustomer.customerName);
      console.log('📱 Updating booking status to "ready" to trigger notification...');
      
      await updateBooking(nextCustomer.id, { status: 'ready' as any });
      
      console.log('✅ Booking status updated - notification sent!');
      
      Alert.alert(
        '📞 Đã gọi khách hàng',
        `Đã gửi thông báo đến:\n\n👤 ${nextCustomer.customerName}\n💅 ${nextCustomer.services.map(s => s.name).join(', ')}\n⏰ ${nextCustomer.time}\n📱 ${nextCustomer.customerPhone || 'Chưa có SĐT'}\n\nKhách hàng sẽ nhận thông báo rung trên điện thoại!`,
        [
          { text: 'OK', style: 'cancel' },
          {
            text: 'Bắt đầu phục vụ',
            onPress: async () => {
              await updateBooking(nextCustomer.id, { status: 'in-service' as any });
              Alert.alert('✅ Thành công', 'Đã chuyển sang trạng thái đang phục vụ');
            },
          },
          {
            text: 'Hoàn thành',
            style: 'default',
            onPress: async () => {
              await updateBooking(nextCustomer.id, { status: 'completed' });
              Alert.alert('✅ Thành công', 'Đã hoàn thành dịch vụ cho khách hàng');
            },
          },
        ]
      );
    } catch (error: any) {
      console.error('❌ Error calling next customer:', error);
      Alert.alert('❌ Lỗi', `Không thể gọi khách hàng: ${error?.message || 'Unknown error'}`);
    }
  };

  const handleNewBookingAccept = useCallback(async (booking: Booking) => {
    try {
      await updateBooking(booking.id, { status: "confirmed" });
      await sendBookingConfirmationNotifications({ ...booking, status: "confirmed" });
      setNewBookingsQueue((prev) => prev.filter((b) => b.id !== booking.id));
    } catch (e: any) {
      Alert.alert("Lỗi", e?.message || "Không thể xác nhận");
    }
  }, []);

  const handleNewBookingReject = useCallback(async (booking: Booking) => {
    try {
      await updateBooking(booking.id, { status: "cancelled" });
      setNewBookingsQueue((prev) => prev.filter((b) => b.id !== booking.id));
    } catch (e: any) {
      Alert.alert("Lỗi", e?.message || "Không thể hủy");
    }
  }, []);

  const handleConfirmBooking = async (bookingId: string) => {
    console.log('============ CONFIRM BOOKING START ============');
    console.log('Booking ID:', bookingId);
    console.log('Current bookings state:', bookings.length);
    
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) {
      Alert.alert('❌ Lỗi', 'Không tìm thấy lịch hẹn');
      return;
    }
    
    Alert.alert(
      '🔄 Xác nhận lịch hẹn',
      'Bạn có chắc chắn muốn xác nhận lịch hẹn này? Hệ thống sẽ tự động gửi thông báo qua WhatsApp và Email.',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xác nhận & Gửi thông báo',
          onPress: async () => {
            try {
              console.log('Calling updateBooking...');
              const result = await updateBooking(bookingId, { status: 'confirmed' });
              console.log('updateBooking result:', result);
              console.log('✅ Booking confirmed successfully');
              
              console.log('📬 Sending notifications...');
              const notificationResults = await sendBookingConfirmationNotifications({
                ...booking,
                status: 'confirmed',
              });
              
              const notificationMessage = [];
              if (notificationResults.whatsapp) {
                notificationMessage.push('✅ WhatsApp đã gửi');
              } else {
                notificationMessage.push('⚠️ WhatsApp chưa gửi');
              }
              
              if (notificationResults.email) {
                notificationMessage.push('✅ Email đã gửi');
              } else {
                notificationMessage.push('⚠️ Email chưa gửi');
              }
              
              Alert.alert(
                '✅ Xác nhận thành công', 
                `Đã xác nhận lịch hẹn\n\n${notificationMessage.join('\n')}`
              );
            } catch (error: any) {
              console.error('❌ Error confirming booking:', error);
              console.error('Error message:', error?.message);
              console.error('Error stack:', error?.stack);
              Alert.alert('❌ Lỗi', `Không thể xác nhận: ${error?.message || JSON.stringify(error)}`);
            }
          },
        },
      ]
    );
    
    console.log('============ CONFIRM BOOKING END ============');
  };

  const handleDeleteBooking = (bookingId: string) => {
    Alert.alert(
      'Xác nhận xóa',
      'Bạn có chắc chắn muốn xóa lịch hẹn này?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteBooking(bookingId);
              Alert.alert('Thành công', 'Đã xóa lịch hẉn');
            } catch {
              Alert.alert('Lỗi', 'Không thể xóa lịch hẹn');
            }
          },
        },
      ]
    );
  };

  const handleSaveBooking = async () => {
    if (!form.customerName || !form.time) {
      Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin');
      return;
    }

    try {
      if (editingBooking) {
        await updateBooking(editingBooking.id, {
          customerName: form.customerName,
          customerEmail: form.customerEmail,
          customerPhone: form.customerPhone,
          time: form.time,
        });
        Alert.alert('Thành công', 'Đã cập nhật lịch hẹn');
      } else {
        await saveBooking({
          customerName: form.customerName,
          customerEmail: form.customerEmail,
          customerPhone: form.customerPhone,
          salonId: salons[0].id,
          serviceIds: ['service1'],
          date: selectedDate,
          time: form.time,
          status: 'confirmed',
        });
        Alert.alert('Thành công', 'Đã tạo lịch hẹn mới');
      }
      setShowAddModal(false);
      setEditingBooking(null);
      setForm({
        customerName: '',
        customerEmail: '',
        customerPhone: '',
        time: '09:00',
        bookingType: 'online',
      });
    } catch {
      Alert.alert('Lỗi', 'Không thể lưu lịch hẹn');
    }
  };

  const handleEditBooking = (booking: Booking) => {
    setEditingBooking(booking);
    setForm({
      customerName: booking.customerName,
      customerEmail: booking.customerEmail,
      customerPhone: booking.customerPhone || '',
      time: booking.time,
      bookingType: booking.bookingType || 'online',
    });
    setShowAddModal(true);
  };

  const getSlotColor = (count: number) => {
    if (count >= 30) return '#EF4444';
    if (count >= 20) return '#F59E0B';
    if (count >= 10) return '#10B981';
    return '#6B7280';
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Quản lý Cửa hàng</Text>
          <Text style={styles.headerSubtitle}>Store Manager - Call Center</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>MANAGER</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            setEditingBooking(null);
            setForm({
              customerName: '',
              customerEmail: '',
              customerPhone: '',
              time: '09:00',
              bookingType: 'online',
            });
            setShowAddModal(true);
          }}
        >
          <Plus size={20} color="#000000" />
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.dateSelector} onPress={() => setShowDatePicker(true)}>
        <View style={styles.dateDisplay}>
          <Calendar size={20} color="#E8C4BC" />
          <Text style={styles.dateText}>
            {new Date(selectedDate + 'T00:00:00').toLocaleDateString('vi-VN', { 
              weekday: 'long',
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </Text>
        </View>
        <Text style={styles.totalBookings}>
          Tổng: {bookings.filter(b => b.date === selectedDate && b.status !== 'cancelled').length} lịch hẹn
        </Text>
      </TouchableOpacity>

      {adminPushToken ? (
        <View style={styles.pushTokenRow}>
          <Text style={styles.pushTokenLabel}>🔔 Chuông lịch mới: token đã lưu</Text>
          <TouchableOpacity
            style={styles.copyTokenButton}
            onPress={async () => {
              try {
                await Clipboard.setStringAsync(adminPushToken);
                Alert.alert('Đã copy', 'Dán vào backend (Vercel/host) → env EXPO_PUSH_TOKEN_ADMIN');
              } catch (_) {
                Alert.alert('Lỗi', 'Không thể sao chép');
              }
            }}
          >
            <Copy size={16} color="#000" />
            <Text style={styles.copyTokenText}>Sao chép token</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <View style={styles.splitContainer}>
        <View style={styles.leftPanel}>
          <Text style={styles.panelTitle}>Lịch hẹn theo giờ</Text>
          <ScrollView 
            style={styles.slotScroll} 
            contentContainerStyle={styles.slotScrollContent}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled={true}
          >
            {hourlySlots.map((slot) => (
              <View key={slot.hour} style={styles.slotCard}>
                <View style={styles.slotHeader}>
                  <Text style={styles.slotTime}>{slot.hour}</Text>
                  <View style={[styles.slotBadge, { backgroundColor: getSlotColor(slot.count) }]}>
                    <Text style={styles.slotCount}>{slot.count}/30</Text>
                  </View>
                </View>
                {slot.bookings.length > 0 && (
                  <View style={styles.slotBookings}>
                    {slot.bookings.map((booking) => (
                      <View key={booking.id} style={styles.miniBookingCard}>
                        <View style={styles.miniBookingInfo}>
                          <Text style={styles.miniCustomerName}>{booking.customerName}</Text>
                          <Text style={styles.miniServiceName}>{booking.services.map(s => s.name).join(', ')}</Text>
                          <View style={styles.miniBookingMeta}>
                            <Text style={[styles.miniStatus, { color: booking.status === 'pending' ? '#EF4444' : '#10B981' }]}>
                              {booking.status === 'pending' ? 'Chờ xác nhận' : 'Đã xác nhận'}
                            </Text>
                            {booking.bookingType === 'walkin' && (
                              <Text style={styles.walkinBadge}>Walk-in</Text>
                            )}
                          </View>
                        </View>
                        <View style={styles.miniActions}>
                          {booking.status === 'pending' && (
                            <TouchableOpacity 
                              onPress={() => {
                                console.log('🔴🔴🔴 BUTTON PRESSED! 🔴🔴🔴');
                                console.log('Booking ID:', booking.id);
                                console.log('Booking status:', booking.status);
                                handleConfirmBooking(booking.id);
                              }}
                              style={styles.confirmButton}
                              activeOpacity={0.6}
                              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                              <CheckCircle size={20} color="#FFFFFF" />
                            </TouchableOpacity>
                          )}
                          <TouchableOpacity 
                            onPress={() => handleEditBooking(booking)}
                            style={styles.actionButton}
                            activeOpacity={0.7}
                          >
                            <Edit3 size={16} color="#E8C4BC" />
                          </TouchableOpacity>
                          <TouchableOpacity 
                            onPress={() => handleDeleteBooking(booking.id)}
                            style={styles.actionButton}
                            activeOpacity={0.7}
                          >
                            <Trash2 size={16} color="#EF4444" />
                          </TouchableOpacity>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            ))}
          </ScrollView>
        </View>

        <View style={styles.rightPanel}>
          <Text style={styles.panelTitle}>Hàng đợi</Text>
          <View style={styles.queueStats}>
            <View style={styles.statItem}>
              <Users size={20} color="#E8C4BC" />
              <Text style={styles.statNumber}>{currentQueue.length}</Text>
              <Text style={styles.statLabel}>Đang chờ</Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.callNextButton, currentQueue.length === 0 && styles.callNextButtonDisabled]}
            onPress={handleCallNext}
            disabled={currentQueue.length === 0}
          >
            <Phone size={20} color="#000000" />
            <Text style={styles.callNextText}>Gọi khách tiếp theo</Text>
            <ChevronRight size={24} color="#000000" />
          </TouchableOpacity>

          <ScrollView style={styles.queueScroll} showsVerticalScrollIndicator={false}>
            {currentQueue.map((booking, index) => (
              <View key={booking.id} style={styles.queueCard}>
                <View style={styles.queueNumber}>
                  <Text style={styles.queueNumberText}>{index + 1}</Text>
                </View>
                <View style={styles.queueInfo}>
                  <Text style={styles.queueCustomerName}>{booking.customerName}</Text>
                  <Text style={styles.queueService}>{booking.services.map(s => s.name).join(', ')}</Text>
                  <View style={styles.queueMeta}>
                    <Clock size={14} color="#9CA3AF" />
                    <Text style={styles.queueTime}>{booking.time}</Text>
                  </View>
                  {booking.customerPhone && (
                    <View style={styles.queueMeta}>
                      <Phone size={14} color="#9CA3AF" />
                      <Text style={styles.queuePhone}>{booking.customerPhone}</Text>
                    </View>
                  )}
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      </View>

      <Modal
        visible={showDatePicker}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowDatePicker(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.datePickerModal}>
            <Text style={styles.modalTitle}>Chọn ngày</Text>
            <ScrollView style={styles.dateList} showsVerticalScrollIndicator={false}>
              {Array.from({ length: 30 }, (_, i) => {
                const date = new Date();
                date.setDate(date.getDate() + i);
                const dateStr = date.toISOString().split('T')[0];
                const isSelected = dateStr === selectedDate;
                return (
                  <TouchableOpacity
                    key={dateStr}
                    style={[styles.dateOption, isSelected && styles.dateOptionSelected]}
                    onPress={() => {
                      setSelectedDate(dateStr);
                      setShowDatePicker(false);
                    }}
                  >
                    <View style={styles.dateOptionContent}>
                      <Text style={[styles.dateOptionDay, isSelected && styles.dateOptionTextSelected]}>
                        {date.toLocaleDateString('vi-VN', { weekday: 'short' })}
                      </Text>
                      <Text style={[styles.dateOptionDate, isSelected && styles.dateOptionTextSelected]}>
                        {date.getDate()}
                      </Text>
                      <Text style={[styles.dateOptionMonth, isSelected && styles.dateOptionTextSelected]}>
                        Tháng {date.getMonth() + 1}
                      </Text>
                    </View>
                    {isSelected && (
                      <CheckCircle size={24} color="#000000" />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <TouchableOpacity
              style={styles.closeDatePickerButton}
              onPress={() => setShowDatePicker(false)}
            >
              <Text style={styles.closeDatePickerText}>Đóng</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{editingBooking ? 'Sửa lịch hẹn' : 'Thêm lịch hẹn mới'}</Text>

            <Text style={styles.inputLabel}>Tên khách hàng *</Text>
            <TextInput
              style={styles.input}
              value={form.customerName}
              onChangeText={(text) => setForm({ ...form, customerName: text })}
              placeholder="Nhập tên khách hàng"
              placeholderTextColor="#666"
            />

            <Text style={styles.inputLabel}>Email</Text>
            <TextInput
              style={styles.input}
              value={form.customerEmail}
              onChangeText={(text) => setForm({ ...form, customerEmail: text })}
              placeholder="email@example.com"
              placeholderTextColor="#666"
              keyboardType="email-address"
            />

            <Text style={styles.inputLabel}>Số điện thoại</Text>
            <TextInput
              style={styles.input}
              value={form.customerPhone}
              onChangeText={(text) => setForm({ ...form, customerPhone: text })}
              placeholder="+49..."
              placeholderTextColor="#666"
              keyboardType="phone-pad"
            />

            <Text style={styles.inputLabel}>Thời gian *</Text>
            <TextInput
              style={styles.input}
              value={form.time}
              onChangeText={(text) => setForm({ ...form, time: text })}
              placeholder="HH:MM"
              placeholderTextColor="#666"
            />

            <Text style={styles.inputLabel}>Loại đặt lịch</Text>
            <View style={styles.typeButtons}>
              <TouchableOpacity
                style={[styles.typeButton, form.bookingType === 'online' && styles.typeButtonActive]}
                onPress={() => setForm({ ...form, bookingType: 'online' })}
              >
                <Text style={[styles.typeButtonText, form.bookingType === 'online' && styles.typeButtonTextActive]}>
                  Online
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeButton, form.bookingType === 'walkin' && styles.typeButtonActive]}
                onPress={() => setForm({ ...form, bookingType: 'walkin' })}
              >
                <Text style={[styles.typeButtonText, form.bookingType === 'walkin' && styles.typeButtonTextActive]}>
                  Walk-in
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setShowAddModal(false);
                  setEditingBooking(null);
                }}
              >
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleSaveBooking}
              >
                <Text style={styles.saveButtonText}>Lưu</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Popup Lieferando: booking mới đến – Chấp nhận hoặc Hủy */}
      <Modal
        visible={newBookingsQueue.length > 0}
        transparent
        animationType="fade"
        onRequestClose={() => {}}
      >
        <View style={styles.newBookingOverlay}>
          <View style={styles.newBookingPopup}>
            <Text style={styles.newBookingPopupTitle}>🔔 Lịch hẹn mới</Text>
            <Text style={styles.newBookingPopupSubtitle}>Khách vừa đặt lịch – xác nhận hoặc hủy</Text>
            {newBookingsQueue[0] && (() => {
              const b = newBookingsQueue[0];
              const serviceNames = b.services?.map((s) => s.name).join(", ") || "";
              return (
                <>
                  <View style={styles.newBookingInfo}>
                    <Text style={[styles.newBookingLabel, { marginTop: 0 }]}>👤 Khách</Text>
                    <Text style={styles.newBookingValue}>{b.customerName}</Text>
                    <Text style={styles.newBookingLabel}>💅 Dịch vụ</Text>
                    <Text style={styles.newBookingValue}>{serviceNames}</Text>
                    <Text style={styles.newBookingLabel}>📅 Ngày · ⏰ Giờ</Text>
                    <Text style={styles.newBookingValue}>
                      {b.date} · {b.time}
                    </Text>
                    {b.customerPhone ? (
                      <>
                        <Text style={styles.newBookingLabel}>📱 SĐT</Text>
                        <Text style={styles.newBookingValue}>{b.customerPhone}</Text>
                      </>
                    ) : null}
                  </View>
                  <View style={styles.newBookingActions}>
                    <TouchableOpacity
                      style={[styles.newBookingButton, styles.newBookingButtonReject]}
                      onPress={() => handleNewBookingReject(b)}
                      activeOpacity={0.8}
                    >
                      <XCircle size={22} color="#FFFFFF" />
                      <Text style={styles.newBookingButtonText}>Hủy lịch</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.newBookingButton, styles.newBookingButtonAccept]}
                      onPress={() => handleNewBookingAccept(b)}
                      activeOpacity={0.8}
                    >
                      <CheckCircle size={22} color="#FFFFFF" />
                      <Text style={styles.newBookingButtonText}>Chấp nhận</Text>
                    </TouchableOpacity>
                  </View>
                </>
              );
            })()}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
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
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: "#000000",
    borderBottomWidth: 1,
    borderBottomColor: "#1F1F1F",
  },
  backButton: {
    marginRight: 12,
  },
  headerContent: {
    flex: 1,
    gap: 4,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700" as const,
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: 13,
    color: "#9CA3AF",
  },
  roleBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#E8C4BC",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 4,
  },
  roleText: {
    fontSize: 10,
    fontWeight: "700" as const,
    color: "#000000",
    letterSpacing: 1,
  },
  addButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E8C4BC",
    borderRadius: 20,
  },
  dateSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: "#1F1F1F",
    borderBottomWidth: 1,
    borderBottomColor: "#000000",
  },
  dateDisplay: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  dateText: {
    fontSize: 14,
    color: "#FFFFFF",
    fontWeight: "600" as const,
    textTransform: "capitalize" as const,
  },
  totalBookings: {
    fontSize: 13,
    color: "#9CA3AF",
  },
  pushTokenRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: "#252525",
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  pushTokenLabel: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  copyTokenButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#E8C4BC",
    borderRadius: 8,
  },
  copyTokenText: {
    fontSize: 12,
    color: "#000",
    fontWeight: "600" as const,
  },
  splitContainer: {
    flex: 1,
    flexDirection: "row",
  },
  leftPanel: {
    flex: 2,
    borderRightWidth: 1,
    borderRightColor: "#1F1F1F",
    padding: 16,
  },
  rightPanel: {
    flex: 1,
    padding: 16,
  },
  panelTitle: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: "#FFFFFF",
    marginBottom: 16,
  },
  slotScroll: {
    flex: 1,
  },
  slotScrollContent: {
    paddingBottom: 20,
  },
  slotCard: {
    backgroundColor: "#1F1F1F",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  slotHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  slotTime: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: "#FFFFFF",
  },
  slotBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  slotCount: {
    fontSize: 12,
    fontWeight: "700" as const,
    color: "#FFFFFF",
  },
  slotBookings: {
    gap: 8,
  },
  miniBookingCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#000000",
    borderRadius: 8,
    padding: 10,
  },
  miniBookingInfo: {
    flex: 1,
  },
  miniCustomerName: {
    fontSize: 13,
    fontWeight: "600" as const,
    color: "#FFFFFF",
    marginBottom: 2,
  },
  miniServiceName: {
    fontSize: 11,
    color: "#9CA3AF",
    marginBottom: 4,
  },
  miniBookingMeta: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  miniStatus: {
    fontSize: 10,
    fontWeight: "600" as const,
  },
  walkinBadge: {
    fontSize: 9,
    fontWeight: "600" as const,
    color: "#E8C4BC",
    backgroundColor: "#E8C4BC20",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  miniActions: {
    flexDirection: "row",
    gap: 8,
    marginLeft: 8,
  },
  actionButton: {
    padding: 6,
    borderRadius: 6,
    backgroundColor: "#00000050",
    alignItems: "center",
    justifyContent: "center",
  },
  confirmButton: {
    backgroundColor: "#DC2626",
    borderRadius: 6,
    padding: 8,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  queueStats: {
    backgroundColor: "#1F1F1F",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  statItem: {
    alignItems: "center",
  },
  statNumber: {
    fontSize: 32,
    fontWeight: "700" as const,
    color: "#E8C4BC",
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 4,
  },
  callNextButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E8C4BC",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    gap: 8,
  },
  callNextButtonDisabled: {
    opacity: 0.5,
  },
  callNextText: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: "#000000",
  },
  queueScroll: {
    flex: 1,
  },
  queueCard: {
    flexDirection: "row",
    backgroundColor: "#1F1F1F",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    gap: 12,
  },
  queueNumber: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E8C4BC",
    borderRadius: 18,
  },
  queueNumberText: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: "#000000",
  },
  queueInfo: {
    flex: 1,
  },
  queueCustomerName: {
    fontSize: 15,
    fontWeight: "700" as const,
    color: "#FFFFFF",
    marginBottom: 4,
  },
  queueService: {
    fontSize: 13,
    color: "#9CA3AF",
    marginBottom: 6,
  },
  queueMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
  },
  queueTime: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  queuePhone: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.8)",
  },
  modalContent: {
    width: "90%",
    maxWidth: 400,
    backgroundColor: "#1F1F1F",
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: "#FFFFFF",
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 13,
    color: "#9CA3AF",
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    backgroundColor: "#000000",
    borderWidth: 1,
    borderColor: "#333333",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: "#FFFFFF",
  },
  typeButtons: {
    flexDirection: "row",
    gap: 8,
    marginTop: 6,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: "#000000",
    borderWidth: 1,
    borderColor: "#333333",
    alignItems: "center",
  },
  typeButtonActive: {
    backgroundColor: "#E8C4BC",
    borderColor: "#E8C4BC",
  },
  typeButtonText: {
    fontSize: 14,
    color: "#9CA3AF",
    fontWeight: "500" as const,
  },
  typeButtonTextActive: {
    color: "#000000",
    fontWeight: "600" as const,
  },
  modalButtons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 24,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#333333",
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#FFFFFF",
  },
  saveButton: {
    backgroundColor: "#E8C4BC",
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#000000",
  },
  datePickerModal: {
    width: "90%",
    maxWidth: 400,
    maxHeight: "80%",
    backgroundColor: "#1F1F1F",
    borderRadius: 16,
    padding: 20,
  },
  dateList: {
    maxHeight: 400,
  },
  dateOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#000000",
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: "#333333",
  },
  dateOptionSelected: {
    backgroundColor: "#E8C4BC",
    borderColor: "#E8C4BC",
  },
  dateOptionContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  dateOptionDay: {
    fontSize: 14,
    color: "#9CA3AF",
    fontWeight: "500" as const,
    width: 50,
    textTransform: "capitalize" as const,
  },
  dateOptionDate: {
    fontSize: 24,
    color: "#FFFFFF",
    fontWeight: "700" as const,
    width: 40,
    textAlign: "center" as const,
  },
  dateOptionMonth: {
    fontSize: 14,
    color: "#9CA3AF",
    fontWeight: "500" as const,
  },
  dateOptionTextSelected: {
    color: "#000000",
  },
  closeDatePickerButton: {
    backgroundColor: "#333333",
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 12,
  },
  closeDatePickerText: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#FFFFFF",
  },
  newBookingOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  newBookingPopup: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: "#1F1F1F",
    borderRadius: 20,
    padding: 24,
    borderWidth: 2,
    borderColor: "#E8C4BC",
  },
  newBookingPopupTitle: {
    fontSize: 22,
    fontWeight: "700" as const,
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 4,
  },
  newBookingPopupSubtitle: {
    fontSize: 13,
    color: "#9CA3AF",
    textAlign: "center",
    marginBottom: 20,
  },
  newBookingInfo: {
    backgroundColor: "#000000",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  newBookingLabel: {
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 10,
    marginBottom: 2,
  },
  newBookingValue: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: "#FFFFFF",
  },
  newBookingActions: {
    flexDirection: "row",
    gap: 12,
  },
  newBookingButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  newBookingButtonReject: {
    backgroundColor: "#DC2626",
  },
  newBookingButtonAccept: {
    backgroundColor: "#10B981",
  },
  newBookingButtonText: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: "#FFFFFF",
  },
});
