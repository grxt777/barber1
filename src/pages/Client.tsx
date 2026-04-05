import React, { useState } from 'react';
import { Routes, Route, Link, useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useStore } from '../store';
import { Button, Card, Input } from '../components/ui';
import { Calendar, Clock, Scissors, Star, ChevronRight, User, Phone, CheckCircle } from 'lucide-react';
import { format, addDays, startOfToday, isSameDay } from 'date-fns';
import { toast } from 'react-hot-toast';

export const ClientHome = () => {
  const barbers = useStore(state => state.barbers);

  return (
    <div className="min-h-screen pb-20">
      {/* Hero */}
      <div className="relative h-[60vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-black/60 z-10" />
        <img 
          src="https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=1600&q=80" 
          alt="Barbershop" 
          className="absolute inset-0 w-full h-full object-cover grayscale"
        />
        <div className="relative z-20 text-center px-4 max-w-3xl">
          <h1 className="font-serif text-5xl md:text-7xl mb-6 tracking-tight text-white">
            The Gentlemen's <span className="text-amber-500 italic">Lounge</span>
          </h1>
          <p className="text-lg md:text-xl text-zinc-300 mb-10 max-w-xl mx-auto font-light">
            Premium grooming for the modern man. Experience the art of traditional barbering.
          </p>
          <Link to="/barbers">
            <Button className="px-8 py-6 text-lg rounded-full">Book an Appointment</Button>
          </Link>
        </div>
      </div>

      {/* Barbers List */}
      <div className="max-w-6xl mx-auto px-4 mt-20">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="font-serif text-4xl mb-2 text-white">Our Master Barbers</h2>
            <p className="text-zinc-400">Select your barber to book a session.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {barbers.map(barber => (
            <Link to={`/barber/${barber.id}`} key={barber.id} className="group block">
              <div className="relative overflow-hidden rounded-2xl aspect-[3/4] mb-4">
                <img 
                  src={barber.photo} 
                  alt={barber.name} 
                  className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent opacity-80" />
                <div className="absolute bottom-0 left-0 p-6 w-full">
                  <div className="flex justify-between items-end">
                    <div>
                      <h3 className="font-serif text-2xl text-white mb-1">{barber.name}</h3>
                      <p className="text-amber-500 text-sm">From ${barber.price_from}</p>
                    </div>
                    {barber.rating && (
                      <div className="flex items-center text-amber-500 bg-black/50 backdrop-blur-sm px-2 py-1 rounded-lg">
                        <Star className="w-4 h-4 fill-current mr-1" />
                        <span className="text-sm font-medium text-white">{barber.rating}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export const BarberProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const barber = useStore(state => state.barbers.find(b => b.id === id));
  const services = useStore(state => state.getBarberServices(id || ''));
  const createBooking = useStore(state => state.createBooking);
  const getAvailableSlots = useStore(state => state.getAvailableSlots);

  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(startOfToday());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!barber) return <div className="p-20 text-center">Barber not found</div>;

  const dates = Array.from({ length: 7 }, (_, i) => addDays(startOfToday(), i));
  const serviceDetails = services.find(s => s.id === selectedService);
  
  // Available slots logic based on selected service duration
  const slots = selectedService && serviceDetails
    ? getAvailableSlots(barber.id, selectedDate, serviceDetails.duration)
    : [];

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService || !selectedTime || !name || !phone || !serviceDetails) return;

    setIsSubmitting(true);

    const [hours, minutes] = selectedTime.split(':').map(Number);
    const startDateTime = new Date(selectedDate);
    startDateTime.setHours(hours, minutes, 0, 0);
    
    const endDateTime = new Date(startDateTime);
    endDateTime.setMinutes(endDateTime.getMinutes() + serviceDetails.duration);

    const success = await createBooking({
      user: { id: `u_${Date.now()}`, name, phone, created_at: new Date().toISOString() },
      barber_id: barber.id,
      service_id: selectedService,
      start_time: startDateTime.toISOString(),
      end_time: endDateTime.toISOString(),
      source: 'web'
    });

    setIsSubmitting(false);

    if (success) {
      toast.success('Telegram Notification Sent to Barber!'); // Mock Telegram Push
      setIsSuccess(true);
    } else {
      toast.error('This slot was just booked! Please select another time.');
      // Refresh slots implicitly by state
      setSelectedTime(null);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center py-12">
          <div className="w-20 h-20 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10" />
          </div>
          <h2 className="font-serif text-3xl mb-4 text-white">Booking Confirmed</h2>
          <p className="text-zinc-400 mb-8">
            Your appointment with <strong className="text-white">{barber.name}</strong> is set for <br/>
            <strong className="text-white">{format(selectedDate, 'MMM d, yyyy')} at {selectedTime}</strong>.
          </p>
          <Button onClick={() => navigate('/')} className="w-full">Back to Home</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* Barber Header */}
      <div className="flex items-center gap-6 mb-12 border-b border-zinc-800 pb-8">
        <img src={barber.photo} alt={barber.name} className="w-24 h-24 rounded-full object-cover border-2 border-amber-500/20" />
        <div>
          <h1 className="font-serif text-3xl text-white mb-2">{barber.name}</h1>
          <p className="text-zinc-400 max-w-xl">{barber.description}</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Main Content */}
        <div className="flex-1 space-y-8">
          {/* Step 1: Service */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: step !== 1 ? 0.5 : 1, y: 0 }} className={step !== 1 ? 'pointer-events-none' : ''}>
            <div className="flex items-center gap-3 mb-4">
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-zinc-800 text-amber-500 font-bold">1</span>
              <h2 className="text-xl font-medium text-white">Select Service</h2>
            </div>
            <div className="grid gap-3">
              {services.map(service => (
                <div 
                  key={service.id}
                  onClick={() => { setSelectedService(service.id); setStep(2); }}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    selectedService === service.id 
                      ? 'border-amber-500 bg-amber-500/10' 
                      : 'border-zinc-800 bg-zinc-900/40 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-medium text-white">{service.name}</h3>
                      <p className="text-sm text-zinc-400 mt-1 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {service.duration} mins
                      </p>
                    </div>
                    <div className="text-lg font-serif text-amber-500">${service.price}</div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Step 2: Date & Time */}
          {step >= 2 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: step !== 2 ? 0.5 : 1, y: 0 }} className={step !== 2 ? 'pointer-events-none' : ''}>
              <div className="flex items-center gap-3 mb-6">
                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-zinc-800 text-amber-500 font-bold">2</span>
                <h2 className="text-xl font-medium text-white">Select Date & Time</h2>
              </div>
              
              <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide">
                {dates.map(date => (
                  <button
                    key={date.toISOString()}
                    onClick={() => { setSelectedDate(date); setSelectedTime(null); }}
                    className={`flex-shrink-0 flex flex-col items-center justify-center w-16 h-20 rounded-xl border transition-colors ${
                      isSameDay(selectedDate, date)
                        ? 'border-amber-500 bg-amber-500 text-zinc-950'
                        : 'border-zinc-800 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700 hover:text-white'
                    }`}
                  >
                    <span className="text-xs uppercase font-medium">{format(date, 'EEE')}</span>
                    <span className="text-xl font-bold mt-1">{format(date, 'd')}</span>
                  </button>
                ))}
              </div>

              {slots.length > 0 ? (
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-3 mt-4">
                  {slots.map(time => (
                    <button
                      key={time}
                      onClick={() => { setSelectedTime(time); setStep(3); }}
                      className={`py-2 rounded-lg text-sm font-medium transition-colors border ${
                        selectedTime === time
                          ? 'border-amber-500 bg-amber-500/20 text-amber-500'
                          : 'border-zinc-800 bg-zinc-900/40 text-zinc-300 hover:border-zinc-600'
                      }`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-zinc-500 bg-zinc-900/20 rounded-xl border border-zinc-800/50 mt-4">
                  No slots available for this date.
                </div>
              )}
            </motion.div>
          )}

          {/* Step 3: Details */}
          {step === 3 && (
            <div>
              <div className="flex items-center gap-3 mb-6">
                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-zinc-800 text-amber-500 font-bold">3</span>
                <h2 className="text-xl font-medium text-white">Your Details</h2>
              </div>
              
              <form onSubmit={handleBooking} className="space-y-4">
                <div>
                  <label className="block text-sm text-zinc-400 mb-1.5">Full Name <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 h-5 w-5 text-zinc-500" />
                    <Input 
                      required 
                      className="pl-10" 
                      placeholder="John Doe" 
                      value={name} 
                      onChange={e => setName(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-zinc-400 mb-1.5">Phone Number <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-2.5 h-5 w-5 text-zinc-500" />
                    <Input 
                      required 
                      type="tel"
                      className="pl-10" 
                      placeholder="+1 (555) 000-0000" 
                      value={phone} 
                      onChange={e => setPhone(e.target.value)}
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full mt-6 py-3" isLoading={isSubmitting}>
                  Confirm Booking
                </Button>
              </form>
            </div>
          )}
        </div>

        {/* Sidebar Summary */}
        <div className="w-full md:w-80">
          <Card className="sticky top-8">
            <h3 className="font-serif text-lg mb-4 text-white">Booking Summary</h3>
            <div className="space-y-4 text-sm">
              <div className="flex justify-between items-start">
                <span className="text-zinc-500">Barber</span>
                <span className="text-white text-right font-medium">{barber.name}</span>
              </div>
              {selectedService && serviceDetails && (
                <>
                  <div className="flex justify-between items-start">
                    <span className="text-zinc-500">Service</span>
                    <span className="text-white text-right">{serviceDetails.name}</span>
                  </div>
                  <div className="flex justify-between items-start">
                    <span className="text-zinc-500">Duration</span>
                    <span className="text-white text-right">{serviceDetails.duration} min</span>
                  </div>
                </>
              )}
              {selectedTime && (
                <div className="flex justify-between items-start">
                  <span className="text-zinc-500">Date & Time</span>
                  <span className="text-white text-right">
                    {format(selectedDate, 'MMM d, yyyy')}<br/>
                    {selectedTime}
                  </span>
                </div>
              )}
              
              <div className="pt-4 border-t border-zinc-800 mt-4 flex justify-between items-center">
                <span className="text-zinc-400">Total Price</span>
                <span className="font-serif text-2xl text-amber-500">
                  ${serviceDetails ? serviceDetails.price : '0'}
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};