export interface Salon {
  id: string;
  name: string;
  city: string;
  address: string;
  phone: string;
  services: string[];
  imageUrl: string;
  rating: number;
}

export interface Service {
  id: string;
  name: string;
  price: number;
  duration: number;
  category: 'nail' | 'spa' | 'massage';
  description: string;
}

export interface Booking {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  services: Service[];
  salon: Salon;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'ready' | 'in-service' | 'completed' | 'cancelled';
  bookingType?: 'online' | 'walkin';
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin' | 'staff';
  avatar?: string;
  phone?: string;
}
