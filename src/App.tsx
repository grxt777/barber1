import React from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ClientHome, BarberProfile } from './pages/Client';
import { AdminApp } from './pages/Admin';
import { Button } from './components/ui';

const TopNav = () => {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  if (isAdmin) return null; // Admin has its own sidebar

  return (
    <header className="sticky top-0 z-50 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="font-serif text-2xl text-amber-500 font-bold tracking-tight">LUXE</Link>
        <div className="flex items-center gap-4">
          <Link to="/admin">
            <Button variant="ghost" className="text-sm">Admin Panel</Button>
          </Link>
        </div>
      </div>
    </header>
  );
};

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-zinc-950 text-zinc-50 font-sans selection:bg-amber-500/30 selection:text-amber-200">
        <TopNav />
        <Routes>
          {/* Client Routes */}
          <Route path="/" element={<ClientHome />} />
          <Route path="/barbers" element={<ClientHome />} />
          <Route path="/barber/:id" element={<BarberProfile />} />
          
          {/* Admin Routes */}
          <Route path="/admin/*" element={<AdminApp />} />
        </Routes>
        <Toaster 
          position="bottom-center"
          toastOptions={{
            style: {
              background: '#18181b', // zinc-900
              color: '#fff',
              border: '1px solid #27272a' // zinc-800
            }
          }}
        />
      </div>
    </BrowserRouter>
  );
}

export default App;