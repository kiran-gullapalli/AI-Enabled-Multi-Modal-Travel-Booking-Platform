"use client";

import React, { useState, useEffect } from 'react';
import ServiceFormModal from '@/components/provider/add-service-form';
import { getAuthFromStorage, clearAuthStorage, StoredAuth } from '@/utils/authStorage';
import { useRouter } from 'next/navigation';

// Import modular components
import DashboardPage from '@/components/provider/DashboardPage';
import ServicesPage from '@/components/provider/ServicesPage';
import BookingsPage from '@/components/provider/BookingsPage';
import FinancesPage from '@/components/provider/FinancesPage';
import AnalyticsPage from '@/components/provider/AnalyticsPage';
import ReviewsPage from '@/components/provider/ReviewsPage';
import ProfilePage from '@/components/provider/ProfilePage';
import Sidebar from '@/components/provider/Sidebar';
import Header from '@/components/provider/Header';

// Types
interface Booking {
  id: string;
  passengerName: string;
  route: string;
  date: string;
  seats: string;
  status: 'confirmed' | 'cancelled' | 'completed' | 'no-show';
  amount: number;
}

interface Service {
  id: string;
  route: string;
  type: 'bus' | 'train' | 'flight';
  timing: string;
  vehicle: string;
  capacity: number;
  occupancy: number;
  status: 'active' | 'suspended';
  price: number;
}

interface Transaction {
  id: string;
  type: 'payment' | 'refund';
  amount: number;
  date: string;
  bookingId: string;
  status: 'completed' | 'pending';
}

interface Review {
  id: string;
  passenger: string;
  rating: number;
  comment: string;
  date: string;
  service: string;
  responded: boolean;
}

// Mock Data
const mockBookings: Booking[] = [
  { id: 'BK001', passengerName: 'John Doe', route: 'Mumbai → Delhi', date: '2025-10-15', seats: 'A1, A2', status: 'confirmed', amount: 2500 },
  { id: 'BK002', passengerName: 'Jane Smith', route: 'Delhi → Bangalore', date: '2025-10-16', seats: 'B3', status: 'confirmed', amount: 3200 },
  { id: 'BK003', passengerName: 'Mike Johnson', route: 'Mumbai → Goa', date: '2025-10-14', seats: 'C5, C6', status: 'completed', amount: 1800 },
  { id: 'BK004', passengerName: 'Sarah Williams', route: 'Bangalore → Chennai', date: '2025-10-13', seats: 'D1', status: 'cancelled', amount: 1500 },
  { id: 'BK005', passengerName: 'Robert Brown', route: 'Delhi → Jaipur', date: '2025-10-17', seats: 'E2, E3, E4', status: 'confirmed', amount: 4200 },
];

const mockServices: Service[] = [
  { id: 'SRV001', route: 'Mumbai → Delhi', type: 'bus', timing: '08:00 AM', vehicle: 'Volvo AC', capacity: 40, occupancy: 32, status: 'active', price: 1250 },
  { id: 'SRV002', route: 'Delhi → Bangalore', type: 'flight', timing: '10:30 AM', vehicle: 'Boeing 737', capacity: 180, occupancy: 165, status: 'active', price: 3200 },
  { id: 'SRV003', route: 'Mumbai → Goa', type: 'bus', timing: '09:00 PM', vehicle: 'Sleeper AC', capacity: 32, occupancy: 28, status: 'active', price: 900 },
  { id: 'SRV004', route: 'Bangalore → Chennai', type: 'train', timing: '06:00 AM', vehicle: 'Express AC', capacity: 72, occupancy: 45, status: 'suspended', price: 750 },
];

const mockTransactions: Transaction[] = [
  { id: 'TXN001', type: 'payment', amount: 2500, date: '2025-10-10', bookingId: 'BK001', status: 'completed' },
  { id: 'TXN002', type: 'payment', amount: 3200, date: '2025-10-11', bookingId: 'BK002', status: 'completed' },
  { id: 'TXN003', type: 'refund', amount: 1500, date: '2025-10-12', bookingId: 'BK004', status: 'completed' },
  { id: 'TXN004', type: 'payment', amount: 1800, date: '2025-10-09', bookingId: 'BK003', status: 'completed' },
];

const mockReviews: Review[] = [
  { id: 'REV001', passenger: 'John D.', rating: 5, comment: 'Excellent service! Very comfortable journey.', date: '2025-10-11', service: 'Mumbai → Delhi', responded: false },
  { id: 'REV002', passenger: 'Sarah W.', rating: 4, comment: 'Good experience overall, slight delay at start.', date: '2025-10-10', service: 'Bangalore → Chennai', responded: true },
  { id: 'REV003', passenger: 'Mike J.', rating: 5, comment: 'Professional staff and clean vehicle.', date: '2025-10-09', service: 'Mumbai → Goa', responded: false },
];

