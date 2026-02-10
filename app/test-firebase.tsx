import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { saveBooking, getAllBookings, getAllServices } from '@/services/firebase';
import { Stack } from 'expo-router';

export default function TestFirebaseScreen() {
  const [testResults, setTestResults] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const addLog = (message: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const testConnection = async () => {
    setIsLoading(true);
    setTestResults([]);
    
    try {
      addLog('🔍 Bắt đầu test Firebase...');
      
      addLog('1️⃣ Test đọc tất cả bookings...');
      const bookings = await getAllBookings();
      addLog(`✅ Đọc bookings thành công: ${bookings.length} bookings`);
      
      addLog('2️⃣ Test đọc tất cả services...');
      const services = await getAllServices();
      addLog(`✅ Đọc services thành công: ${services.length} services`);
      
      addLog('3️⃣ Test tạo booking mới...');
      const testBookingId = await saveBooking({
        customerName: 'Test User ' + Date.now(),
        customerEmail: 'test@example.com',
        customerPhone: '0123456789',
        salonId: 'salon1',
        serviceIds: ['service1'],
        date: new Date().toISOString().split('T')[0],
        time: '10:00',
        status: 'pending',
      });
      addLog(`✅ Tạo booking thành công! ID: ${testBookingId}`);
      
      addLog('4️⃣ Đọc lại bookings sau khi tạo mới...');
      const updatedBookings = await getAllBookings();
      addLog(`✅ Có ${updatedBookings.length} bookings (tăng ${updatedBookings.length - bookings.length})`);
      
      addLog('');
      addLog('🎉 TẤT CẢ TEST THÀNH CÔNG!');
      addLog('✅ Firebase đã kết nối và hoạt động đúng!');
      
      Alert.alert('Thành công!', 'Firebase đã kết nối và hoạt động đúng!');
    } catch (error: any) {
      addLog(`❌ LỖI: ${error.message}`);
      addLog(`❌ Chi tiết: ${JSON.stringify(error, null, 2)}`);
      Alert.alert('Lỗi', `Firebase có vấn đề: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ 
        title: 'Test Firebase Connection',
        headerStyle: { backgroundColor: '#000' },
        headerTintColor: '#fff'
      }} />
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <View style={styles.content}>
          <Text style={styles.title}>Firebase Connection Test</Text>
          <Text style={styles.subtitle}>Nhấn nút bên dưới để kiểm tra kết nối Firebase</Text>
          
          <TouchableOpacity
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={testConnection}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>
              {isLoading ? '⏳ Đang test...' : '🚀 Bắt đầu test'}
            </Text>
          </TouchableOpacity>

          <ScrollView style={styles.logContainer} showsVerticalScrollIndicator={false}>
            {testResults.map((log, index) => (
              <Text key={index} style={styles.logText}>
                {log}
              </Text>
            ))}
          </ScrollView>

          {testResults.length > 0 && (
            <TouchableOpacity
              style={styles.clearButton}
              onPress={() => setTestResults([])}
            >
              <Text style={styles.clearButtonText}>🗑️ Xóa logs</Text>
            </TouchableOpacity>
          )}
        </View>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 24,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#E8C4BC',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginBottom: 24,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: '#000',
  },
  logContainer: {
    flex: 1,
    backgroundColor: '#1F1F1F',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  logText: {
    fontSize: 13,
    color: '#E5E7EB',
    fontFamily: 'monospace',
    marginBottom: 8,
    lineHeight: 20,
  },
  clearButton: {
    backgroundColor: '#374151',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#9CA3AF',
  },
});
