import { Service } from '@/types';

export const services: Service[] = [
  {
    id: 's1',
    name: 'Classic Manicure',
    price: 25,
    duration: 45,
    category: 'nail',
    description: 'Professional nail care with polish',
  },
  {
    id: 's2',
    name: 'Gel Manicure',
    price: 45,
    duration: 60,
    category: 'nail',
    description: 'Long-lasting gel polish application',
  },
  {
    id: 's3',
    name: 'Luxury Pedicure',
    price: 55,
    duration: 75,
    category: 'nail',
    description: 'Complete foot care with massage',
  },
  {
    id: 's4',
    name: 'Spa Treatment',
    price: 80,
    duration: 90,
    category: 'spa',
    description: 'Relaxing spa experience',
  },
  {
    id: 's5',
    name: 'Full Body Massage',
    price: 90,
    duration: 60,
    category: 'massage',
    description: 'Professional therapeutic massage',
  },
];
