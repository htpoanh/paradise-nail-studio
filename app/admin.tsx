import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ArrowLeft, Users, Calendar, Settings as SettingsIcon, BarChart, Package, Plus, Edit3, Trash2, ClipboardList } from "lucide-react-native";
import { useRouter } from "expo-router";
import { mockBookings, allUsers } from "@/data/mockData";
import { useState, useEffect } from "react";
import { getAllServices, createService, updateService, deleteService, seedFirestoreData } from "@/services/firebase";
import { Service } from "@/types";

type AdminTab = 'users' | 'bookings' | 'stats' | 'settings' | 'services';

export default function AdminScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>('users');
  const [services, setServices] = useState<Service[]>([]);
  const [isLoadingServices, setIsLoadingServices] = useState(false);
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [serviceForm, setServiceForm] = useState({
    name: '',
    price: '',
    duration: '',
    category: 'nail' as 'nail' | 'spa' | 'massage',
    description: '',
  });

  useEffect(() => {
    if (activeTab === 'services') {
      loadServices();
    }
  }, [activeTab]);

  const loadServices = async () => {
    setIsLoadingServices(true);
    try {
      const servicesList = await getAllServices();
      setServices(servicesList);
    } catch (error) {
      console.error('Error loading services:', error);
      Alert.alert('Lỗi', 'Không thể tải danh sách dịch vụ');
    } finally {
      setIsLoadingServices(false);
    }
  };

  const handleSeedData = async () => {
    Alert.alert(
      'Khởi tạo dữ liệu',
      'Bạn có chắc chắn muốn tạo tất cả dịch vụ và salon mẫu vào Firebase?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Khởi tạo',
          onPress: async () => {
            setIsLoadingServices(true);
            try {
              await seedFirestoreData();
              Alert.alert('Thành công', 'Đã khởi tạo dữ liệu thành công!');
              loadServices();
            } catch (error) {
              console.error('Error seeding data:', error);
              Alert.alert('Lỗi', 'Không thể khởi tạo dữ liệu');
            } finally {
              setIsLoadingServices(false);
            }
          },
        },
      ]
    );
  };

  const handleSaveService = async () => {
    if (!serviceForm.name || !serviceForm.price || !serviceForm.duration) {
      Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin');
      return;
    }

    try {
      const serviceData = {
        name: serviceForm.name,
        price: parseFloat(serviceForm.price),
        duration: parseInt(serviceForm.duration),
        category: serviceForm.category,
        description: serviceForm.description,
      };

      if (editingService) {
        await updateService(editingService.id, serviceData);
        Alert.alert('Thành công', 'Đã cập nhật dịch vụ');
      } else {
        await createService(serviceData);
        Alert.alert('Thành công', 'Đã tạo dịch vụ mới');
      }

      setServiceForm({ name: '', price: '', duration: '', category: 'nail', description: '' });
      setEditingService(null);
      setShowServiceForm(false);
      loadServices();
    } catch (error) {
      console.error('Error saving service:', error);
      Alert.alert('Lỗi', 'Không thể lưu dịch vụ');
    }
  };

  const handleEditService = (service: Service) => {
    setEditingService(service);
    setServiceForm({
      name: service.name,
      price: service.price.toString(),
      duration: service.duration.toString(),
      category: service.category,
      description: service.description,
    });
    setShowServiceForm(true);
  };

  const handleDeleteService = async (serviceId: string) => {
    Alert.alert(
      'Xác nhận xóa',
      'Bạn có chắc chắn muốn xóa dịch vụ này?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteService(serviceId);
              Alert.alert('Thành công', 'Đã xóa dịch vụ');
              loadServices();
            } catch (error) {
              console.error('Error deleting service:', error);
              Alert.alert('Lỗi', 'Không thể xóa dịch vụ');
            }
          },
        },
      ]
    );
  };

  const renderUsers = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>User Management</Text>
      {allUsers.map((user) => (
        <View key={user.id} style={styles.userCard}>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userEmail}>{user.email}</Text>
          </View>
          <View style={[styles.roleBadge, { 
            backgroundColor: user.role === 'admin' ? '#E8C4BC' : user.role === 'staff' ? '#E8C4BC' : '#E8C4BC' 
          }]}>
            <Text style={styles.roleBadgeText}>{user.role}</Text>
          </View>
        </View>
      ))}
    </View>
  );

  const renderBookings = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>All Bookings</Text>
        <TouchableOpacity
          style={styles.manageButton}
          onPress={() => router.push('/admin-bookings')}
        >
          <ClipboardList size={18} color="#000000" />
          <Text style={styles.manageButtonText}>Quản lý chi tiết</Text>
        </TouchableOpacity>
      </View>
      {mockBookings.map((booking) => (
        <View key={booking.id} style={styles.bookingCard}>
          <Text style={styles.bookingCustomer}>{booking.customerName}</Text>
          <Text style={styles.bookingService}>{booking.services.map(s => s.name).join(', ')}</Text>
          <Text style={styles.bookingDetails}>
            {booking.salon.name} • {new Date(booking.date).toLocaleDateString('de-DE')} • {booking.time}
          </Text>
          <View style={[styles.statusBadge, { 
            backgroundColor: booking.status === 'confirmed' ? '#10B981' : 
                           booking.status === 'pending' ? '#F59E0B' : '#6B7280' 
          }]}>
            <Text style={styles.statusText}>{booking.status}</Text>
          </View>
        </View>
      ))}
    </View>
  );

  const renderStats = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Statistics</Text>
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{mockBookings.length}</Text>
          <Text style={styles.statLabel}>Total Bookings</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{allUsers.filter(u => u.role === 'customer').length}</Text>
          <Text style={styles.statLabel}>Customers</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>
            €{mockBookings.reduce((sum, b) => sum + b.services.reduce((s, srv) => s + srv.price, 0), 0)}
          </Text>
          <Text style={styles.statLabel}>Revenue</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{allUsers.filter(u => u.role === 'staff').length}</Text>
          <Text style={styles.statLabel}>Staff Members</Text>
        </View>
      </View>
    </View>
  );

  const renderSettings = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>System Settings</Text>
      <View style={styles.settingsCard}>
        <Text style={styles.settingsText}>Business Hours</Text>
        <Text style={styles.settingsText}>Notification Settings</Text>
        <Text style={styles.settingsText}>Payment Configuration</Text>
        <Text style={styles.settingsText}>Staff Permissions</Text>
      </View>
    </View>
  );

  const renderServices = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Quản lý Dịch vụ</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity
            style={styles.seedButton}
            onPress={handleSeedData}
          >
            <Text style={styles.seedButtonText}>Khởi tạo dữ liệu mẫu</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => {
              setEditingService(null);
              setServiceForm({ name: '', price: '', duration: '', category: 'nail', description: '' });
              setShowServiceForm(true);
            }}
          >
            <Plus size={20} color="#000000" />
            <Text style={styles.addButtonText}>Thêm mới</Text>
          </TouchableOpacity>
        </View>
      </View>

      {showServiceForm && (
        <View style={styles.serviceForm}>
          <Text style={styles.formTitle}>{editingService ? 'Sửa dịch vụ' : 'Tạo dịch vụ mới'}</Text>
          
          <Text style={styles.inputLabel}>Tên dịch vụ</Text>
          <TextInput
            style={styles.input}
            value={serviceForm.name}
            onChangeText={(text) => setServiceForm({ ...serviceForm, name: text })}
            placeholder="Nhập tên dịch vụ"
            placeholderTextColor="#666"
          />

          <Text style={styles.inputLabel}>Giá (€)</Text>
          <TextInput
            style={styles.input}
            value={serviceForm.price}
            onChangeText={(text) => setServiceForm({ ...serviceForm, price: text })}
            placeholder="25"
            placeholderTextColor="#666"
            keyboardType="numeric"
          />

          <Text style={styles.inputLabel}>Thời gian (phút)</Text>
          <TextInput
            style={styles.input}
            value={serviceForm.duration}
            onChangeText={(text) => setServiceForm({ ...serviceForm, duration: text })}
            placeholder="45"
            placeholderTextColor="#666"
            keyboardType="numeric"
          />

          <Text style={styles.inputLabel}>Loại dịch vụ</Text>
          <View style={styles.categoryButtons}>
            {(['nail', 'spa', 'massage'] as const).map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryButton,
                  serviceForm.category === cat && styles.categoryButtonActive,
                ]}
                onPress={() => setServiceForm({ ...serviceForm, category: cat })}
              >
                <Text
                  style={[
                    styles.categoryButtonText,
                    serviceForm.category === cat && styles.categoryButtonTextActive,
                  ]}
                >
                  {cat === 'nail' ? 'Nail' : cat === 'spa' ? 'Spa' : 'Massage'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.inputLabel}>Mô tả</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={serviceForm.description}
            onChangeText={(text) => setServiceForm({ ...serviceForm, description: text })}
            placeholder="Mô tả dịch vụ"
            placeholderTextColor="#666"
            multiline
            numberOfLines={3}
          />

          <View style={styles.formButtons}>
            <TouchableOpacity
              style={[styles.formButton, styles.cancelButton]}
              onPress={() => {
                setShowServiceForm(false);
                setEditingService(null);
                setServiceForm({ name: '', price: '', duration: '', category: 'nail', description: '' });
              }}
            >
              <Text style={styles.cancelButtonText}>Hủy</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.formButton, styles.saveButton]}
              onPress={handleSaveService}
            >
              <Text style={styles.saveButtonText}>Lưu</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {isLoadingServices ? (
        <Text style={styles.loadingText}>Đang tải...</Text>
      ) : (
        services.map((service) => (
          <View key={service.id} style={styles.serviceCard}>
            <View style={styles.serviceInfo}>
              <Text style={styles.serviceName}>{service.name}</Text>
              <Text style={styles.serviceDetails}>
                €{service.price} • {service.duration} phút • {service.category}
              </Text>
              <Text style={styles.serviceDescription}>{service.description}</Text>
            </View>
            <View style={styles.serviceActions}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => handleEditService(service)}
              >
                <Edit3 size={18} color="#E8C4BC" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => handleDeleteService(service.id)}
              >
                <Trash2 size={18} color="#EF4444" />
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Admin Dashboard</Text>
          <Text style={styles.headerSubtitle}>Paradise Nails Management</Text>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'users' && styles.activeTab]}
          onPress={() => setActiveTab('users')}
        >
          <Users size={18} color={activeTab === 'users' ? '#E8C4BC' : '#9CA3AF'} />
          <Text style={[styles.tabText, activeTab === 'users' && styles.activeTabText]}>Users</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'bookings' && styles.activeTab]}
          onPress={() => setActiveTab('bookings')}
        >
          <Calendar size={18} color={activeTab === 'bookings' ? '#E8C4BC' : '#9CA3AF'} />
          <Text style={[styles.tabText, activeTab === 'bookings' && styles.activeTabText]}>Bookings</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'services' && styles.activeTab]}
          onPress={() => setActiveTab('services')}
        >
          <Package size={18} color={activeTab === 'services' ? '#E8C4BC' : '#9CA3AF'} />
          <Text style={[styles.tabText, activeTab === 'services' && styles.activeTabText]}>Services</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'stats' && styles.activeTab]}
          onPress={() => setActiveTab('stats')}
        >
          <BarChart size={18} color={activeTab === 'stats' ? '#E8C4BC' : '#9CA3AF'} />
          <Text style={[styles.tabText, activeTab === 'stats' && styles.activeTabText]}>Stats</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'settings' && styles.activeTab]}
          onPress={() => setActiveTab('settings')}
        >
          <SettingsIcon size={18} color={activeTab === 'settings' ? '#E8C4BC' : '#9CA3AF'} />
          <Text style={[styles.tabText, activeTab === 'settings' && styles.activeTabText]}>Settings</Text>
        </TouchableOpacity>
      </ScrollView>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {activeTab === 'users' && renderUsers()}
          {activeTab === 'bookings' && renderBookings()}
          {activeTab === 'services' && renderServices()}
          {activeTab === 'stats' && renderStats()}
          {activeTab === 'settings' && renderSettings()}
        </View>
      </ScrollView>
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
    marginTop: 2,
  },
  tabBar: {
    backgroundColor: "#000000",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#1F1F1F",
    flexGrow: 0,
  },
  tab: {
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
    marginRight: 8,
  },
  activeTab: {
    borderBottomColor: "#E8C4BC",
  },
  tabText: {
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 4,
    fontWeight: "500" as const,
  },
  activeTabText: {
    color: "#E8C4BC",
    fontWeight: "600" as const,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: "#FFFFFF",
    marginBottom: 16,
  },
  userCard: {
    backgroundColor: "#1F1F1F",
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#FFFFFF",
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 13,
    color: "#9CA3AF",
  },
  roleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  roleBadgeText: {
    fontSize: 11,
    fontWeight: "600" as const,
    color: "#000000",
    textTransform: "uppercase" as const,
  },
  bookingCard: {
    backgroundColor: "#1F1F1F",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  bookingCustomer: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#FFFFFF",
    marginBottom: 4,
  },
  bookingService: {
    fontSize: 14,
    color: "#9CA3AF",
    marginBottom: 8,
  },
  bookingDetails: {
    fontSize: 12,
    color: "#9CA3AF",
    marginBottom: 8,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  statusText: {
    fontSize: 11,
    fontWeight: "600" as const,
    color: "#000000",
    textTransform: "capitalize" as const,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  statCard: {
    backgroundColor: "#1F1F1F",
    borderRadius: 12,
    padding: 20,
    flex: 1,
    minWidth: "45%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: "700" as const,
    color: "#E8C4BC",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    color: "#9CA3AF",
  },
  settingsCard: {
    backgroundColor: "#1F1F1F",
    borderRadius: 12,
    padding: 16,
    gap: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  settingsText: {
    fontSize: 14,
    color: "#FFFFFF",
    paddingVertical: 8,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  headerButtons: {
    flexDirection: "row",
    gap: 8,
  },
  seedButton: {
    backgroundColor: "#10B981",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  seedButtonText: {
    fontSize: 13,
    fontWeight: "600" as const,
    color: "#FFFFFF",
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8C4BC",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#000000",
  },
  serviceForm: {
    backgroundColor: "#1F1F1F",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: "#FFFFFF",
    marginBottom: 16,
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
  textArea: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  categoryButtons: {
    flexDirection: "row",
    gap: 8,
    marginTop: 6,
  },
  categoryButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: "#000000",
    borderWidth: 1,
    borderColor: "#333333",
    alignItems: "center",
  },
  categoryButtonActive: {
    backgroundColor: "#E8C4BC",
    borderColor: "#E8C4BC",
  },
  categoryButtonText: {
    fontSize: 14,
    color: "#9CA3AF",
    fontWeight: "500" as const,
  },
  categoryButtonTextActive: {
    color: "#000000",
    fontWeight: "600" as const,
  },
  formButtons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 20,
  },
  formButton: {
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
  serviceCard: {
    backgroundColor: "#1F1F1F",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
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
  serviceDetails: {
    fontSize: 13,
    color: "#E8C4BC",
    marginBottom: 6,
  },
  serviceDescription: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  serviceActions: {
    flexDirection: "row",
    gap: 12,
    marginLeft: 12,
  },
  actionButton: {
    padding: 8,
  },
  loadingText: {
    fontSize: 14,
    color: "#9CA3AF",
    textAlign: "center",
    paddingVertical: 20,
  },
  manageButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8C4BC",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  manageButtonText: {
    fontSize: 13,
    fontWeight: "600" as const,
    color: "#000000",
  },
});
