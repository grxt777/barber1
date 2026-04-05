export type BookingStatus = 'pending' | 'confirmed' | 'canceled' | 'completed';

export interface User {
  id: string;
  name: string;
  phone: string;
  created_at: string;
}

export interface Barber {
  id: string;
  name: string;
  photo: string;
  description: string;
  telegram_id?: string;
  is_active: boolean;
  price_from: number;
  rating?: number;
}

export interface Service {
  id: string;
  name: string;
  duration: number; // in minutes
  price: number;
  is_active: boolean;
}

export interface BarberService {
  id: string;
  barber_id: string;
  service_id: string;
}

export interface Booking {
  id: string;
  user: User;
  barber_id: string;
  service_id: string;
  start_time: string; // ISO datetime
  end_time: string; // ISO datetime
  status: BookingStatus;
  source: 'web' | 'admin';
  created_at: string;
}

export interface Schedule {
  id: string;
  barber_id: string;
  day_of_week: number; // 0-6 (0 is Sunday)
  start_time: string; // "10:00"
  end_time: string; // "20:00"
}

export interface TimeOff {
  id: string;
  barber_id: string;
  date: string; // YYYY-MM-DD
  start_time: string; // "HH:MM"
  end_time: string; // "HH:MM"
}