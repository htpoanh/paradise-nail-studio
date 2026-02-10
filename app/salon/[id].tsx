import { StyleSheet, Text, View, ScrollView, Image, TouchableOpacity, Linking } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, Stack, useRouter } from "expo-router";
import { useState } from "react";
import { salons } from "@/data/salons";
import { services } from "@/data/services";
import { MapPin, Phone, Star, Clock, ChevronLeft, CheckCircle, ShoppingCart } from "lucide-react-native";

export default function SalonDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const salon = salons.find(s => s.id === id);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  if (!salon) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Salon not found</Text>
      </SafeAreaView>
    );
  }

  const salonServices = services.filter(service => 
    salon.services.includes(service.category)
  );

  const handlePhonePress = () => {
    Linking.openURL(`tel:${salon.phone}`);
  };

  const toggleService = (serviceId: string) => {
    setSelectedServices(prev => 
      prev.includes(serviceId)
        ? prev.filter(id => id !== serviceId)
        : [...prev, serviceId]
    );
  };

  const handleContinueToBooking = () => {
    if (selectedServices.length === 0) return;
    router.push({
      pathname: '/booking',
      params: { 
        salonId: salon.id, 
        serviceIds: selectedServices.join(','),
      },
    });
  };

  const totalPrice = salonServices
    .filter(s => selectedServices.includes(s.id))
    .reduce((sum, s) => sum + s.price, 0);
  
  const totalDuration = salonServices
    .filter(s => selectedServices.includes(s.id))
    .reduce((sum, s) => sum + s.duration, 0);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.container}>
        <Image source={{ uri: salon.imageUrl }} style={styles.headerImage} />
        
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <ChevronLeft size={24} color="#FFFFFF" />
        </TouchableOpacity>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <View style={styles.headerSection}>
              <View style={styles.titleRow}>
                <Text style={styles.salonName}>{salon.name}</Text>
                <View style={styles.ratingContainer}>
                  <Star size={20} color="#E8C4BC" fill="#E8C4BC" />
                  <Text style={styles.rating}>{salon.rating}</Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <MapPin size={18} color="#9CA3AF" />
                <Text style={styles.infoText}>{salon.address}</Text>
              </View>

              <TouchableOpacity 
                style={styles.phoneRow}
                onPress={handlePhonePress}
                activeOpacity={0.7}
              >
                <Phone size={18} color="#E8C4BC" />
                <Text style={styles.phoneText}>{salon.phone}</Text>
              </TouchableOpacity>

              <View style={styles.servicesContainer}>
                {salon.services.map((service) => (
                  <View key={service} style={styles.serviceBadge}>
                    <Text style={styles.serviceBadgeText}>{service}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Available Services</Text>
              <View style={styles.servicesList}>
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
                        <Text style={styles.serviceName}>{service.name}</Text>
                        <Text style={styles.serviceDescription}>{service.description}</Text>
                        
                        <View style={styles.serviceDetails}>
                          <View style={styles.serviceDetailItem}>
                            <Clock size={14} color="#9CA3AF" />
                            <Text style={styles.serviceDetailText}>{service.duration} min</Text>
                          </View>
                          <Text style={styles.servicePrice}>€{service.price}</Text>
                        </View>
                      </View>

                      <View style={styles.selectButton}>
                        {isSelected ? (
                          <CheckCircle size={24} color="#E8C4BC" fill="#E8C4BC" />
                        ) : (
                          <View style={styles.emptyCircle} />
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </View>
        </ScrollView>

        {selectedServices.length > 0 && (
          <View style={styles.bottomBar}>
            <View style={styles.summaryInfo}>
              <View style={styles.summaryRow}>
                <ShoppingCart size={20} color="#FFFFFF" />
                <Text style={styles.summaryText}>{selectedServices.length} dịch vụ</Text>
              </View>
              <View style={styles.summaryDetails}>
                <Text style={styles.totalPrice}>€{totalPrice}</Text>
                <Text style={styles.totalDuration}>{totalDuration} phút</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.continueButton}
              onPress={handleContinueToBooking}
              activeOpacity={0.8}
            >
              <Text style={styles.continueButtonText}>Tiếp tục</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  headerImage: {
    width: "100%",
    height: 300,
    resizeMode: "cover" as const,
  },
  backButton: {
    position: "absolute",
    top: 50,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    alignItems: "center",
    justifyContent: "center",
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingBottom: 40,
  },
  headerSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#1F1F1F",
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  salonName: {
    fontSize: 24,
    fontWeight: "700" as const,
    color: "#FFFFFF",
    flex: 1,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  rating: {
    fontSize: 18,
    fontWeight: "600" as const,
    color: "#FFFFFF",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: "#9CA3AF",
    flex: 1,
    lineHeight: 20,
  },
  phoneRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },
  phoneText: {
    fontSize: 16,
    color: "#E8C4BC",
    fontWeight: "600" as const,
  },
  servicesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  serviceBadge: {
    backgroundColor: "#E8C4BC",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
  },
  serviceBadgeText: {
    fontSize: 13,
    fontWeight: "600" as const,
    color: "#000000",
    textTransform: "capitalize" as const,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: "#FFFFFF",
    marginBottom: 16,
  },
  servicesList: {
    gap: 16,
  },
  serviceCard: {
    backgroundColor: "#1F1F1F",
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    gap: 12,
    borderWidth: 2,
    borderColor: "transparent",
  },
  serviceCardSelected: {
    backgroundColor: "#2A2520",
    borderColor: "#E8C4BC",
  },
  serviceInfo: {
    flex: 1,
  },
  serviceName: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: "#FFFFFF",
    marginBottom: 6,
  },
  serviceDescription: {
    fontSize: 13,
    color: "#9CA3AF",
    lineHeight: 18,
    marginBottom: 12,
  },
  serviceDetails: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  serviceDetailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  serviceDetailText: {
    fontSize: 13,
    color: "#9CA3AF",
  },
  servicePrice: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: "#E8C4BC",
  },
  selectButton: {
    alignItems: "center",
    justifyContent: "center",
  },
  emptyCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#9CA3AF",
  },
  bottomBar: {
    position: "absolute" as const,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#1F1F1F",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: "#333333",
    gap: 16,
  },
  summaryInfo: {
    flex: 1,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  summaryText: {
    fontSize: 14,
    color: "#FFFFFF",
    fontWeight: "600" as const,
  },
  summaryDetails: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  totalPrice: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: "#E8C4BC",
  },
  totalDuration: {
    fontSize: 14,
    color: "#9CA3AF",
  },
  continueButton: {
    backgroundColor: "#E8C4BC",
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  continueButtonText: {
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
