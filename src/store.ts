import { create } from 'zustand';
import { addMinutes, format, parse, isBefore, isSameDay, startOfDay } from 'date-fns';
import { Barber, Service, Booking, Schedule, TimeOff, User, BookingStatus } from './types';

interface StoreState {
  barbers: Barber[];
  services: Service[];
  bookings: Booking[];
  schedules: Schedule[];
  timeOffs: TimeOff[];
  
  // Actions
  getAvailableSlots: (barberId: string, date: Date, duration: number) => string[];
  createBooking: (booking: Omit<Booking, 'id' | 'created_at' | 'status'>) => Promise<boolean>;
  updateBookingStatus: (id: string, status: BookingStatus) => void;
  getBarberServices: (barberId: string) => Service[];
}

const mockBarbers: Barber[] = [
  { id: '1', name: 'Alex Fade', photo: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=400&q=80', description: 'Master barber with 10 years experience.', is_active: true, price_from: 35, rating: 4.9 },
  { id: '2', name: 'Marcus Blade', photo: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&q=80', description: 'Expert in hot towel shaves and classic cuts.', is_active: true, price_from: 30, rating: 4.7 },
  { id: '3', name: 'Jimmy Sharp', photo: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&q=80', description: 'Modern fades and creative styling.', is_active: true, price_from: 40, rating: 5.0 },
];

const mockServices: Service[] = [
  { id: 's1', name: 'Signature Haircut', duration: 45, price: 40, is_active: true },
  { id: 's2', name: 'Beard Trim & Line Up', duration: 30, price: 25, is_active: true },
  { id: 's3', name: 'The Combo (Hair + Beard)', duration: 60, price: 60, is_active: true },
  { id: 's4', name: 'Hot Towel Shave', duration: 45, price: 45, is_active: true },
  { id: 's5', name: 'Father & Son Cut', duration: 90, price: 70, is_active: true },
];

// Everyone works everyday 10:00 to 20:00 for the MVP demo
const generateSchedules = (): Schedule[] => {
  const schedules: Schedule[] = [];
  mockBarbers.forEach(b => {
    for (let i = 0; i < 7; i++) {
      schedules.push({ id: `sch_${b.id}_${i}`, barber_id: b.id, day_of_week: i, start_time: '10:00', end_time: '20:00' });
    }
  });
  return schedules;
};

export const useStore = create<StoreState>((set, get) => ({
  barbers: mockBarbers,
  services: mockServices,
  bookings: [
    {
      id: 'b1',
      user: { id: 'u1', name: 'John Doe', phone: '+1234567890', created_at: new Date().toISOString() },
      barber_id: '1',
      service_id: 's1',
      start_time: new Date(new Date().setHours(12, 0, 0, 0)).toISOString(),
      end_time: new Date(new Date().setHours(12, 45, 0, 0)).toISOString(),
      status: 'confirmed',
      source: 'web',
      created_at: new Date().toISOString(),
    }
  ],
  schedules: generateSchedules(),
  timeOffs: [],

  getBarberServices: (barberId: string) => {
    // For MVP, all barbers do all services
    return get().services;
  },

  getAvailableSlots: (barberId, date, duration) => {
    const { schedules, bookings, timeOffs } = get();
    
    const dayOfWeek = date.getDay();
    const schedule = schedules.find(s => s.barber_id === barberId && s.day_of_week === dayOfWeek);
    
    if (!schedule) return [];

    const dateStr = format(date, 'yyyy-MM-dd');
    const today = new Date();
    
    // Parse schedule start and end times for this specific day
    const dayStart = parse(schedule.start_time, 'HH:mm', date);
    const dayEnd = parse(schedule.end_time, 'HH:mm', date);

    const slots: string[] = [];
    let currentSlot = dayStart;

    // Fetch existing bookings for this barber on this date
    const dayBookings = bookings.filter(b => 
      b.barber_id === barberId && 
      b.status !== 'canceled' &&
      isSameDay(new Date(b.start_time), date)
    );

    const dayTimeOffs = timeOffs.filter(t => t.barber_id === barberId && t.date === dateStr);

    while (addMinutes(currentSlot, duration) <= dayEnd) {
      const slotEnd = addMinutes(currentSlot, duration);
      
      // Check if slot is in the past
      if (isBefore(currentSlot, today)) {
        currentSlot = addMinutes(currentSlot, 15);
        continue;
      }

      // Check conflicts with bookings (Atomic overlap check)
      const hasBookingConflict = dayBookings.some(b => {
        const bStart = new Date(b.start_time);
        const bEnd = new Date(b.end_time);
        return (currentSlot < bEnd && slotEnd > bStart);
      });

      // Check conflicts with time off
      const hasTimeOffConflict = dayTimeOffs.some(t => {
        const tStart = parse(t.start_time, 'HH:mm', date);
        const tEnd = parse(t.end_time, 'HH:mm', date);
        return (currentSlot < tEnd && slotEnd > tStart);
      });

      if (!hasBookingConflict && !hasTimeOffConflict) {
        slots.push(format(currentSlot, 'HH:mm'));
      }

      // Move by 15-minute intervals for more flexible slots, or by service duration
      currentSlot = addMinutes(currentSlot, 15); 
    }

    return slots;
  },

  createBooking: async (bookingData) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const state = get();
    // Re-verify atomic conflict (simplified for frontend mock)
    const newStart = new Date(bookingData.start_time);
    const newEnd = new Date(bookingData.end_time);
    
    const conflict = state.bookings.some(b => 
      b.barber_id === bookingData.barber_id &&
      b.status !== 'canceled' &&
      isSameDay(new Date(b.start_time), newStart) &&
      (newStart < new Date(b.end_time) && newEnd > new Date(b.start_time))
    );

    if (conflict) {
      return false; // Reject
    }

    const newBooking: Booking = {
      ...bookingData,
      id: Math.random().toString(36).substring(7),
      status: 'pending',
      created_at: new Date().toISOString()
    };

    set(state => ({
      bookings: [...state.bookings, newBooking]
    }));

    return true;
  },

  updateBookingStatus: (id, status) => {
    set(state => ({
      bookings: state.bookings.map(b => b.id === id ? { ...b, status } : b)
    }));
  }
}));