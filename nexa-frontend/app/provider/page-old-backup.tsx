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

// Indian Cities List
const INDIAN_CITIES = [
  'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Ahmedabad',
  'Surat', 'Jaipur', 'Lucknow', 'Kanpur', 'Nagpur', 'Indore', 'Thane', 'Bhopal',
  'Visakhapatnam', 'Pimpri-Chinchwad', 'Patna', 'Vadodara', 'Ghaziabad', 'Ludhiana',
  'Agra', 'Nashik', 'Faridabad', 'Meerut', 'Rajkot', 'Kalyan-Dombivli', 'Vasai-Virar',
  'Varanasi', 'Srinagar', 'Aurangabad', 'Dhanbad', 'Amritsar', 'Navi Mumbai', 'Allahabad',
  'Ranchi', 'Howrah', 'Coimbatore', 'Jabalpur', 'Gwalior', 'Vijayawada', 'Jodhpur',
  'Madurai', 'Raipur', 'Kota', 'Guwahati', 'Chandigarh', 'Solapur', 'Hubli-Dharwad',
  'Mysore', 'Tiruchirappalli', 'Bareilly', 'Aligarh', 'Tiruppur', 'Moradabad', 'Jalandhar',
  'Bhubaneswar', 'Salem', 'Warangal', 'Mira-Bhayandar', 'Thiruvananthapuram', 'Bhiwandi',
  'Saharanpur', 'Gorakhpur', 'Guntur', 'Bikaner', 'Amravati', 'Noida', 'Jamshedpur',
  'Bhilai', 'Cuttack', 'Firozabad', 'Kochi', 'Nellore', 'Bhavnagar', 'Dehradun',
  'Durgapur', 'Asansol', 'Rourkela', 'Nanded', 'Kolhapur', 'Ajmer', 'Akola', 'Gulbarga',
  'Jamnagar', 'Ujjain', 'Loni', 'Siliguri', 'Jhansi', 'Ulhasnagar', 'Jammu', 'Mangalore',
  'Erode', 'Belgaum', 'Ambattur', 'Tirunelveli', 'Malegaon', 'Gaya', 'Jalgaon', 'Udaipur', 'Maheshtala'
].sort();

// Amenities List
const BUS_AMENITIES = [
  'Water Bottle', 'Blanket', 'Pillow', 'Charging Point', 
  'Reading Light', 'Toilet', 'CCTV', 'Wifi', 'Personal TV'
];

