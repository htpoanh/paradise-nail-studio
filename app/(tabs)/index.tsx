import { StyleSheet, Text, View, ScrollView, Image, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MapPin, Phone, Star } from "lucide-react-native";
import { salons } from "@/data/salons";
import { Salon } from "@/types";
import { useRouter } from "expo-router";

export default function SalonsScreen() {
  const router = useRouter();

  const handleSalonPress = (salon: Salon) => {
    console.log('Navigating to salon:', salon.id);
    router.push(`/salon/${salon.id}`);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Image
          source={require("@/assets/images/logo.png")}
          style={styles.headerLogo}
          resizeMode="contain"
        />
        <Text style={styles.headerSubtitle}>Luxury Nail & Spa Experience</Text>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {salons.map((salon) => (
            <TouchableOpacity
              key={salon.id}
              style={styles.salonCard}
              onPress={() => handleSalonPress(salon)}
              activeOpacity={0.7}
            >
              <Image source={{ uri: salon.imageUrl }} style={styles.salonImage} />
              <View style={styles.salonInfo}>
                <View style={styles.salonHeader}>
                  <Text style={styles.salonName}>{salon.name}</Text>
                  <View style={styles.ratingContainer}>
                    <Star size={16} color="#E8C4BC" fill="#E8C4BC" />
                    <Text style={styles.rating}>{salon.rating}</Text>
                  </View>
                </View>
                
                <View style={styles.infoRow}>
                  <MapPin size={16} color="#9CA3AF" />
                  <Text style={styles.infoText}>{salon.address}</Text>
                </View>
                
                <View style={styles.infoRow}>
                  <Phone size={16} color="#9CA3AF" />
                  <Text style={styles.infoText}>{salon.phone}</Text>
                </View>

                <View style={styles.servicesContainer}>
                  {salon.services.map((service) => (
                    <View key={service} style={styles.serviceBadge}>
                      <Text style={styles.serviceBadgeText}>{service}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </TouchableOpacity>
          ))}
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
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: "#000000",
    borderBottomWidth: 1,
    borderBottomColor: "#1F1F1F",
    alignItems: "center",
  },
  headerLogo: {
    width: 180,
    height: 72,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#9CA3AF",
    marginTop: 8,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    gap: 20,
  },
  salonCard: {
    backgroundColor: "#1F1F1F",
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  salonImage: {
    width: "100%",
    height: 200,
    resizeMode: "cover" as const,
  },
  salonInfo: {
    padding: 16,
  },
  salonHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  salonName: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: "#FFFFFF",
    flex: 1,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  rating: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#FFFFFF",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: "#9CA3AF",
    flex: 1,
  },
  servicesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
  serviceBadge: {
    backgroundColor: "#E8C4BC",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  serviceBadgeText: {
    fontSize: 12,
    fontWeight: "600" as const,
    color: "#000000",
    textTransform: "capitalize" as const,
  },
});
