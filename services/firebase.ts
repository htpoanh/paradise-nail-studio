import { collection, addDoc, query, where, getDocs, Timestamp, doc, updateDoc, deleteDoc, onSnapshot, orderBy, setDoc } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { salons } from '@/data/salons';
import { services } from '@/data/services';
import { Booking } from '@/types';

export async function seedFirestoreData() {
  try {
    const salonsCol = collection(db, 'salons');
    const servicesCol = collection(db, 'services');

    for (const salon of salons) {
      await addDoc(salonsCol, salon);
    }

    for (const service of services) {
      await addDoc(servicesCol, service);
    }

    console.log('Firestore seeded successfully!');
  } catch (error) {
    console.error('Error seeding Firestore:', error);
  }
}

interface BookingInput {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  salonId: string;
  serviceIds: string[];
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  bookingType?: 'online' | 'walkin';
}

export async function saveBooking(bookingData: BookingInput): Promise<string> {
  try {
    console.log('🔍 saveBooking called with:', {
      salonId: bookingData.salonId,
      serviceIds: bookingData.serviceIds,
      customerName: bookingData.customerName,
    });
    
    const bookingsCol = collection(db, 'bookings');
    
    console.log('📋 Available salon IDs:', salons.map(s => s.id));
    console.log('📋 Available service IDs:', services.map(s => s.id));
    
    const salon = salons.find(s => s.id === bookingData.salonId);
    const selectedServices = services.filter(s => bookingData.serviceIds.includes(s.id));

    console.log('✅ Found salon:', salon?.name);
    console.log('✅ Found services:', selectedServices.map(s => s.name));

    if (!salon || selectedServices.length === 0) {
      console.error('❌ Salon or services not found!');
      console.error('Looking for salonId:', bookingData.salonId, 'Type:', typeof bookingData.salonId);
      console.error('Looking for serviceIds:', bookingData.serviceIds);
      throw new Error(`Salon or services not found - Salon: ${bookingData.salonId}, Services: ${bookingData.serviceIds.join(', ')}`);
    }

    const bookingDoc = {
      customerName: bookingData.customerName,
      customerEmail: bookingData.customerEmail,
      customerPhone: bookingData.customerPhone,
      date: bookingData.date,
      time: bookingData.time,
      status: bookingData.status,
      bookingType: bookingData.bookingType || 'online',
      salon: {
        id: salon.id,
        name: salon.name,
        address: salon.address,
        phone: salon.phone,
        city: salon.city,
        services: salon.services,
        imageUrl: salon.imageUrl,
        rating: salon.rating,
      },
      services: selectedServices.map(s => ({
        id: s.id,
        name: s.name,
        price: s.price,
        duration: s.duration,
        category: s.category,
        description: s.description,
      })),
      createdAt: Timestamp.now(),
    };

    console.log('💾 Saving booking document:', JSON.stringify(bookingDoc, null, 2));
    const docRef = await addDoc(bookingsCol, bookingDoc);

    console.log('✅ Booking created with ID:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('❌ Error saving booking:', error);
    throw error;
  }
}

export async function getBookingsByEmail(email: string): Promise<Booking[]> {
  try {
    const bookingsCol = collection(db, 'bookings');
    const q = query(bookingsCol, where('customerEmail', '==', email));
    const querySnapshot = await getDocs(q);

    const bookings: Booking[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      bookings.push({
        id: doc.id,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        services: data.services || (data.service ? [data.service] : []),
        salon: data.salon,
        date: data.date,
        time: data.time,
        status: data.status,
      });
    });

    return bookings;
  } catch (error) {
    console.error('Error fetching bookings:', error);
    throw error;
  }
}

export async function getAllBookings(): Promise<Booking[]> {
  try {
    const bookingsCol = collection(db, 'bookings');
    const querySnapshot = await getDocs(bookingsCol);

    const bookings: Booking[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      bookings.push({
        id: doc.id,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        services: data.services || (data.service ? [data.service] : []),
        salon: data.salon,
        date: data.date,
        time: data.time,
        status: data.status,
      });
    });

    return bookings;
  } catch (error) {
    console.error('Error fetching all bookings:', error);
    throw error;
  }
}

