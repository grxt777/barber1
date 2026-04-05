import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { useStore } from '../store';
import { Button, Card, Badge } from '../components/ui';
import { Calendar, Users, Scissors, LayoutDashboard, CheckCircle, XCircle, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { BookingStatus } from '../types';

const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  
  const navItems = [
    { icon: LayoutDashboard, label: 'Bookings', path: '/admin' },
    { icon: Users, label: 'Clients', path: '/admin/clients' },
    { icon: Scissors, label: 'Barbers & Services', path: '/admin/settings' },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-zinc-800 bg-zinc-900/50 hidden md:block">
        <div className="p-6">
          <h2 className="font-serif text-2xl text-amber-500 font-bold tracking-tight">LUXE Admin</h2>
          <p className="text-zinc-500 text-sm mt-1">CRM & Booking</p>
        </div>
        <nav className="px-4 mt-6 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                  isActive ? 'bg-amber-500/10 text-amber-500' : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
};

const BookingsDashboard = () => {
  const { bookings, barbers, services, updateBookingStatus } = useStore();

  // Sort bookings by start_time descending
  const sortedBookings = [...bookings].sort((a, b) => new Date(b.start_time).getTime() - new Date(a.start_time).getTime());

  const getStatusBadge = (status: BookingStatus) => {
    switch(status) {
      case 'pending': return <Badge variant="warning"><Clock className="w-3 h-3 mr-1"/> Pending</Badge>;
      case 'confirmed': return <Badge variant="success"><CheckCircle className="w-3 h-3 mr-1"/> Confirmed</Badge>;
      case 'completed': return <Badge variant="default">Completed</Badge>;
      case 'canceled': return <Badge variant="danger"><XCircle className="w-3 h-3 mr-1"/> Canceled</Badge>;
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-serif text-white mb-2">Bookings</h1>
        <p className="text-zinc-400">Manage all appointments and schedules.</p>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-zinc-300">
            <thead className="bg-zinc-900/80 text-xs uppercase text-zinc-500 border-b border-zinc-800">
              <tr>
                <th className="px-6 py-4">Client</th>
                <th className="px-6 py-4">Barber & Service</th>
                <th className="px-6 py-4">Date & Time</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {sortedBookings.map((booking) => {
                const barber = barbers.find(b => b.id === booking.barber_id);
                const service = services.find(s => s.id === booking.service_id);
                const date = new Date(booking.start_time);

                return (
                  <tr key={booking.id} className="hover:bg-zinc-800/20 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-white">{booking.user.name}</div>
                      <div className="text-zinc-500 text-xs mt-0.5">{booking.user.phone}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-white">{barber?.name}</div>
                      <div className="text-zinc-500 text-xs mt-0.5">{service?.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-white">{format(date, 'MMM d, yyyy')}</div>
                      <div className="text-zinc-500 text-xs mt-0.5">
                        {format(date, 'HH:mm')} - {format(new Date(booking.end_time), 'HH:mm')}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(booking.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right space-x-2">
                      {booking.status === 'pending' && (
                        <>
                          <Button variant="outline" onClick={() => updateBookingStatus(booking.id, 'confirmed')} className="text-xs h-8 px-2 py-1 mr-2">Confirm</Button>
                          <Button variant="danger" onClick={() => updateBookingStatus(booking.id, 'canceled')} className="text-xs h-8 px-2 py-1">Cancel</Button>
                        </>
                      )}
                      {booking.status === 'confirmed' && (
                        <Button variant="outline" onClick={() => updateBookingStatus(booking.id, 'completed')} className="text-xs h-8 px-2 py-1">Mark Complete</Button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {sortedBookings.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-zinc-500">
                    No bookings found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

const MockPage = ({ title }: { title: string }) => (
  <div>
    <h1 className="text-3xl font-serif text-white mb-6">{title}</h1>
    <Card className="h-64 flex items-center justify-center border-dashed border-2 border-zinc-800">
      <p className="text-zinc-500">Feature coming in full release.</p>
    </Card>
  </div>
);

export const AdminApp = () => {
  return (
    <AdminLayout>
      <Routes>
        <Route path="/" element={<BookingsDashboard />} />
        <Route path="/clients" element={<MockPage title="Clients CRM" />} />
        <Route path="/settings" element={<MockPage title="Barbers & Services Settings" />} />
      </Routes>
    </AdminLayout>
  );
};