const revenueData = [
  { month: 'Apr', revenue: 45000 },
  { month: 'May', revenue: 52000 },
  { month: 'Jun', revenue: 48000 },
  { month: 'Jul', revenue: 61000 },
  { month: 'Aug', revenue: 55000 },
  { month: 'Sep', revenue: 67000 },
  { month: 'Oct', revenue: 58000 },
];

const performanceData = [
  { route: 'Mumbai-Delhi', bookings: 320 },
  { route: 'Delhi-Bangalore', bookings: 280 },
  { route: 'Mumbai-Goa', bookings: 245 },
  { route: 'Bangalore-Chennai', bookings: 190 },
];

const bookingDistribution = [
  { name: 'Bus', value: 45 },
  { name: 'Train', value: 30 },
  { name: 'Flight', value: 25 },
];

const COLORS = ['#8B5CF6', '#EC4899', '#F59E0B'];

// Main App Component
export default function ProviderPortal() {
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [services, setServices] = useState(mockServices);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [selectedBookings, setSelectedBookings] = useState<string[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // Auth state
  const [authData, setAuthData] = useState<StoredAuth | null>(null);
  const [username, setUsername] = useState('TransportCo');
  
  // Profile data state
  const [profileData, setProfileData] = useState({
    company_name: '',
    license_info: '',
    email: '',
    contact_number: '',
    status: '',
    verified: false
  });
  
  // Password change state
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordAlert, setPasswordAlert] = useState<{ type: 'error' | 'success', message: string } | null>(null);

  const handleServiceSubmit = () => {
    // TODO: Implement API call to save service
    console.log('Service submitted');
    setShowServiceModal(false);
  };

  // Load auth data on mount
  useEffect(() => {
    const auth = getAuthFromStorage();
    if (auth) {
      setAuthData(auth);
      setUsername(auth.username || 'TransportCo');
    }
  }, []);

  // Read CSRF token from cookies (Django default name: csrftoken)
  const getCsrfTokenFromCookies = (): string | null => {
    if (typeof document === "undefined") return null;
    const name = "csrftoken=";
    const raw = document.cookie.split(";").map((c) => c.trim());
    for (const part of raw) {
      if (part.startsWith(name)) {
        return decodeURIComponent(part.slice(name.length));
      }
    }
    return null;
  };

  const fetchProfileData = async () => {
    const auth = getAuthFromStorage();
    if (!auth) return;

    const csrf = getCsrfTokenFromCookies();
    try {
      const response = await fetch(`http://127.0.0.1:8000/user_management/service-providers/${auth.user_id}/`, {
        headers: {
          'accept': 'application/json',
          'Authorization': `Token ${auth.token}`,
          ...(csrf ? { 'X-CSRFTOKEN': csrf } : {})
        }
      });

      if (response.ok) {
        const data = await response.json();
        setProfileData({
          company_name: data.company_name || '',
          license_info: data.license_info || '',
          email: data.email || '',
          contact_number: data.contact_number || '',
          status: data.status || '',
          verified: data.verified || false
        });
        setUsername(data.username || 'TransportCo');
      }
    } catch (error) {
      console.error('Error fetching profile data:', error);
    }
  };

  const handlePasswordChange = async () => {
    const auth = getAuthFromStorage();
    if (!auth) {
      setPasswordAlert({ type: 'error', message: 'Authentication required' });
      return;
    }

    // Validation 1: All fields must be at least 8 characters
    if (passwordData.currentPassword.length < 8 || 
        passwordData.newPassword.length < 8 || 
        passwordData.confirmPassword.length < 8) {
      setPasswordAlert({ type: 'error', message: 'All password fields must be at least 8 characters long' });
      return;
    }

    // Validation 2: New password and confirm password must match
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordAlert({ type: 'error', message: 'New password and confirm password do not match' });
      return;
    }

    // Validation 3: Old password shouldn't be same as new password
    if (passwordData.currentPassword === passwordData.newPassword) {
      setPasswordAlert({ type: 'error', message: 'New password must be different from current password' });
      return;
    }

    const csrf = getCsrfTokenFromCookies();

    try {
      const response = await fetch('http://127.0.0.1:8000/auth/change-password/', {
        method: 'POST',
        headers: {
          'accept': 'application/json',
          'Authorization': `Token ${auth.token}`,
          'Content-Type': 'application/json',
          ...(csrf ? { 'X-CSRFTOKEN': csrf } : {})
        },
        body: JSON.stringify({
          token: auth.token,
          old_password: passwordData.currentPassword,
          new_password: passwordData.newPassword
        })
      });

      if (response.ok) {
        const data = await response.json();
        setPasswordAlert({ type: 'success', message: data.message || 'Password changed successfully' });
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        const errorData = await response.json();
        setPasswordAlert({ type: 'error', message: errorData.message || 'Failed to change password' });
      }
    } catch (error) {
      console.error('Error changing password:', error);
      setPasswordAlert({ type: 'error', message: 'Network error occurred' });
    }
  };

  const handleLogout = () => {
    clearAuthStorage();
    router.push('/');
  };

  // Fetch profile data when profile page is opened
  useEffect(() => {
    if (currentPage === 'profile' && authData) {
      fetchProfileData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, authData]);

  // Theme colors
  const theme = {
    dark: {
      bg: 'bg-gray-950',
      card: 'bg-gradient-to-br from-gray-800 to-gray-900',
      cardBorder: 'border-gray-700',
      text: 'text-white',
      textSecondary: 'text-gray-400',
      input: 'bg-gray-700 border-gray-600 text-white',
      hover: 'hover:bg-gray-700',
      sidebar: 'bg-gradient-to-b from-gray-900 to-gray-800',
    },
    light: {
      bg: 'bg-gradient-to-br from-blue-50 via-indigo-50 to-sky-50',
      card: 'bg-white',
      cardBorder: 'border-gray-200',
      text: 'text-gray-900',
      textSecondary: 'text-gray-600',
      input: 'bg-white border-gray-300 text-gray-900',
      hover: 'hover:bg-gray-100',
      sidebar: 'bg-white',
    }
  };

  const t = isDarkMode ? theme.dark : theme.light;

  const toggleBookingSelection = (id: string) => {
    setSelectedBookings(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleAddServiceClick = () => {
    setSelectedService(null);
    setShowServiceModal(true);
  };

  const handleEditServiceClick = (service: Service) => {
    setSelectedService(service);
    setShowServiceModal(true);
  };

  return (
    <div className={`flex h-screen ${t.bg} overflow-hidden`}>
      <Sidebar 
        theme={t}
        isDarkMode={isDarkMode}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        handleLogout={handleLogout}
      />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          theme={t}
          isDarkMode={isDarkMode}
          setIsDarkMode={setIsDarkMode}
          username={username}
        />
        
        <div className="flex-1 overflow-y-auto">
          <div className="p-6 max-w-7xl mx-auto">
            {currentPage === 'dashboard' && (
              <DashboardPage 
                theme={t}
                isDarkMode={isDarkMode}
                username={username}
                mockBookings={mockBookings}
                revenueData={revenueData}
                performanceData={performanceData}
                bookingDistribution={bookingDistribution}
                COLORS={COLORS}
                onAddService={handleAddServiceClick}
              />
            )}
            {currentPage === 'services' && (
              <ServicesPage 
                theme={t}
                isDarkMode={isDarkMode}
                services={services}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                onAddService={handleAddServiceClick}
                onEditService={handleEditServiceClick}
                showServiceModal={showServiceModal}
                ServiceFormModal={ServiceFormModal}
                selectedService={selectedService}
                setShowServiceModal={setShowServiceModal}
                handleServiceSubmit={handleServiceSubmit}
              />
            )}
            {currentPage === 'bookings' && (
              <BookingsPage 
                theme={t}
                isDarkMode={isDarkMode}
                bookings={mockBookings}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                selectedBookings={selectedBookings}
                toggleBookingSelection={toggleBookingSelection}
                showNotificationModal={showNotificationModal}
                setShowNotificationModal={setShowNotificationModal}
              />
            )}
            {currentPage === 'finances' && (
              <FinancesPage 
                theme={t}
                isDarkMode={isDarkMode}
                mockTransactions={mockTransactions}
                COLORS={COLORS}
              />
            )}
            {currentPage === 'analytics' && (
              <AnalyticsPage 
                theme={t}
                isDarkMode={isDarkMode}
                revenueData={revenueData}
              />
            )}
            {currentPage === 'reviews' && (
              <ReviewsPage 
                theme={t}
                isDarkMode={isDarkMode}
                mockReviews={mockReviews}
              />
            )}
            {currentPage === 'profile' && (
              <ProfilePage 
                theme={t}
                isDarkMode={isDarkMode}
                username={username}
                profileData={profileData}
                setProfileData={setProfileData}
                passwordData={passwordData}
                setPasswordData={setPasswordData}
                passwordAlert={passwordAlert}
                setPasswordAlert={setPasswordAlert}
                handlePasswordChange={handlePasswordChange}
              />
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        ::-webkit-scrollbar-track {
          background: ${isDarkMode ? '#1F2937' : '#E5E7EB'};
        }
        ::-webkit-scrollbar-thumb {
          background: ${isDarkMode ? '#4B5563' : '#9CA3AF'};
          border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: ${isDarkMode ? '#6B7280' : '#6B7280'};
        }
      `}</style>
    </div>
  );
}