export async function getAllServices() {
  try {
    const servicesCol = collection(db, 'services');
    const querySnapshot = await getDocs(servicesCol);

    const servicesList: any[] = [];
    querySnapshot.forEach((doc) => {
      servicesList.push({
        id: doc.id,
        ...doc.data(),
      });
    });

    return servicesList;
  } catch (error) {
    console.error('Error fetching services:', error);
    throw error;
  }
}

export async function createService(serviceData: {
  name: string;
  price: number;
  duration: number;
  category: 'nail' | 'spa' | 'massage';
  description: string;
}) {
  try {
    const servicesCol = collection(db, 'services');
    const docRef = await addDoc(servicesCol, serviceData);
    console.log('Service created with ID:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error creating service:', error);
    throw error;
  }
}

export async function updateService(serviceId: string, serviceData: {
  name?: string;
  price?: number;
  duration?: number;
  category?: 'nail' | 'spa' | 'massage';
  description?: string;
}) {
  try {
    const serviceDoc = doc(db, 'services', serviceId);
    await updateDoc(serviceDoc, serviceData);
    console.log('Service updated:', serviceId);
  } catch (error) {
    console.error('Error updating service:', error);
    throw error;
  }
}

export async function deleteService(serviceId: string) {
  try {
    const serviceDoc = doc(db, 'services', serviceId);
    await deleteDoc(serviceDoc);
    console.log('Service deleted:', serviceId);
  } catch (error) {
    console.error('Error deleting service:', error);
    throw error;
  }
}

export async function updateBooking(bookingId: string, updates: Partial<BookingInput>) {
  console.log('🔧 updateBooking called');
  console.log('  bookingId:', bookingId);
  console.log('  updates:', JSON.stringify(updates, null, 2));
  
  try {
    console.log('  Creating doc reference...');
    const bookingDoc = doc(db, 'bookings', bookingId);
    console.log('  Doc path:', bookingDoc.path);
    
    console.log('  Calling updateDoc...');
    await updateDoc(bookingDoc, {
      ...updates,
      updatedAt: Timestamp.now(),
    });
    console.log('✅ Booking updated successfully:', bookingId);
    return { success: true, bookingId };
  } catch (error: any) {
    console.error('❌ Error updating booking:', error);
    console.error('  Error code:', error?.code);
    console.error('  Error message:', error?.message);
    throw error;
  }
}

export async function deleteBooking(bookingId: string) {
  try {
    const bookingDoc = doc(db, 'bookings', bookingId);
    await deleteDoc(bookingDoc);
    console.log('Booking deleted:', bookingId);
  } catch (error) {
    console.error('Error deleting booking:', error);
    throw error;
  }
}

export function subscribeToBookings(callback: (bookings: Booking[]) => void) {
  const bookingsCol = collection(db, 'bookings');
  const q = query(bookingsCol, orderBy('date', 'asc'));

  return onSnapshot(q, (querySnapshot) => {
    const bookings: Booking[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      bookings.push({
        id: doc.id,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone,
        services: data.services || (data.service ? [data.service] : []),
        salon: data.salon,
        date: data.date,
        time: data.time,
        status: data.status,
        bookingType: data.bookingType || 'online',
      });
    });
    callback(bookings);
  }, (error) => {
    console.error('Error subscribing to bookings:', error);
  });
}

const ADMIN_PUSH_TOKENS_COLLECTION = 'adminPushTokens';
const ADMIN_PUSH_PRIMARY_DOC = 'primary';

/** Lưu Expo push token của admin vào Firestore để backend gửi push khi có booking mới. */
export async function saveAdminPushToken(token: string): Promise<void> {
  try {
    const ref = doc(db, ADMIN_PUSH_TOKENS_COLLECTION, ADMIN_PUSH_PRIMARY_DOC);
    await setDoc(ref, { token, updatedAt: Timestamp.now() }, { merge: true });
    console.log('✅ Admin push token saved to Firestore');
  } catch (error) {
    console.error('Error saving admin push token:', error);
    throw error;
  }
}
