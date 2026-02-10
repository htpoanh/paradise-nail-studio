import { Booking, User } from '@/types';
import { salons } from './salons';
import { services } from './services';

export const currentUser: User = {
  id: 'u1',
  name: 'Anna Schmidt',
  email: 'anna@example.com',
  role: 'customer',
  phone: '+49 171 1234567',
};

export const adminUser: User = {
  id: 'admin1',
  name: 'Admin User',
  email: 'admin@paradisenails.com',
  role: 'admin',
};

export const mockBookings: Booking[] = [
  {
    id: 'b1',
    customerName: 'Anna Schmidt',
    customerEmail: 'anna@example.com',
    services: [services[1]],
    salon: salons[0],
    date: '2025-01-05',
    time: '10:00',
    status: 'confirmed',
  },
  {
    id: 'b2',
    customerName: 'Maria Weber',
    customerEmail: 'maria@example.com',
    services: [services[2]],
    salon: salons[0],
    date: '2025-01-05',
    time: '14:00',
    status: 'confirmed',
  },
  {
    id: 'b3',
    customerName: 'Lisa Müller',
    customerEmail: 'lisa@example.com',
    services: [services[0]],
    salon: salons[1],
    date: '2025-01-06',
    time: '11:00',
    status: 'pending',
  },
];

export const allUsers: User[] = [
  adminUser,
  currentUser,
  {
    id: 'u2',
    name: 'Maria Weber',
    email: 'maria@example.com',
    role: 'customer',
  },
  {
    id: 's1',
    name: 'Julia Staff',
    email: 'julia@paradisenails.com',
    role: 'staff',
  },
];