// Main App Component
export default function ProviderPortal() {
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [bookings, setBookings] = useState(mockBookings);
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

  // Service Form States
  const [serviceType, setServiceType] = useState<'bus' | 'train' | 'flight'>('bus');
  const [formData, setFormData] = useState({
    // Route Section (Common)
    source: '',
    destination: '',
    departureDate: undefined as Date | undefined,
    departureTime: '',
    arrivalDate: undefined as Date | undefined,
    arrivalTime: '',
    basePrice: '',
    stops: [] as string[],
    
    // Bus Specific
    nonSleeperPrice: '',
    sleeperPrice: '',
    sleeperRows: '',
    sleeperColumns: '',
    nonSleeperRows: '',
    nonSleeperColumns: '',
    
    // Train Specific
    estimatedDistance: '',
    secondACPrice: '',
    thirdACPrice: '',
    trainSleeperRows: '',
    trainSleeperColumns: '',
    trainNonSleeperRows: '',
    trainNonSleeperColumns: '',
    noOfBoggies: '',
    
    // Flight Specific
    economyPrice: '',
    premiumEconomyPrice: '',
    businessPrice: '',
    economyRows: '',
    economyColumns: '',
    premiumEconomyRows: '',
    premiumEconomyColumns: '',
    businessRows: '',
    businessColumns: '',
    flightNumber: '',
    airlineName: '',
    aircraftModel: '',
    
    // Vehicle Section
    registrationNo: '',
    vehicleModel: '',
    capacity: '',
    amenities: [] as string[],
    
    // Policy Section
    cancellationWindow: '',
    cancellationFee: '',
    rescheduleWindow: '',
    rescheduleFee: '',
    termsConditions: '',
  });
  const [newStop, setNewStop] = useState('');

  // Form Handlers
  const handleFormChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAmenityToggle = (amenity: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  const handleAddStop = () => {
    if (newStop.trim()) {
      setFormData(prev => ({
        ...prev,
        stops: [...prev.stops, newStop.trim()]
      }));
      setNewStop('');
    }
  };

  const handleRemoveStop = (index: number) => {
    setFormData(prev => ({
      ...prev,
      stops: prev.stops.filter((_, i) => i !== index)
    }));
  };

  const handleServiceSubmit = () => {
    // TODO: Implement API call to save service
    console.log('Service Data:', { serviceType, ...formData });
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

  // Fetch profile data when profile page is opened
  useEffect(() => {
    if (currentPage === 'profile' && authData) {
      fetchProfileData();
    }
  }, [currentPage, authData]);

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
    console.log('Fetching profile data...');
    console.log('Auth token:', auth.token);
    console.log('CSRF token from cookies:', csrf);
    console.log('User ID:', auth.user_id);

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
    <div className={`${t.card} rounded-xl p-6 border ${t.cardBorder} hover:border-sky-500 transition-all duration-300 hover:shadow-lg ${isDarkMode ? 'hover:shadow-sky-500/20' : 'hover:shadow-sky-300/40'}`}>
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg bg-gradient-to-br ${color}`}>
          <Icon className={`w-6 h-6 ${t.text}`} />
        </div>
        {change && (
          <div className={`flex items-center text-sm ${change > 0 ? (isDarkMode ? 'text-green-400' : 'text-green-600') : (isDarkMode ? 'text-red-400' : 'text-red-600')}`}>
            {change > 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
            {Math.abs(change)}%
          </div>
        )}
      </div>
      <div className={`${t.textSecondary} text-sm mb-1`}>{title}</div>
      <div className={`text-3xl font-bold ${t.text}`}>{value}</div>
    </div>
  );

  const DashboardPage = () => {
    const [animatedValues, setAnimatedValues] = useState({ bookings: 0, revenue: 0, occupancy: 0, routes: 0 });

    useEffect(() => {
      const targets = { bookings: 1247, revenue: 58000, occupancy: 82, routes: 24 };
      const duration = 1500;
      const steps = 60;
      const interval = duration / steps;

      let step = 0;
      const timer = setInterval(() => {
        step++;
        const progress = step / steps;
        setAnimatedValues({
          bookings: Math.floor(targets.bookings * progress),
          revenue: Math.floor(targets.revenue * progress),
          occupancy: Math.floor(targets.occupancy * progress),
          routes: Math.floor(targets.routes * progress),
        });
        if (step >= steps) clearInterval(timer);
      }, interval);

      return () => clearInterval(timer);
    }, []);

    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className={`text-3xl font-bold ${t.text} mb-2`}>Welcome back, {username}! 👋</h1>
            <p className={t.textSecondary}>Here&apos;s what&apos;s happening with your services today.</p>
          </div>
          <button 
            onClick={() => { setSelectedService(null); setShowServiceModal(true); }}
            className={`bg-gradient-to-r from-blue-600 via-blue-500 to-blue-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 via-blue-600 to-blue-700 transition-all duration-300 flex items-center gap-2 shadow-lg ${isDarkMode ? 'hover:shadow-sky-500/50' : 'hover:shadow-sky-300/50'}`}>
            <Plus className="w-5 h-5" />
            Add Service
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard icon={Package} title="Total Bookings" value={animatedValues.bookings.toLocaleString()} change={12} color="from-sky-600 to-sky-700" />
          <StatCard icon={DollarSign} title="Revenue (Oct)" value={`₹${animatedValues.revenue.toLocaleString()}`} change={8} color="from-pink-600 to-pink-700" />
          <StatCard icon={Users} title="Avg Occupancy" value={`${animatedValues.occupancy}%`} change={-3} color="from-blue-600 to-blue-700" />
          <StatCard icon={MapPin} title="Active Routes" value={animatedValues.routes} change={5} color="from-emerald-600 to-emerald-700" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className={`${t.card} rounded-xl p-6 border ${t.cardBorder}`}>
            <h3 className={`text-xl font-bold ${t.text} mb-4`}>Revenue Trends</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? "#374151" : "#E5E7EB"} />
                <XAxis dataKey="month" stroke={isDarkMode ? "#9CA3AF" : "#6B7280"} />
                <YAxis stroke={isDarkMode ? "#9CA3AF" : "#6B7280"} />
                <Tooltip contentStyle={{ backgroundColor: isDarkMode ? '#1F2937' : '#FFFFFF', border: `1px solid ${isDarkMode ? '#374151' : '#E5E7EB'}`, borderRadius: '8px', color: isDarkMode ? '#FFFFFF' : '#000000' }} />
                <Line type="monotone" dataKey="revenue" stroke="#8B5CF6" strokeWidth={3} dot={{ fill: '#8B5CF6', r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className={`${t.card} rounded-xl p-6 border ${t.cardBorder}`}>
            <h3 className={`text-xl font-bold ${t.text} mb-4`}>Route Performance</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? "#374151" : "#E5E7EB"} />
                <XAxis dataKey="route" stroke={isDarkMode ? "#9CA3AF" : "#6B7280"} angle={-45} textAnchor="end" height={100} />
                <YAxis stroke={isDarkMode ? "#9CA3AF" : "#6B7280"} />
                <Tooltip contentStyle={{ backgroundColor: isDarkMode ? '#1F2937' : '#FFFFFF', border: `1px solid ${isDarkMode ? '#374151' : '#E5E7EB'}`, borderRadius: '8px', color: isDarkMode ? '#FFFFFF' : '#000000' }} />
                <Bar dataKey="bookings" fill="#EC4899" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className={`${t.card} rounded-xl p-6 border ${t.cardBorder}`}>
            <h3 className={`text-xl font-bold ${t.text} mb-4`}>Booking Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={bookingDistribution} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value" label>
                  {bookingDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: isDarkMode ? '#1F2937' : '#FFFFFF', border: `1px solid ${isDarkMode ? '#374151' : '#E5E7EB'}`, borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 mt-4">
              {bookingDistribution.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index] }} />
                  <span className={`text-sm ${t.textSecondary}`}>{entry.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className={`lg:col-span-2 ${t.card} rounded-xl p-6 border ${t.cardBorder}`}>
            <h3 className={`text-xl font-bold ${t.text} mb-4`}>Recent Bookings</h3>
            <div className="space-y-3">
              {mockBookings.slice(0, 5).map((booking) => (
                <div key={booking.id} className={`flex items-center justify-between p-4 ${isDarkMode ? 'bg-gray-800/50 hover:bg-gray-700/50' : 'bg-gray-50 hover:bg-gray-100'} rounded-lg transition-colors`}>
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 via-blue-500 to-blue-600 flex items-center justify-center ${t.text} font-bold`}>
                      {booking.passengerName.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <div className={`${t.text} font-medium`}>{booking.passengerName}</div>
                      <div className={`text-sm ${t.textSecondary}`}>{booking.route}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`${t.text} font-semibold`}>₹{booking.amount}</div>
                    <div className={`text-xs px-2 py-1 rounded-full inline-block ${
                      booking.status === 'confirmed' ? 'bg-green-500/20 text-green-400' :
                      booking.status === 'completed' ? 'bg-blue-500/20 text-blue-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      {booking.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const ServicesPage = () => {
    const filteredServices = services.filter(s => 
      s.route.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.vehicle.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className={`text-3xl font-bold ${t.text}`}>Services & Routes</h1>
          <button 
            onClick={() => { setSelectedService(null); setShowServiceModal(true); }}
            className={`bg-gradient-to-r from-blue-600 via-blue-500 to-blue-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 via-blue-600 to-blue-700 transition-all duration-300 flex items-center gap-2 shadow-lg`}>
            <Plus className="w-5 h-5" />
            Add New Service
          </button>
        </div>

        <div className={`${t.card} rounded-xl p-4 border ${t.cardBorder}`}>
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${t.textSecondary} w-5 h-5`} />
              <input
                type="text"
                placeholder="Search services..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full pl-10 pr-4 py-2 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} border ${isDarkMode ? 'border-gray-600' : 'border-gray-300'} rounded-lg ${t.text} ${isDarkMode ? 'placeholder-gray-400' : 'placeholder-gray-500'} focus:outline-none focus:border-sky-500`}
              />
            </div>
            <button className={`px-4 py-2 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} border ${isDarkMode ? 'border-gray-600' : 'border-gray-300'} rounded-lg ${t.text} ${t.hover} transition-colors flex items-center gap-2`}>
              <Filter className="w-5 h-5" />
              Filters
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredServices.map((service) => (
            <div key={service.id} className={`${t.card} rounded-xl p-6 border ${t.cardBorder} hover:border-sky-500 transition-all duration-300 hover:shadow-lg hover:shadow-sky-500/20`}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className={`text-xl font-bold ${t.text}`}>{service.route}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      service.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                    }`}>
                      {service.status}
                    </span>
                  </div>
                  <div className={`flex items-center gap-2 ${t.textSecondary} text-sm`}>
                    <Clock className="w-4 h-4" />
                    {service.timing}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => { setSelectedService(service); setShowServiceModal(true); }}
                    className={`p-2 hover:${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded-lg transition-colors`}>
                    <Edit2 className={`w-4 h-4 ${t.textSecondary}`} />
                  </button>
                  <button className={`p-2 hover:${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded-lg transition-colors`}>
                    <Trash2 className="w-4 h-4 text-red-400" />
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`${t.textSecondary}`}>Vehicle</span>
                  <span className={`${t.text} font-medium`}>{service.vehicle}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={`${t.textSecondary}`}>Type</span>
                  <span className={`${t.text} font-medium capitalize`}>{service.type}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={`${t.textSecondary}`}>Price</span>
                  <span className={`${t.text} font-medium`}>₹{service.price}</span>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`${t.textSecondary}`}>Occupancy</span>
                    <span className={`${t.text} font-medium`}>{service.occupancy}/{service.capacity}</span>
                  </div>
                  <div className={`w-full ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded-full h-2`}>
                    <div 
                      className="bg-gradient-to-r from-blue-600 via-blue-500 to-blue-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${(service.occupancy / service.capacity) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {showServiceModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <ServiceFormModal 
              isDarkMode={isDarkMode}
              onClose={() => setShowServiceModal(false)}
              onSubmit={handleServiceSubmit}
              selectedService={selectedService}
            />
          </div>
        )}
      </div>
    );
  };

  const BookingsPage = () => {
    const filteredBookings = bookings.filter(b =>
      b.passengerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.route.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const toggleBookingSelection = (id: string) => {
      setSelectedBookings(prev =>
        prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
      );
    };

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className={`text-3xl font-bold ${t.text}`}>Booking Management</h1>
          <button 
            onClick={() => setShowNotificationModal(true)}
            className={`bg-gradient-to-r from-blue-600 via-blue-500 to-blue-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 via-blue-600 to-blue-700 transition-all duration-300 flex items-center gap-2 shadow-lg`}>
            <Send className="w-5 h-5" />
            Send Notification
          </button>
        </div>

        <div className={`${t.card} rounded-xl p-4 border ${t.cardBorder}`}>
          <div className="flex gap-4 mb-4">
            <div className="flex-1 relative">
              <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${t.textSecondary} w-5 h-5`} />
              <input
                type="text"
                placeholder="Search by passenger, booking ID, or route..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full pl-10 pr-4 py-2 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} border ${isDarkMode ? 'border-gray-600' : 'border-gray-300'} rounded-lg ${t.text} ${isDarkMode ? 'placeholder-gray-400' : 'placeholder-gray-500'} focus:outline-none focus:border-sky-500`}
              />
            </div>
          </div>
          {selectedBookings.length > 0 && (
            <div className="bg-sky-600/20 border border-sky-500/50 rounded-lg p-3 flex items-center justify-between">
              <span className={`${t.text}`}>{selectedBookings.length} booking(s) selected</span>
              <div className="flex gap-2">
                <button className={`px-4 py-2 bg-sky-600 ${t.text} rounded-lg hover:bg-sky-700 transition-colors`}>
                  Cancel Selected
                </button>
                <button className={`px-4 py-2 bg-blue-600 ${t.text} rounded-lg hover:bg-blue-700 transition-colors`}>
                  Notify Selected
                </button>
              </div>
            </div>
          )}
        </div>

        <div className={`${t.card} rounded-xl border ${t.cardBorder} overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-800/50">
                <tr>
                  <th className="px-6 py-4 text-left">
                    <input type="checkbox" className={`w-4 h-4 rounded ${isDarkMode ? 'border-gray-600' : 'border-gray-300'} ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'}`} />
                  </th>
                  <th className={`px-6 py-4 text-left text-sm font-semibold ${t.textSecondary}`}>Route</th>
                  <th className={`px-6 py-4 text-left text-sm font-semibold ${t.textSecondary}`}>Date</th>
                  <th className={`px-6 py-4 text-left text-sm font-semibold ${t.textSecondary}`}>Seats</th>
                  <th className={`px-6 py-4 text-left text-sm font-semibold ${t.textSecondary}`}>Amount</th>
                  <th className={`px-6 py-4 text-left text-sm font-semibold ${t.textSecondary}`}>Status</th>
                  <th className={`px-6 py-4 text-left text-sm font-semibold ${t.textSecondary}`}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {filteredBookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-gray-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <input 
                        type="checkbox" 
                        checked={selectedBookings.includes(booking.id)}
                        onChange={() => toggleBookingSelection(booking.id)}
                        className={`w-4 h-4 rounded ${isDarkMode ? 'border-gray-600' : 'border-gray-300'} ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'}`} 
                      />
                    </td>
                    <td className={`px-6 py-4 ${t.text} font-medium`}>{booking.id}</td>
                    <td className={`px-6 py-4 ${t.text}`}>{booking.passengerName}</td>
                    <td className={`px-6 py-4 ${t.textSecondary}`}>{booking.route}</td>
                    <td className={`px-6 py-4 ${t.textSecondary}`}>{booking.date}</td>
                    <td className={`px-6 py-4 ${t.textSecondary}`}>{booking.seats}</td>
                    <td className={`px-6 py-4 ${t.text} font-semibold`}>₹{booking.amount}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        booking.status === 'confirmed' ? 'bg-green-500/20 text-green-400' :
                        booking.status === 'completed' ? 'bg-blue-500/20 text-blue-400' :
                        booking.status === 'cancelled' ? 'bg-red-500/20 text-red-400' :
                        'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button className={`p-2 hover:${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded-lg transition-colors`}>
                          <Eye className={`w-4 h-4 ${t.textSecondary}`} />
                        </button>
                        <button className={`p-2 hover:${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded-lg transition-colors`}>
                          <Send className="w-4 h-4 text-blue-400" />
                        </button>
                        <button className={`p-2 hover:${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded-lg transition-colors`}>
                          <MoreVertical className={`w-4 h-4 ${t.textSecondary}`} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {showNotificationModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className={`bg-gray-900 rounded-xl max-w-lg w-full border ${t.cardBorder}`}>
              <div className={`p-6 border-b ${t.cardBorder} flex items-center justify-between`}>
                <h2 className={`text-2xl font-bold ${t.text}`}>Send Notification</h2>
                <button onClick={() => setShowNotificationModal(false)} className={`${t.textSecondary} hover:${t.text}`}>
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className={`block text-sm font-medium ${t.textSecondary} mb-2`}>Type</label>
                  <select className={`w-full px-4 py-2 ${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'} border ${t.cardBorder} rounded-lg ${t.text} focus:outline-none focus:border-sky-500`}>
                    <option>Delay Notification</option>
                    <option>Cancellation</option>
                    <option>General Update</option>
                  </select>
                </div>
                <div>
                  <label className={`block text-sm font-medium ${t.textSecondary} mb-2`}>Message</label>
                  <textarea 
                    rows={4}
                    placeholder="Enter your notification message..."
                    className={`w-full px-4 py-2 ${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'} border ${t.cardBorder} rounded-lg ${t.text} focus:outline-none focus:border-sky-500`}
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button onClick={() => setShowNotificationModal(false)} className={`flex-1 px-6 py-3 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} ${t.text} rounded-lg ${t.hover} transition-colors`}>
                    Cancel
                  </button>
                  <button className={`flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 via-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-700 via-blue-600 to-blue-700 transition-all`}>
                    <Send className="w-5 h-5 inline mr-2" />
                    Send
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const FinancesPage = () => {
    return (
      <div className="space-y-6">
        <h1 className={`text-3xl font-bold ${t.text}`}>Financial Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard icon={DollarSign} title="Total Earnings" value="₹58,000" change={15} color="from-emerald-600 to-emerald-700" />
          <StatCard icon={Clock} title="Pending Settlement" value="₹12,500" change={null} color="from-yellow-600 to-yellow-700" />
          <StatCard icon={TrendingDown} title="Refunds Issued" value="₹3,200" change={-5} color="from-red-600 to-red-700" />
          <StatCard icon={Wallet} title="Platform Fees" value="₹5,800" change={null} color="from-blue-600 to-blue-700" />
        </div>

        <div className={`${t.card} rounded-xl p-6 border ${t.cardBorder}`}>
          <div className="flex items-center justify-between mb-6">
            <h2 className={`text-xl font-bold ${t.text}`}>Transaction History</h2>
            <button className={`flex items-center gap-2 px-4 py-2 bg-sky-600 ${t.text} rounded-lg hover:bg-sky-700 transition-colors`}>
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>

          <div className="space-y-3">
            {mockTransactions.map((txn) => (
              <div key={txn.id} className={`flex items-center justify-between p-4 ${isDarkMode ? 'bg-gray-800/50 hover:bg-gray-700/50' : 'bg-gray-50 hover:bg-gray-100'} rounded-lg transition-colors`}>
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-lg ${txn.type === 'payment' ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                    <DollarSign className={`w-5 h-5 ${txn.type === 'payment' ? 'text-green-400' : 'text-red-400'}`} />
                  </div>
                  <div>
                    <div className={`${t.text} font-medium`}>{txn.type === 'payment' ? 'Payment Received' : 'Refund Issued'}</div>
                    <div className={`text-sm ${t.textSecondary}`}>Booking ID: {txn.bookingId}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-lg font-bold ${txn.type === 'payment' ? 'text-green-400' : 'text-red-400'}`}>
                    {txn.type === 'payment' ? '+' : '-'}₹{txn.amount}
                  </div>
                  <div className={`text-sm ${t.textSecondary}`}>{txn.date}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className={`${t.card} rounded-xl p-6 border ${t.cardBorder}`}>
            <h3 className={`text-xl font-bold ${t.text} mb-4`}>Monthly Settlement</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className={`${t.textSecondary}`}>October 2025 Settlement</span>
                  <span className={`${t.text} font-medium`}>75% Complete</span>
                </div>
                <div className={`w-full ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded-full h-3`}>
                  <div className="bg-gradient-to-r from-blue-600 via-blue-500 to-blue-600 h-3 rounded-full" style={{ width: '75%' }} />
                </div>
              </div>
              <div className={`${isDarkMode ? 'bg-gray-800/50 hover:bg-white-1000/50' : 'bg-gray-50 hover:bg-gray-100'} rounded-lg p-4 space-y-2`}>
                <div className="flex justify-between">
                  <span className={`${t.textSecondary}`}>Gross Revenue</span>
                  <span className={`${t.text} font-semibold`}>₹58,000</span>
                </div>
                <div className="flex justify-between">
                  <span className={`${t.textSecondary}`}>Platform Fee (10%)</span>
                  <span className="text-red-400">-₹5,800</span>
                </div>
                <div className="flex justify-between">
                  <span className={`${t.textSecondary}`}>Refunds</span>
                  <span className="text-red-400">-₹3,200</span>
                </div>
                <div className={`border-t ${t.cardBorder} pt-2 mt-2 flex justify-between`}>
                  <span className={`${t.text} font-semibold`}>Net Settlement</span>
                  <span className="text-green-400 font-bold text-lg">₹49,000</span>
                </div>
              </div>
              <div className={`text-sm ${t.textSecondary}`}>
                Expected settlement date: <span className={`${t.text}`}>November 5, 2025</span>
              </div>
            </div>
          </div>

          <div className={`${t.card} rounded-xl p-6 border ${t.cardBorder}`}>
            <h3 className={`text-xl font-bold ${t.text} mb-4`}>Revenue Breakdown</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie 
                  data={[
                    { name: 'Bus Services', value: 45 },
                    { name: 'Train Services', value: 30 },
                    { name: 'Flight Services', value: 25 }
                  ]} 
                  cx="50%" 
                  cy="50%" 
                  innerRadius={60} 
                  outerRadius={90} 
                  paddingAngle={5} 
                  dataKey="value"
                  label
                >
                  {COLORS.map((color, index) => (
                    <Cell key={`cell-${index}`} fill={color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    );
  };

  const AnalyticsPage = () => {
    const [activeTab, setActiveTab] = useState('overview');

    return (
      <div className="space-y-6">
        <h1 className={`text-3xl font-bold ${t.text}`}>Analytics & Insights</h1>

        <div className={`flex gap-2 border-b ${t.cardBorder}`}>
          {['overview', 'performance', 'forecasting', 'predictions'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 font-medium capitalize transition-colors ${
                activeTab === tab
                  ? 'text-sky-400 border-b-2 border-sky-400'
                  : '${t.textSecondary} hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className={`${t.card} rounded-xl p-6 border ${t.cardBorder}`}>
                <h3 className={`text-xl font-bold ${t.text} mb-4`}>Booking Trends</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="month" stroke="#9CA3AF" />
                    <YAxis stroke="#9CA3AF" />
                    <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }} />
                    <Line type="monotone" dataKey="revenue" stroke="#8B5CF6" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className={`${t.card} rounded-xl p-6 border ${t.cardBorder}`}>
                <h3 className={`text-xl font-bold ${t.text} mb-4`}>Occupancy Heatmap</h3>
                <div className="grid grid-cols-7 gap-2">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                    <div key={day} className={`text-center text-sm ${t.textSecondary} mb-2`}>{day}</div>
                  ))}
                  {Array.from({ length: 28 }).map((_, i) => {
                    const intensity = Math.random();
                    return (
                      <div
                        key={i}
                        className="aspect-square rounded-lg transition-all hover:scale-110 cursor-pointer"
                        style={{
                          backgroundColor: `rgba(139, 92, 246, ${intensity})`,
                        }}
                        title={`${Math.floor(intensity * 100)}% occupancy`}
                      />
                    );
                  })}
                </div>
                <div className="flex items-center justify-between mt-4 text-sm">
                  <span className={`${t.textSecondary}`}>Less</span>
                  <div className="flex gap-1">
                    {[0.2, 0.4, 0.6, 0.8, 1].map((opacity) => (
                      <div
                        key={opacity}
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: `rgba(139, 92, 246, ${opacity})` }}
                      />
                    ))}
                  </div>
                  <span className={`${t.textSecondary}`}>More</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'performance' && (
          <div className="space-y-6">
            <div className={`${t.card} rounded-xl p-6 border ${t.cardBorder}`}>
              <h3 className={`text-xl font-bold ${t.text} mb-4`}>Route Comparison</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className={`border-b ${t.cardBorder}`}>
                    <tr>
                      <th className={`px-4 py-3 text-left text-sm font-semibold ${t.textSecondary}`}>Route</th>
                      <th className={`px-4 py-3 text-left text-sm font-semibold ${t.textSecondary}`}>Bookings</th>
                      <th className={`px-4 py-3 text-left text-sm font-semibold ${t.textSecondary}`}>Revenue</th>
                      <th className={`px-4 py-3 text-left text-sm font-semibold ${t.textSecondary}`}>Occupancy</th>
                      <th className={`px-4 py-3 text-left text-sm font-semibold ${t.textSecondary}`}>Performance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700">
                    {[
                      { route: 'Mumbai → Delhi', bookings: 320, revenue: 400000, occupancy: 85 },
                      { route: 'Delhi → Bangalore', bookings: 280, revenue: 896000, occupancy: 92 },
                      { route: 'Mumbai → Goa', bookings: 245, revenue: 220500, occupancy: 78 },
                      { route: 'Bangalore → Chennai', bookings: 190, revenue: 142500, occupancy: 65 },
                    ].map((row) => (
                      <tr key={row.route} className="hover:bg-gray-800/50">
                        <td className={`px-4 py-4 ${t.text} font-medium`}>{row.route}</td>
                        <td className={`px-4 py-4 ${t.textSecondary}`}>{row.bookings}</td>
                        <td className={`px-4 py-4 ${t.textSecondary}`}>₹{row.revenue.toLocaleString()}</td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <div className={`flex-1 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded-full h-2`}>
                              <div 
                                className="bg-gradient-to-r from-blue-600 via-blue-500 to-blue-600 h-2 rounded-full"
                                style={{ width: `${row.occupancy}%` }}
                              />
                            </div>
                            <span className={`${t.text} text-sm`}>{row.occupancy}%</span>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            row.occupancy >= 80 ? 'bg-green-500/20 text-green-400' :
                            row.occupancy >= 65 ? 'bg-yellow-500/20 text-yellow-400' :
                            'bg-red-500/20 text-red-400'
                          }`}>
                            {row.occupancy >= 80 ? 'Excellent' : row.occupancy >= 65 ? 'Good' : 'Needs Attention'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'forecasting' && (
          <div className="space-y-6">
            <div className={`${t.card} rounded-xl p-6 border ${t.cardBorder}`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className={`text-xl font-bold ${t.text}`}>Demand Forecast (Next 30 Days)</h3>
                <span className={`text-sm ${t.textSecondary}`}>ARIMA Model</span>
              </div>
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={[
                  { day: 'Day 1', actual: 45, forecast: null },
                  { day: 'Day 5', actual: 52, forecast: null },
                  { day: 'Day 10', actual: 48, forecast: null },
                  { day: 'Day 15', actual: null, forecast: 51 },
                  { day: 'Day 20', actual: null, forecast: 55 },
                  { day: 'Day 25', actual: null, forecast: 58 },
                  { day: 'Day 30', actual: null, forecast: 62 },
                ]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="day" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }} />
                  <Legend />
                  <Line type="monotone" dataKey="actual" stroke="#8B5CF6" strokeWidth={3} name="Actual" />
                  <Line type="monotone" dataKey="forecast" stroke="#EC4899" strokeWidth={3} strokeDasharray="5 5" name="Forecast" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-sky-600/20 to-sky-700/20 rounded-xl p-6 border border-sky-500/50">
                <AlertCircle className="w-8 h-8 text-sky-400 mb-3" />
                <h4 className={`text-lg font-bold ${t.text} mb-2`}>Peak Season Alert</h4>
                <p className={`${t.textSecondary} text-sm`}>Expected 25% increase in bookings during Nov 1-15</p>
              </div>
              <div className="bg-gradient-to-br from-green-600/20 to-green-700/20 rounded-xl p-6 border border-green-500/50">
                <TrendingUp className="w-8 h-8 text-green-400 mb-3" />
                <h4 className={`text-lg font-bold ${t.text} mb-2`}>Growth Opportunity</h4>
                <p className={`${t.textSecondary} text-sm`}>Mumbai-Goa route showing 15% weekly growth</p>
              </div>
              <div className="bg-gradient-to-br from-yellow-600/20 to-yellow-700/20 rounded-xl p-6 border border-yellow-500/50">
                <Award className="w-8 h-8 text-yellow-400 mb-3" />
                <h4 className={`text-lg font-bold ${t.text} mb-2`}>Best Performer</h4>
                <p className={`${t.textSecondary} text-sm`}>Delhi-Bangalore consistently hits 90%+ occupancy</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'predictions' && (
          <div className="space-y-6">
            <div className={`${t.card} rounded-xl p-6 border ${t.cardBorder}`}>
              <h3 className={`text-xl font-bold ${t.text} mb-4`}>No-Show Predictions</h3>
              <div className="space-y-4">
                {[
                  { route: 'Mumbai → Delhi', probability: 8, confidence: 92 },
                  { route: 'Delhi → Bangalore', probability: 5, confidence: 88 },
                  { route: 'Mumbai → Goa', probability: 12, confidence: 85 },
                  { route: 'Bangalore → Chennai', probability: 15, confidence: 90 },
                ].map((prediction) => (
                  <div key={prediction.route} className="bg-gray-800/50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className={`${t.text} font-medium`}>{prediction.route}</span>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        prediction.probability < 10 ? 'bg-green-500/20 text-green-400' :
                        prediction.probability < 15 ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {prediction.probability}% No-Show Risk
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex-1">
                        <div className={`text-sm ${t.textSecondary} mb-1`}>Confidence Level</div>
                        <div className="flex items-center gap-2">
                          <div className={`flex-1 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded-full h-2`}>
                            <div 
                              className="bg-blue-500 h-2 rounded-full"
                              style={{ width: `${prediction.confidence}%` }}
                            />
                          </div>
                          <span className={`text-sm ${t.text}`}>{prediction.confidence}%</span>
                        </div>
                      </div>
                      <button className={`px-4 py-2 bg-sky-600 ${t.text} rounded-lg hover:bg-sky-700 transition-colors text-sm`}>
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className={`${t.card} rounded-xl p-6 border ${t.cardBorder}`}>
              <h3 className={`text-xl font-bold ${t.text} mb-4`}>Overbooking Recommendations</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gradient-to-br from-green-600/20 to-green-700/20 rounded-lg p-5 border border-green-500/50">
                  <CheckCircle className="w-8 h-8 text-green-400 mb-3" />
                  <h4 className={`text-lg font-bold ${t.text} mb-2`}>Safe to Overbook</h4>
                  <p className={`${t.textSecondary} text-sm mb-3`}>Delhi → Bangalore (Flight)</p>
                  <p className={`text-sm ${t.textSecondary}`}>Recommended: 3-5 additional seats</p>
                  <p className="text-xs text-gray-500 mt-2">Based on 5% historical no-show rate</p>
                </div>
                <div className="bg-gradient-to-br from-red-600/20 to-red-700/20 rounded-lg p-5 border border-red-500/50">
                  <XCircle className="w-8 h-8 text-red-400 mb-3" />
                  <h4 className={`text-lg font-bold ${t.text} mb-2`}>Not Recommended</h4>
                  <p className={`${t.textSecondary} text-sm mb-3`}>Bangalore → Chennai (Train)</p>
                  <p className={`text-sm ${t.textSecondary}`}>High show-up rate detected</p>
                  <p className="text-xs text-gray-500 mt-2">Risk of customer dissatisfaction</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const ReviewsPage = () => {
    const [reviews, setReviews] = useState(mockReviews);
    const [responseModal, setResponseModal] = useState<string | null>(null);
  
    const avgRating = (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1);
  
    return (
      <div className="space-y-6">
        <h1 className={`text-3xl font-bold ${t.text}`}>Customer Reviews & Feedback</h1>
  
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className={`${t.card} rounded-xl p-6 border ${t.cardBorder}`}>
            <div className="text-center">
              <div className={`text-5xl font-bold ${t.text} mb-2`}>{avgRating}</div>
              <div className="flex justify-center mb-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className={`w-6 h-6 ${star <= Math.round(parseFloat(avgRating)) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'}`} />
                ))}
              </div>
              <div className={`${t.textSecondary}`}>Based on {reviews.length} reviews</div>
            </div>
          </div>
  
          <div className={`lg:col-span-2 ${t.card} rounded-xl p-6 border ${t.cardBorder}`}>
            <h3 className={`text-lg font-bold ${t.text} mb-4`}>Rating Distribution</h3>
            <div className="space-y-3">
              {[5, 4, 3, 2, 1].map((rating) => {
                const count = reviews.filter(r => r.rating === rating).length;
                const percentage = (count / reviews.length) * 100;
                return (
                  <div key={rating} className="flex items-center gap-3">
                    <div className="flex items-center gap-1 w-20">
                      <span className={`${t.text}`}>{rating}</span>
                      <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                    </div>
                    <div className={`flex-1 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded-full h-3`}>
                      <div 
                        className="bg-gradient-to-r from-yellow-500 to-yellow-600 h-3 rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className={`${t.textSecondary} text-sm w-12`}>{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
  
        <div className={`${t.card} rounded-xl p-4 border ${t.cardBorder}`}>
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${t.textSecondary} w-5 h-5`} />
              <input
                type="text"
                placeholder="Search reviews..."
                className={`w-full pl-10 pr-4 py-2 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} border ${isDarkMode ? 'border-gray-600' : 'border-gray-300'} rounded-lg ${t.text} ${isDarkMode ? 'placeholder-gray-400' : 'placeholder-gray-500'} focus:outline-none focus:border-sky-500`}
              />
            </div>
            <select className={`px-4 py-2 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} border ${isDarkMode ? 'border-gray-600' : 'border-gray-300'} rounded-lg ${t.text} focus:outline-none focus:border-sky-500`}>
              <option>All Ratings</option>
              <option>5 Stars</option>
              <option>4 Stars</option>
              <option>3 Stars</option>
              <option>2 Stars</option>
              <option>1 Star</option>
            </select>
          </div>
        </div>
  
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review.id} className={`${t.card} rounded-xl p-6 border ${t.cardBorder} hover:border-sky-500 transition-all`}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full bg-gradient-to-br from-blue-600 via-blue-500 to-blue-600 flex items-center justify-center ${t.text} font-bold text-lg`}>
                    {review.passenger.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <div className={`${t.text} font-semibold`}>{review.passenger}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star key={star} className={`w-4 h-4 ${star <= review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'}`} />
                        ))}
                      </div>
                      <span className={`${t.textSecondary} text-sm`}>{review.date}</span>
                    </div>
                  </div>
                </div>
                <button className={`${t.textSecondary} hover:${t.text}`}>
                  <MoreVertical className="w-5 h-5" />
                </button>
              </div>
  
              <div className="mb-4">
                <div className={`text-sm ${t.textSecondary} mb-2`}>{review.service}</div>
                <p className={`${t.text}`}>{review.comment}</p>
              </div>
  
              {review.responded ? (
                <div className="bg-sky-600/10 border border-sky-500/30 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <MessageSquare className="w-4 h-4 text-sky-400" />
                    <span className="text-sm font-medium text-sky-400">Your Response</span>
                  </div>
                  <p className={`${t.textSecondary} text-sm`}>Thank you for your feedback! We&apos;re glad you had a good experience with our service.</p>
                </div>
              ) : (
                <button 
                  onClick={() => setResponseModal(review.id)}
                  className={`px-4 py-2 bg-sky-600 ${t.text} rounded-lg hover:bg-sky-700 transition-colors text-sm flex items-center gap-2`}>
                  <MessageSquare className="w-4 h-4" />
                  Respond to Review
                </button>
              )}
            </div>
          ))}
        </div>
  
        {responseModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className={`bg-gray-900 rounded-xl max-w-lg w-full border ${t.cardBorder}`}>
              <div className={`p-6 border-b ${t.cardBorder} flex items-center justify-between`}>
                <h2 className={`text-2xl font-bold ${t.text}`}>Respond to Review</h2>
                <button onClick={() => setResponseModal(null)} className={`${t.textSecondary} hover:${t.text}`}>
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className={`block text-sm font-medium ${t.textSecondary} mb-2`}>Your Response</label>
                  <textarea 
                    rows={5}
                    placeholder="Write your response..."
                    className={`w-full px-4 py-2 ${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'} border ${t.cardBorder} rounded-lg ${t.text} focus:outline-none focus:border-sky-500`}
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button onClick={() => setResponseModal(null)} className={`flex-1 px-6 py-3 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} ${t.text} rounded-lg ${t.hover} transition-colors`}>
                    Cancel
                  </button>
                  <button 
                    onClick={() => {
                      setReviews(reviews.map(r => r.id === responseModal ? { ...r, responded: true } : r));
                      setResponseModal(null);
                    }}
                    className={`flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 via-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-700 via-blue-600 to-blue-700 transition-all`}>
                    Send Response
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const ProfilePage = () => {
    const [activeTab, setActiveTab] = useState('company');

    return (
      <div className="space-y-6">
        <h1 className={`text-3xl font-bold ${t.text}`}>Profile Management</h1>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className={`lg:col-span-1 ${t.card} rounded-xl p-6 border ${t.cardBorder}`}>
            <div className="text-center mb-6">
              <div className={`w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-blue-600 via-blue-500 to-blue-600 flex items-center justify-center ${t.text} text-3xl font-bold mb-4`}>
                {username.substring(0, 2).toUpperCase()}
              </div>
              <h3 className={`text-xl font-bold ${t.text} mb-1`}>{username}</h3>
              <p className={`${t.textSecondary} text-sm`}>Premium Provider</p>
            </div>

            <div className="space-y-2">
              {[
                { id: 'company', label: 'Company Details', icon: Package },
                { id: 'security', label: 'Security', icon: Settings },
                { id: 'notifications', label: 'Notifications', icon: Bell },
                { id: 'subscription', label: 'Subscription', icon: Award },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    activeTab === tab.id
                      ? 'bg-sky-600 text-white'
                      : `${t.textSecondary} ${isDarkMode ? 'hover:bg-gray-800 hover:text-white' : 'hover:bg-gray-100 hover:text-gray-900'}`
                  }`}
                >
                  <tab.icon className="w-5 h-5" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className={`lg:col-span-3 ${t.card} rounded-xl p-6 border ${t.cardBorder}`}>
            {activeTab === 'company' && (
              <div className="space-y-6">
                <h2 className={`text-2xl font-bold ${t.text} mb-6`}>Company Details</h2>
                
                <div className="flex items-center gap-6 mb-6">
                  <div className={`w-24 h-24 rounded-lg bg-gradient-to-br from-blue-600 via-blue-500 to-blue-600 flex items-center justify-center ${t.text} text-3xl font-bold`}>
                    {username.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <button className={`px-4 py-2 bg-sky-600 ${t.text} rounded-lg hover:bg-sky-700 transition-colors mb-2 flex items-center gap-2`}>
                      <Upload className="w-4 h-4" />
                      Upload Logo
                    </button>
                    <p className={`text-sm ${t.textSecondary}`}>JPG, PNG or SVG. Max size 2MB.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-sm font-medium ${t.textSecondary} mb-2`}>Company Name</label>
                    <input 
                      type="text" 
                      value={profileData.company_name} 
                      onChange={(e) => setProfileData({...profileData, company_name: e.target.value})}
                      className={`w-full px-4 py-2 ${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'} border ${t.cardBorder} rounded-lg ${t.text} focus:outline-none focus:border-sky-500`} 
                    />
                  </div>
                  <div>
                    <label className={`block text-sm font-medium ${t.textSecondary} mb-2`}>License Number</label>
                    <input 
                      type="text" 
                      value={profileData.license_info} 
                      onChange={(e) => setProfileData({...profileData, license_info: e.target.value})}
                      className={`w-full px-4 py-2 ${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'} border ${t.cardBorder} rounded-lg ${t.text} focus:outline-none focus:border-sky-500`} 
                    />
                  </div>
                  <div>
                    <label className={`block text-sm font-medium ${t.textSecondary} mb-2`}>Contact Email</label>
                    <input 
                      type="email" 
                      value={profileData.email} 
                      onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                      className={`w-full px-4 py-2 ${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'} border ${t.cardBorder} rounded-lg ${t.text} focus:outline-none focus:border-sky-500`} 
                    />
                  </div>
                  <div>
                    <label className={`block text-sm font-medium ${t.textSecondary} mb-2`}>Phone Number</label>
                    <input 
                      type="tel" 
                      value={profileData.contact_number} 
                      onChange={(e) => setProfileData({...profileData, contact_number: e.target.value})}
                      className={`w-full px-4 py-2 ${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'} border ${t.cardBorder} rounded-lg ${t.text} focus:outline-none focus:border-sky-500`} 
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className={`block text-sm font-medium ${t.textSecondary} mb-2`}>Account Status</label>
                    <div className={`px-4 py-2 ${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'} border ${t.cardBorder} rounded-lg ${t.text}`}>
                      <span className={`inline-flex items-center gap-2 ${profileData.verified ? 'text-green-400' : 'text-yellow-400'}`}>
                        {profileData.verified ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                        {profileData.status} {profileData.verified ? '(Verified)' : '(Pending Verification)'}
                      </span>
                    </div>
                  </div>
                </div>

                <button className={`px-6 py-3 bg-gradient-to-r from-blue-600 via-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-700 via-blue-600 to-blue-700 transition-all flex items-center gap-2`}>
                  <Save className="w-5 h-5" />
                  Save Changes
                </button>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-6">
                <h2 className={`text-2xl font-bold ${t.text} mb-6`}>Security Settings</h2>

                {passwordAlert && (
                  <div className={`p-4 rounded-xl flex items-start gap-3 animate-in slide-in-from-top duration-300 ${
                    passwordAlert.type === 'error' 
                      ? 'bg-rose-500/10 border-2 border-rose-500/30' 
                      : 'bg-emerald-500/10 border-2 border-emerald-500/30'
                  }`}>
                    {passwordAlert.type === 'error' ? (
                      <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1">
                      <p className={passwordAlert.type === 'error' ? 'text-rose-300' : 'text-emerald-300'}>
                        {passwordAlert.message}
                      </p>
                    </div>
                    <button 
                      onClick={() => setPasswordAlert(null)}
                      className={passwordAlert.type === 'error' ? 'text-rose-400 hover:text-rose-300' : 'text-emerald-400 hover:text-emerald-300'}
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <label className={`block text-sm font-medium ${t.textSecondary} mb-2`}>Current Password</label>
                    <input 
                      type="password" 
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                      className={`w-full px-4 py-2 ${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'} border ${t.cardBorder} rounded-lg ${t.text} focus:outline-none focus:border-sky-500`} 
                    />
                  </div>
                  <div>
                    <label className={`block text-sm font-medium ${t.textSecondary} mb-2`}>New Password</label>
                    <input 
                      type="password" 
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                      className={`w-full px-4 py-2 ${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'} border ${t.cardBorder} rounded-lg ${t.text} focus:outline-none focus:border-sky-500`} 
                    />
                  </div>
                  <div>
                    <label className={`block text-sm font-medium ${t.textSecondary} mb-2`}>Confirm New Password</label>
                    <input 
                      type="password" 
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                      className={`w-full px-4 py-2 ${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'} border ${t.cardBorder} rounded-lg ${t.text} focus:outline-none focus:border-sky-500`} 
                    />
                  </div>
                </div>

                <button 
                  onClick={handlePasswordChange}
                  className={`px-6 py-3 bg-sky-600 ${t.text} rounded-lg hover:bg-sky-700 transition-colors`}>
                  Update Password
                </button>

                <div className={`border-t ${t.cardBorder} pt-6 mt-6`}>
                  <h3 className={`text-lg font-bold ${t.text} mb-4`}>Two-Factor Authentication</h3>
                  <div className={`flex items-center justify-between p-4 ${isDarkMode ? 'bg-gray-800/50' : 'bg-gray-100'} rounded-lg`}>
                    <div>
                      <div className={`${t.text} font-medium`}>Enable 2FA</div>
                      <div className={`text-sm ${t.textSecondary}`}>Add an extra layer of security to your account</div>
                    </div>
                    <button className={`px-4 py-2 bg-green-600 ${t.text} rounded-lg hover:bg-green-700 transition-colors`}>
                      Enable
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <h2 className={`text-2xl font-bold ${t.text} mb-6`}>Notification Preferences</h2>

                <div className="space-y-4">
                  {[
                    { title: 'Booking Notifications', description: 'Get notified about new bookings', enabled: true },
                    { title: 'Payment Updates', description: 'Receive updates about payments and settlements', enabled: true },
                    { title: 'Review Alerts', description: 'Get notified when customers leave reviews', enabled: true },
                    { title: 'System Updates', description: 'Important platform updates and announcements', enabled: false },
                    { title: 'Marketing Emails', description: 'Tips, news, and promotional content', enabled: false },
                  ].map((pref) => (
                    <div key={pref.title} className="flex items-center justify-between p-4 ${isDarkMode ? 'bg-gray-800/50' : 'bg-gray-50' rounded-lg">
                      <div>
                        <div className={`${t.text} font-medium`}>{pref.title}</div>
                        <div className={`text-sm ${t.textSecondary}`}>{pref.description}</div>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" defaultChecked={pref.enabled} className="sr-only peer" />
                        <div className={`w-11 h-6 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-500'} peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-sky-600`}></div>
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'subscription' && (
              <div className="space-y-6">
                <h2 className={`text-2xl font-bold ${t.text} mb-6`}>Subscription & Billing</h2>

                <div className="bg-gradient-to-br from-sky-600/20 to-pink-600/20 border border-sky-500/50 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className={`text-2xl font-bold ${t.text}`}>Premium Plan</h3>
                      <p className={`${t.textSecondary}`}>Unlimited services and advanced analytics</p>
                    </div>
                    <div className="text-right">
                      <div className={`text-3xl font-bold ${t.text}`}>₹4,999</div>
                      <div className={`${t.textSecondary}`}>per month</div>
                    </div>
                  </div>
                  <div className="space-y-2 mb-4">
                    {['Unlimited service listings', 'Advanced analytics & forecasting', 'Priority customer support', 'Custom branding options'].map((feature) => (
                      <div key={feature} className={`flex items-center gap-2 ${t.textSecondary}`}>
                        <CheckCircle className="w-5 h-5 text-green-400" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                  <div className={`text-sm ${t.textSecondary}`}>Next billing date: November 12, 2025</div>
                </div>

                <button className={`px-6 py-3 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} ${t.text} rounded-lg ${t.hover} transition-colors`}>
                  Manage Subscription
                </button>

                <div className={`border-t ${t.cardBorder} pt-6 mt-6`}>
                  <h3 className={`text-lg font-bold ${t.text} mb-4 text-red-400`}>Danger Zone</h3>
                  <div className="bg-red-600/10 border border-red-500/50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className={`${t.text} font-medium`}>Deactivate Account</div>
                        <div className={`text-sm ${t.textSecondary}`}>Temporarily disable your provider account</div>
                      </div>
                      <button className={`px-4 py-2 bg-red-600 ${t.text} rounded-lg hover:bg-red-700 transition-colors`}>
                        Deactivate
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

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
                bookings={bookings}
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