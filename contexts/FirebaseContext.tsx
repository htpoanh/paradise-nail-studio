import createContextHook from '@nkzw/create-context-hook';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc,
  Timestamp 
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { Salon, Service, Booking } from '@/types';

export const [FirebaseProvider, useFirebase] = createContextHook(() => {
  const queryClient = useQueryClient();

  const salonsQuery = useQuery({
    queryKey: ['salons'],
    queryFn: async () => {
      try {
        const salonsCol = collection(db, 'salons');
        const snapshot = await getDocs(salonsCol);
        return snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Salon[];
      } catch (error) {
        console.error('Error fetching salons:', error);
        return [];
      }
    },
    retry: 1,
  });

  const servicesQuery = useQuery({
    queryKey: ['services'],
    queryFn: async () => {
      try {
        const servicesCol = collection(db, 'services');
        const snapshot = await getDocs(servicesCol);
        return snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Service[];
      } catch (error) {
        console.error('Error fetching services:', error);
        return [];
      }
    },
    retry: 1,
  });

  const bookingsQuery = useQuery({
    queryKey: ['bookings'],
    queryFn: async () => {
      try {
        const bookingsCol = collection(db, 'bookings');
        const snapshot = await getDocs(bookingsCol);
        return snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          date: doc.data().date?.toDate?.().toISOString() || doc.data().date,
        })) as Booking[];
      } catch (error) {
        console.error('Error fetching bookings:', error);
        return [];
      }
    },
    retry: 1,
  });

  const createBooking = useMutation({
    mutationFn: async (booking: Omit<Booking, 'id'>) => {
      const bookingsCol = collection(db, 'bookings');
      const docRef = await addDoc(bookingsCol, {
        ...booking,
        date: Timestamp.fromDate(new Date(booking.date)),
      });
      return { id: docRef.id, ...booking };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });

  const updateBooking = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Booking> }) => {
      const bookingDoc = doc(db, 'bookings', id);
      await updateDoc(bookingDoc, data);
      return { id, ...data };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });

  const deleteBooking = useMutation({
    mutationFn: async (id: string) => {
      const bookingDoc = doc(db, 'bookings', id);
      await deleteDoc(bookingDoc);
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });

  return {
    salons: salonsQuery.data || [],
    services: servicesQuery.data || [],
    bookings: bookingsQuery.data || [],
    isLoading: salonsQuery.isLoading || servicesQuery.isLoading || bookingsQuery.isLoading,
    createBooking,
    updateBooking,
    deleteBooking,
  };
});
