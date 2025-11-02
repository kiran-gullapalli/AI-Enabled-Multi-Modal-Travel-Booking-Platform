"use client";

import React, { ChangeEvent, MouseEvent, ReactNode, useState, useEffect } from "react";

import {
  Home,
  Users,
  Briefcase,
  Calendar,
  DollarSign,
  BarChart3,
  Activity,
  MessageSquare,
  Database,
  Shield,
  Settings,
  Search,
  Bell,
  ChevronDown,
  Plane,
  Train,
  Bus,
  Star,
  RefreshCw,
  Download,
  Upload,
  Plus,
  X,
  Eye,
  Edit,
  Trash2,
  Filter,
  Check,
  AlertCircle,
  Clock,
  Menu,
  FileText,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Archive,
  Play as PlayIcon,
  Lock,
  User,
  Mail,
} from "lucide-react";

/* ===========================
    Types
    =========================== */

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "success" | "warning";
type BadgeVariant = "default" | "success" | "warning" | "danger" | "info";

interface User {
  id: string; // User ID (UUID)
  name: string;
  email: string;
  type: "Customer" | "Provider";
  status: "Active" | "Suspended" | "Blocked";
  bookings: number;
  joined: string;
  avatar: string;
}

interface Provider {
  id: string; // User ID (UUID)
  user_id?: string;
  name: string;
  business: string;
  license: string;
  status: "Pending" | "Approved" | "Rejected" | string;
  rating: number;
  bookings: number;
  documents: number; 
}

interface Booking {
  id: string;
  customer: string;
  provider: string;
  route: string;
  date: string;
  time: string;
  status: "Confirmed" | "Completed" | "Cancelled";
  amount: number;
  type: "flight" | "train" | "bus";
}

interface Transaction {
  id: string;
  type: "Booking" | "Refund" | string;
  customer: string;
  amount: number;
  status: string;
  method: string;
  date: string;
}

interface LogEntry {
  timestamp: string;
  user: string;
  email: string;
  action: string;
  ip: string;
  location: string;
  device: string;
  status: string;
  risk: "low" | "medium" | "high";
}

// Updated interface to support registration fields
interface CreateUserFormData {
  first_name: string;
  last_name: string;
  username: string;
  email: string;
  password: string;
  user_type: string; // Added for the modal form state
  otp: string; // Used internally by the modal
}

/* ===========================
    Simple UI primitives
    =========================== */

const Card: React.FC<{ className?: string; onClick?: (e: MouseEvent) => void; children?: ReactNode }> = ({
  children,
  className = "",
  onClick,
}) => (
  <div
    onClick={onClick}
    className={`bg-[#252936] rounded-xl p-6 backdrop-blur-sm border border-white/5 hover:border-white/10 transition-all ${className}`}
  >
    {children}
  </div>
);

const Button: React.FC<{
  children?: ReactNode;
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
  className?: string;
  onClick?: (e: MouseEvent) => void;
  icon?: ReactNode;
}> = ({ children, variant = "primary", size = "md", className = "", onClick, icon }) => {
  const variants: Record<ButtonVariant, string> = {
    primary:
      "bg-gradient-to-r from-[#ff6b35] to-[#ff8555] hover:from-[#ff7a45] hover:to-[#ff9565] text-white shadow-lg shadow-orange-500/20",
    secondary: "bg-[#2a2f3f] hover:bg-[#353b4f] text-white border border-white/10",
    ghost: "hover:bg-white/5 text-white",
    danger: "bg-red-500 hover:bg-red-600 text-white",
    success: "bg-emerald-500 hover:bg-emerald-600 text-white",
    warning: "bg-amber-500 hover:bg-amber-600 text-white",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2",
    lg: "px-6 py-3 text-lg",
  };

  return (
    <button onClick={onClick} className={`${variants[variant]} ${sizes[size]} rounded-lg font-medium transition-all flex items-center gap-2 ${className}`}>
      {icon}
      {children}
    </button>
  );
};

const Badge: React.FC<{ children?: ReactNode; variant?: BadgeVariant; className?: string }> = ({ children, variant = "default", className = "" }) => {
  const variants: Record<BadgeVariant, string> = {
    default: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    success: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    warning: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    danger: "bg-red-500/20 text-red-400 border-red-500/30",
    info: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  };

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { icon?: ReactNode }> = ({
    icon,
    className = "",
    // We safely gather all standard input props (like name, value, onChange, placeholder, etc.)
    ...props
}) => {
    
    // Determine if we need padding for the icon
    const paddingClass = icon ? "pl-10" : "";
    
    // We now spread all received props (value, name, onChange) directly to the <input>
    return (
        <div className="relative">
            {icon && <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">{icon}</div>}
            <input
                {...props} // ⬅️ CRITICAL: Spreads all HTML attributes (name, value, onChange) directly
                className={`w-full bg-[#1a1d29] border border-white/10 rounded-lg px-4 py-2.5 ${paddingClass} text-white placeholder-gray-500 focus:outline-none focus:border-[#ff6b35] transition-colors ${className}`}
            />
        </div>
    );
};

const Modal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children?: ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}> = ({ isOpen, onClose, title, children, size = "md" }) => {
  if (!isOpen) return null;
  const sizes: Record<string, string> = { sm: "max-w-md", md: "max-w-2xl", lg: "max-w-4xl", xl: "max-w-6xl" };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative bg-[#1a1d29] rounded-2xl ${sizes[size]} w-full max-h-[90vh] overflow-auto border border-white/10 shadow-2xl`}>
        <div className="sticky top-0 bg-[#1a1d29] border-b border-white/10 p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

/* ===========================
    HELPER COMPONENTS FOR LOADING/ERROR STATES
    =========================== */

// ⚠️ CHANGE THIS TO YOUR ACTUAL BASE URL IF IT ISN'T 127.0.0.1:8000
const API_BASE_URL = "http://127.0.0.1:8000"; 

const LoadingState: React.FC<{ message: string }> = ({ message }) => (
  <div className="text-center py-8 text-gray-400">
    <RefreshCw className="inline animate-spin mr-2 text-[#ff6b35]" size={20} />
    {message}
  </div>
);

const ErrorState: React.FC<{ message: string }> = ({ message }) => (
  <div className="text-center py-8 text-red-400">
    <AlertCircle className="inline mr-2" size={20} />
    {message}
  </div>
);
// End of new section

/* Small helper PlaySVG (in case you prefer inline) */
const PlaySVG: React.FC<{ size?: number; className?: string }> = ({ size = 18, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="5 3 19 12 5 21 5 3" />
  </svg>
);

/* ===========================
    Missing small page stub
    =========================== */
const AnalyticsPage: React.FC = () => (
  <div className="space-y-6">
    <h2 className="text-3xl font-bold text-white">Analytics & Reports</h2>
    <Card>
      <div className="text-gray-400">(Analytics charts placeholder — implement with your charting library)</div>
    </Card>
  </div>
);

/* ===========================
    Main component
    =========================== */

const NexaAdminPortal: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<string>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  // State for the user creation modal
  const [showAddUserModal, setShowAddUserModal] = useState<boolean>(false);

  // Mocked state and setter for authToken (replace with actual auth context if needed)
  const [authToken, setAuthToken] = useState<string | null>("DbWEBK3LyMCzc4DaL9pn6Qs0bKXSet10IcxxXiP9");  
  
  // 🟢 NEW: API Data State
  const [users, setUsers] = useState<User[]>([]);
  const [providers, setProviders] = useState<Provider[]>([]);
  
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  
  // 🟢 NEW: API Status State
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // State for multi-step user creation flow
  const [registrationEmail, setRegistrationEmail] = useState('');
  const [registrationStep, setRegistrationStep] = useState<'register' | 'otp' | 'complete'>('register');


  const menuItems = [
    { id: "dashboard", icon: Home, label: "Dashboard" },
    { id: "users", icon: Users, label: "User Management" },
    { id: "providers", icon: Briefcase, label: "Provider Management" },
    { id: "bookings", icon: Calendar, label: "Bookings & Operations" },
    { id: "financial", icon: DollarSign, label: "Financial Center" },
    { id: "analytics", icon: BarChart3, label: "Analytics & Reports" },
    { id: "monitoring", icon: Activity, label: "System Monitoring" },
    { id: "communications", icon: MessageSquare, label: "Communications" },
    { id: "database", icon: Database, label: "Database Query Runner" },
    { id: "security", icon: Shield, label: "Security Logs" },
    { id: "settings", icon: Settings, label: "Settings" },
  ];

// 🟢 API Fetching Logic (Triggers on component mount)
useEffect(() => {
    // 💡 fetchResource now correctly closes over the outer 'authToken' state variable.
    const fetchResource = async <T,>(path: string, setter: React.Dispatch<React.SetStateAction<T>>) => {
        
        const headers: HeadersInit = { 'Content-Type': 'application/json' };

        // 🟢 If authenticated, add Authorization header (Default to Bearer)
        if (authToken) { 
            // NOTE: Using 'Bearer' for general auth, check your API if 'Token' is needed
            headers['Authorization'] = `Bearer ${authToken}`; 
        }

        const response = await fetch(`${API_BASE_URL}${path}`, {
            headers: headers, 
        });
        
        if (!response.ok) {
            let errorText = `Failed to fetch ${path}. Status: ${response.status}`;
            try {
                const errorJson = await response.json();
                errorText += ` - ${errorJson.detail || JSON.stringify(errorJson)}`;
            } catch {}
            throw new Error(errorText);
        }

        
        let data = await response.json();
        
        // 🟢 DATA TRANSFORMATION FOR PROVIDERS (CRITICAL FIX)
        if (path === "/user_management/service-providers/") {
            // The API returns an array of provider objects with specific snake_case fields.
            if (Array.isArray(data)) {
                data = data.map((item: any) => ({
                    // Mapping API fields to TypeScript interface:
                    id: item.user, // Use the UUID as the ID
                    name: item.username || item.company_name || 'Unnamed Provider', // Use username or company name
                    business: item.company_name || 'General',
                    license: item.license_info || 'N/A',
                    status: item.status, // Status string (e.g., 'Pending')
                    // Providing default/mock values for missing dashboard fields
                    rating: 0, 
                    bookings: 0, 
                    documents: 0
                }));
            }
        }

        // 🟢 FINAL ROBUST DATA TRANSFORMATION FOR CUSTOMERS (USERS)
    if (path === "/user_management/customers/") {
        if (Array.isArray(data)) {
            data = data.map((item: any) => ({
                
                // 1. CRITICAL: Map API's 'user' UUID to frontend 'id'
                id: item.user, 
                
                // 2. Map Name: Use 'first_name' + 'last_name' if available, otherwise use 'username'
                name: (item.first_name || item.last_name) ? 
                        `${item.first_name || ''} ${item.last_name || ''}`.trim() : 
                        item.username || 'Unknown User', 
                
                // 3. Generate Avatar URL based on the unique ID
                avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${item.user}`,

                // 4. Fields that match or use defaults
                email: item.email,
                type: item.user_type || 'Customer', 
                status: item.is_active === false ? 'Suspended' : 'Active', // Assuming API has is_active
                
                // Mocked dashboard metrics
                bookings: 0,
                joined: item.date_joined ? item.date_joined.slice(0, 10) : 'N/A',
            }));
        }
    }
    // END DATA TRANSFORMATION

        setter(data as T); 
    };


    const fetchAllData = async () => {
        setLoading(true);
        setError(null);
        try {
            // 🧭 Mapped Endpoints based on your API Documentation
            await Promise.all([
                fetchResource<Provider[]>("/user_management/service-providers/", setProviders), // ✅ CORRECT PATH, 
                fetchResource<Booking[]>("/bookings/bookings/", setBookings),
                fetchResource<Transaction[]>("/payments/refunds/my/", setTransactions),
                fetchResource<User[]>("/user_management/customers/", setUsers),
                // fetchResource<LogEntry[]>("/api/v1/logs", setLogs), 
            ]);
        } catch (e: any) {
            console.error("API Fetch Error:", e);
            setError(e.message || "An unknown error occurred during initial data fetching.");
        } finally {
            setLoading(false);
        }
    };

    fetchAllData();
// 💡 Dependency Array: Runs on mount AND whenever authToken changes.
}, [authToken]); 

// 🟢 NEW: API Action Handlers (START)
const handleProviderAction = async (providerId: string, action: 'approve' | 'reject') => {
    setError(null);
    try {
        // 1. Determine the status string for the payload
        const newStatus = action === 'approve' ? 'Approved' : 'Rejected';
        
        // 2. Use the standard PATCH endpoint for the specific resource ID
        const endpoint = `${API_BASE_URL}/user_management/service-providers/${providerId}/`;
        
        // 3. Set the authorization headers
        const headers: HeadersInit = { 'Content-Type': 'application/json' };
        if (authToken) {
            headers['Authorization'] = `Bearer ${authToken}`;
        }
        
        // 4. Send the update request
        const response = await fetch(endpoint, {
            method: 'PATCH', // ⬅️ Change from POST to PATCH (standard for partial update/status change)
            headers: headers,
            // ⬅️ Send only the 'status' field in the body (minimal update)
            body: JSON.stringify({ status: newStatus }), 
        });

        if (!response.ok) {
            const errorBody = await response.text();
            throw new Error(`Provider action failed: ${action} returned status ${response.status}. Body: ${errorBody.slice(0, 100)}`);
        }

        // 5. Update local state immediately to reflect the change
        setProviders(prev => prev.map(p => 
            p.id === providerId ? { ...p, status: newStatus } : p
        ));
        setSelectedProvider(null); // Close the modal

    } catch (e: any) {
        console.error("Provider Action Error:", e);
        setError(e.message);
    }
};

const handleDeleteCustomer = async (userId: string) => {
    setError(null);
    try {
        const endpoint = `${API_BASE_URL}/user_management/customers/${userId}/`;

        // ✅ CORRECTED HEADER DEFINITION
        const headers: HeadersInit = { 'Content-Type': 'application/json' };
        if (authToken) {
            headers['Authorization'] = `Bearer ${authToken}`;
        }

        const response = await fetch(endpoint, { 
            method: 'DELETE',
            headers: headers, // ⬅️ Use the local headers object
           });

        if (!response.ok) throw new Error(`Deletion failed for user ID ${userId}.`);

        // Update local state: remove the user
        setUsers(prev => prev.filter(u => u.id !== userId));
        setSelectedUser(null);
    } catch (e: any) {
        console.error("User Deletion Error:", e);
        setError(e.message);
    }
};

const handleCancelBooking = async (bookingId: string) => {
    setError(null);
    try {
        const endpoint = `${API_BASE_URL}/bookings/bookings/${bookingId}/cancel/`;

        // ✅ CORRECTED HEADER DEFINITION
        const headers: HeadersInit = { 'Content-Type': 'application/json' };
        if (authToken) {
            headers['Authorization'] = `Bearer ${authToken}`;
        }

        const response = await fetch(endpoint, { 
            method: 'POST',
            headers: headers, // ⬅️ Use the local headers object
           });

        if (!response.ok) throw new Error(`Cancellation failed for booking ID ${bookingId}.`);

        // Update local state: change booking status
        setBookings(prev => prev.map(b => 
            b.id === bookingId ? { ...b, status: 'Cancelled' } : b
        ));
        setSelectedBooking(null);
    } catch (e: any) {
        console.error("Booking Cancellation Error:", e);
        setError(e.message);
    }
};

// 🟢 NEW: Login/Logout Handler Logic
const handleLoginSuccess = (token: string) => {
    // 1. Update state (triggers data re-fetch)
    setAuthToken(token);
    // 2. Save token to local storage
    localStorage.setItem('nexa_auth_token', token);
    // 3. Navigate user
    setCurrentPage('dashboard');
};

const handleLogout = () => {
    // 1. Clear state
    setAuthToken(null);
    // 2. Clear stored token
    localStorage.removeItem('nexa_auth_token');
    // 3. Force a full page reload (safest way to clear session)
    window.location.reload(); 
};

// NOTE: executeCreateUser is now retired/replaced by the modal's multi-step flow.
const executeCreateUser = async () => {
    setError("Registration flow requires multi-step process.");
};

// 1. Initial registration
const handleRegistration = async (formData: CreateUserFormData) => {
    setError(null);
    try {
        const endpoint = `${API_BASE_URL}/auth/register/`; 
        
        // Payload matches registration endpoint requirements (excluding user_type, otp)
        const payload = {
            username: formData.username,
            email: formData.email,
            password: formData.password,
            first_name: formData.first_name,
            last_name: formData.last_name,
        };

        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || JSON.stringify(errorData));
        }

        // Success: Move to OTP step
        setRegistrationEmail(formData.email);
        setRegistrationStep('otp');

    } catch (e: any) {
        console.error("User Registration Error:", e);
        setError((e as Error).message);
    }
};

// 2. OTP Verification
const handleOtpVerification = async (email: string, otp: string, userData: CreateUserFormData) => {
    setError(null);
    try {
        const endpoint = `${API_BASE_URL}/auth/verify-otp/`; 
        
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, otp }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || "OTP verification failed.");
        }
        
        // Success: Mock the creation of the user in local state with PENDING status
        const mockNewUser: User = {
             id: crypto.randomUUID(), 
             name: `${userData.first_name} ${userData.last_name}`.trim() || userData.username, 
             email: email, 
             type: userData.user_type as "Customer" | "Provider", 
             // 🛑 CRITICAL FIX: Set status to PENDING until fully activated by Admin
             status: 'Pending', 
             bookings: 0, 
             joined: new Date().toISOString().slice(0, 10), 
             avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`
        };
        
        // Add user to the correct list (we assume it's a Customer for simplicity here, but a real app would use separate arrays)
        setUsers(prev => [...prev, mockNewUser]); 
        
        setRegistrationStep('complete');
        
    } catch (e: any) {
        console.error("OTP Verification Error:", e);
        setError((e as Error).message);
    }
};


// Function called by a login form (for future reference)
const executeLogin = async (email: string, password: string) => {
    setError(null);
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            // 🛑 FIX: Assuming the API expects 'username' or 'user' key for the identifier
            body: JSON.stringify({ username: email, password: password }), 
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || "Login failed. Invalid credentials or server error.");
        }
        
        const data = await response.json();
        const token = data.token || data.auth_token; // Assumes API uses 'token' or 'auth_token'
        
        if (!token) throw new Error("Login succeeded but no token was received.");

        handleLoginSuccess(token);

    } catch (e: any) {
        console.error("Login Error:", e);
        setError((e as Error).message);
    }
};

/* ---------------------------
    Page renderers (Nested inside NexaAdminPortal for scope access)
    --------------------------- */

const DashboardPage = () => {
    // 🟢 FIX: Loading/Error Guards
    if (loading) return <LoadingState message="Loading core dashboard metrics..." />;
    if (error) return <ErrorState message={`Dashboard failed to load: ${error}`} />;

    // Calculations now use the state variables: users, providers, bookings
    const totalUsers = users.length + providers.length; // Approximate total users
    const bookingsToday = bookings.filter(b => b.date === new Date().toISOString().slice(0, 10)).length;  
    const revenueToday = bookings.reduce((sum, b) => sum + b.amount, 0);

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="hover:scale-105 transition-transform cursor-pointer">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-blue-500/20 rounded-lg">
                            <Users className="text-blue-400" size={24} />
                        </div>
                        <Badge variant="success">+12.5%</Badge>
                    </div>
                    {/* 🟢 USE STATE: totalUsers */}
                    <div className="text-3xl font-bold text-white mb-1">{totalUsers.toLocaleString()}</div>
                    <div className="text-gray-400 text-sm">Total Active Users</div>
                </Card>

                <Card className="hover:scale-105 transition-transform cursor-pointer">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-emerald-500/20 rounded-lg">
                            <Calendar className="text-emerald-400" size={24} />
                        </div>
                        <Badge variant="success">+8.2%</Badge>
                    </div>
                    {/* 🟢 USE STATE: bookingsToday */}
                    <div className="text-3xl font-bold text-white mb-1">{bookingsToday.toLocaleString()}</div>
                    <div className="text-gray-400 text-sm">Bookings Today</div>
                </Card>

                <Card className="hover:scale-105 transition-transform cursor-pointer">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-[#ff6b35]/20 rounded-lg">
                            <DollarSign className="text-[#ff6b35]" size={24} />
                        </div>
                        <Badge variant="success">+15.3%</Badge>
                    </div>
                    {/* 🟢 USE STATE: revenueToday */}
                    <div className="text-3xl font-bold text-white mb-1">${revenueToday.toLocaleString()}</div>
                    <div className="text-gray-400 text-sm">Revenue Today</div>
                </Card>

                <Card className="hover:scale-105 transition-transform cursor-pointer">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-purple-500/20 rounded-lg">
                            <Activity className="text-purple-400" size={24} />
                        </div>
                        <div className="flex items-center gap-1">
                            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                            <span className="text-emerald-400 text-xs">Normal</span>
                        </div>
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">78%</div>
                    <div className="text-gray-400 text-sm">System Load</div>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-xl font-bold text-white">Recent Bookings</h3>
                        <Button variant="ghost" size="sm" onClick={() => setCurrentPage("bookings")}>
                            View All <ChevronRight size={16} />
                        </Button>
                    </div>
                    <div className="space-y-3">
                        {/* 🟢 USE STATE: bookings */}
                        {bookings.slice(0, 5).map((booking) => (
                            <div key={booking.id} className="bg-[#1a1d29] rounded-lg p-4 hover:bg-[#1f2330] transition-colors cursor-pointer" onClick={() => setSelectedBooking(booking)}>
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-3">
                                        <div className={`p-2 rounded-lg ${booking.type === "flight" ? "bg-blue-500/20" : booking.type === "train" ? "bg-purple-500/20" : "bg-amber-500/20"}`}>
                                            {booking.type === "flight" ? <Plane size={16} className="text-blue-400" /> : booking.type === "train" ? <Train size={16} className="text-purple-400" /> : <Bus size={16} className="text-amber-400" />}
                                        </div>
                                        <div>
                                            <div className="font-semibold text-white">{booking.id}</div>
                                            <div className="text-sm text-gray-400">{booking.customer}</div>
                                        </div>
                                    </div>
                                    <Badge variant={booking.status === "Confirmed" ? "default" : booking.status === "Completed" ? "success" : "danger"}>
                                        {booking.status}
                                    </Badge>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-400">{booking.route}</span>
                                    <span className="text-white font-semibold">${booking.amount}</span>
                                </div>
                            </div>
                        ))}
                        {bookings.length === 0 && <div className="text-gray-500 text-center py-4">No recent bookings.</div>}
                    </div>
                </Card>

                <div className="space-y-6">
                    <Card>
                        <h3 className="text-xl font-bold text-white mb-4">Pending Actions</h3>
                        <div className="space-y-3">
                            <div className="bg-[#1a1d29] rounded-lg p-3 hover:bg-[#1f2330] transition-colors cursor-pointer" onClick={() => setCurrentPage("providers")}>
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-white font-medium">Provider Applications</span>
                                    {/* 🟢 USE STATE: providers */}
                                    <Badge variant="warning">{providers.filter(p => p.status === 'Pending').length}</Badge>
                                </div>
                                <p className="text-sm text-gray-400">Awaiting approval</p>
                            </div>
                            <div className="bg-[#1a1d29] rounded-lg p-3 hover:bg-[#1f2330] transition-colors cursor-pointer">
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-white font-medium">Document Verification</span>
                                    {/* Placeholder for docs, not fetched */}
                                    <Badge variant="warning">7</Badge>
                                </div>
                                <p className="text-sm text-gray-400">Pending review</p>
                            </div>
                            <div className="bg-[#1a1d29] rounded-lg p-3 hover:bg-[#1f2330] transition-colors cursor-pointer">
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-white font-medium">Flagged Transactions</span>
                                    {/* 🟢 USE STATE: transactions (assuming 'Flagged' status exists) */}
                                    <Badge variant="danger">{transactions.filter(t => t.status === 'Flagged').length}</Badge>
                                </div>
                                <p className="text-sm text-gray-400">Require attention</p>
                            </div>
                        </div>
                    </Card>

                    <Card>
                        <h3 className="text-xl font-bold text-white mb-4">Real-Time Activity</h3>
                        <div className="space-y-2 max-h-64 overflow-auto">
                            {/* 🟢 USE STATE: logs */}
                            {logs.slice(0, 5).map((log, index) => (
                                <div key={index} className="text-sm text-gray-400 pb-2 border-b border-white/5">
                                    <span className={log.status === "Success" ? "text-emerald-400" : log.risk === "high" ? "text-red-400" : "text-amber-400"}>●</span> {log.action}: {log.user}
                                </div>
                            ))}
                            {logs.length === 0 && <div className="text-gray-500 text-center">No recent activity.</div>}
                        </div>
                    </Card>
                </div>
            </div>

            <Card>
            <h3 className="text-xl font-bold text-white mb-6">Provider Performance Overview</h3>
            <div className="space-y-4">
                {providers.map((provider) => (
                    // ✅ CORRECTED: Use conditional rendering to ensure provider.name exists before rendering the card
                    provider && provider.name ? (
                        <div key={provider.id} className="bg-[#1a1d29] rounded-lg p-4">
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-gradient-to-br from-[#ff6b35] to-[#d4af37] rounded-lg flex items-center justify-center text-white font-bold">
                                        {/* ✅ Safe Access */}
                                        {provider.name.charAt(0)}
                                    </div>
                                    <div>
                                        <div className="font-semibold text-white">{provider.name}</div>
                                        <div className="text-sm text-gray-400">{provider.bookings} bookings</div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Star className="text-yellow-400 fill-yellow-400" size={16} />
                                    <span className="text-white font-semibold">{provider.rating}</span>
                                </div>
                            </div>
                            <div className="relative">
                                <div className="h-2 bg-[#252936] rounded-full overflow-hidden">
                                    <div className="h-full bg-gradient-to-r from-[#ff6b35] to-[#d4af37]" style={{ width: `${(provider.rating / 5) * 100}%` }} />
                                </div>
                            </div>
                        </div>
                    ) : null
                ))}
                {providers.length === 0 && <div className="text-gray-500 text-center">No providers data found.</div>}
            </div>
            </Card>
        </div>
    );
};

const UsersPage = () => {
    const filteredUsers = users
        .filter((user) => searchQuery === "" || user.name.toLowerCase().includes(searchQuery.toLowerCase()) || user.email.toLowerCase().includes(searchQuery.toLowerCase()));

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-white mb-2">User Management</h2>
                    {/* 🟢 USE STATE: users.length */}
                    <p className="text-gray-400">{loading ? "Loading..." : `${users.length} total users`}</p>
                </div>
                <div className="flex gap-3">
                    <Button variant="secondary" icon={<Upload size={18} />}>
                        Import Users
                    </Button>
                    <Button variant="secondary" icon={<Download size={18} />}>
                        Export Data
                    </Button>

<Button 
    variant="primary" 
    icon={<Plus size={18} />} 
    // ✅ NEW WIRING: Opens the modal and resets the flow
    onClick={() => {
        setRegistrationStep('register');
        setRegistrationEmail('');
        setShowAddUserModal(true);
    }} 
>
    Add User
</Button>
                </div>
            </div>

            <Card>
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <div className="flex-1">
                        <Input placeholder="Search users by name, email, or ID..." icon={<Search size={18} />} value={searchQuery} onChange={(e) => setSearchQuery((e.target as HTMLInputElement).value)} />
                    </div>
                    <Button variant="secondary" icon={<Filter size={18} />}>
                        Filters
                    </Button>
                </div>

                {/* 🟢 FIX: Loading/Error Guards */}
                {loading ? (
                    <LoadingState message="Fetching user data..." />
                ) : error ? (
                    <ErrorState message={`Failed to load users: ${error}`} />
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/10">
                                    <th className="text-left py-4 px-4 text-gray-400 font-medium text-sm">User</th>
                                    <th className="text-left py-4 px-4 text-gray-400 font-medium text-sm">Email</th>
                                    <th className="text-left py-4 px-4 text-gray-400 font-medium text-sm">Type</th>
                                    <th className="text-left py-4 px-4 text-gray-400 font-medium text-sm">Status</th>
                                    <th className="text-left py-4 px-4 text-gray-400 font-medium text-sm">Bookings</th>
                                    <th className="text-left py-4 px-4 text-gray-400 font-medium text-sm">Joined</th>
                                    <th className="text-left py-4 px-4 text-gray-400 font-medium text-sm">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {/* 🟢 USE STATE: filteredUsers */}
                                {filteredUsers.map((user) => (
                                    <tr key={user.id} className="border-b border-white/5 hover:bg-[#1a1d29] transition-colors cursor-pointer" onClick={() => setSelectedUser(user)}>
                                        <td className="py-4 px-4">
                                            <div className="flex items-center gap-3">
                                                <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full" />
                                                <span className="text-white font-medium">{user.name}</span>
                                            </div>
                                        </td>
                                        <td className="py-4 px-4 text-gray-400">{user.email}</td>
                                        <td className="py-4 px-4">
                                            <Badge variant={user.type === "Customer" ? "default" : "info"}>{user.type}</Badge>
                                        </td>
                                        <td className="py-4 px-4">
                                            <Badge variant={user.status === "Active" ? "success" : user.status === "Suspended" ? "warning" : user.status === "Pending" ? "info" : "danger"}>{user.status}</Badge>
                                        </td>
                                        <td className="py-4 px-4 text-white">{user.bookings}</td>
                                        <td className="py-4 px-4 text-gray-400">{user.joined}</td>
                                        <td className="py-4 px-4">
                                            <div className="flex gap-2">
                                                <button
                                                    className="p-2 hover:bg-blue-500/20 rounded-lg transition-colors"
                                                    onClick={(e) => { e.stopPropagation(); setSelectedUser(user); }}
                                                >
                                                    <Eye size={16} className="text-blue-400" />
                                                </button>
                                                <button className="p-2 hover:bg-[#ff6b35]/20 rounded-lg transition-colors" onClick={(e) => e.stopPropagation()}>
                                                    <Edit size={16} className="text-[#ff6b35]" />
                                                </button>
                                                    {/* ✅ UPDATED DELETE BUTTON */}
                                                <button 
                                                    className="p-2 hover:bg-red-500/20 rounded-lg transition-colors" 
                                                    onClick={(e) => { e.stopPropagation(); handleDeleteCustomer(user.id); }}
                                                >
                                                    <Trash2 size={16} className="text-red-400" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {filteredUsers.length === 0 && <div className="text-gray-500 text-center py-4">No users found.</div>}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="flex items-center justify-between mt-6 pt-6 border-t border-white/10">
                    {/* 🟢 USE STATE: lengths */}
                    <div className="text-gray-400 text-sm">Showing 1-{filteredUsers.length} of {users.length} users</div>
                    <div className="flex gap-2">
                        <Button variant="secondary" size="sm">
                            Previous
                        </Button>
                        <Button variant="primary" size="sm">
                            Next
                        </Button>
                    </div>
                </div>
            </Card>
        </div>
    );
};

const ProvidersPage = () => {
    // 🟢 USE STATE: providers
    const pendingProviders = providers.filter((p) => p.status === "Pending");
    const approvedProviders = providers.filter((p) => p.status === "Approved");

    // Filter out any provider items that are null/undefined or missing a name property.
    const safePendingProviders = pendingProviders.filter(p => p && p.name);
    const safeApprovedProviders = approvedProviders.filter(p => p && p.name);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold text-white">Provider Management</h2>
                <Button variant="primary" icon={<Plus size={18} />}>
                    Add Provider
                </Button>
            </div>

            <div className="flex gap-4 border-b border-white/10">
                <button className="pb-3 px-4 border-b-2 border-[#ff6b35] text-white font-medium">All Providers</button>
                <button className="pb-3 px-4 text-gray-400 hover:text-white transition-colors">
                    Pending Approvals <Badge variant="warning" className="ml-2">{safePendingProviders.length}</Badge>
                </button>
            </div>

            {/* 🟢 FIX: Loading/Error Guards */}
            {loading ? (
                <LoadingState message="Fetching provider applications..." />
            ) : error ? (
                <ErrorState message={`Failed to load providers: ${error}`} />
            ) : (
                <>
                    {/* --- PENDING PROVIDERS SECTION (Cards) --- */}
                    {safePendingProviders.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {safePendingProviders.map((provider) => (
                                <Card key={provider.id} className="hover:scale-105 transition-transform">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="w-16 h-16 bg-gradient-to-br from-[#ff6b35] to-[#d4af37] rounded-xl flex items-center justify-center text-white text-2xl font-bold">
                                            {/* ✅ Safe Access */}
                                            {provider.name.charAt(0)}
                                        </div>
                                        <Badge variant="warning">{provider.status}</Badge>
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-2">{provider.name}</h3>
                                    <p className="text-gray-400 text-sm mb-4">{provider.business}</p>
                                    <div className="space-y-2 mb-4">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-400">License:</span>
                                            <span className="text-white">{provider.license}</span>
                                        </div>
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-400">Documents:</span>
                                            <span className="text-white">{provider.documents} files</span>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="success"
                                            size="sm"
                                            icon={<Check size={16} />}
                                            className="flex-1"
                                            onClick={() => { handleProviderAction(provider.id, 'approve'); }} 
                                        >
                                            Approve
                                        </Button>
                                        <Button 
                                            variant="danger" 
                                            size="sm" 
                                            icon={<X size={16} />} 
                                            className="flex-1"
                                            onClick={() => { handleProviderAction(provider.id, 'reject'); }} 
                                        >
                                            Reject
                                        </Button>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    )}
                    
                    {/* --- APPROVED PROVIDERS SECTION (Table) --- */}
                    <Card>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-white/10">
                                        <th className="text-left py-4 px-4 text-gray-400 font-medium text-sm">Provider</th>
                                        <th className="text-left py-4 px-4 text-gray-400 font-medium text-sm">Business Type</th>
                                        <th className="text-left py-4 px-4 text-gray-400 font-medium text-sm">License</th>
                                        <th className="text-left py-4 px-4 text-gray-400 font-medium text-sm">Status</th>
                                        <th className="text-left py-4 px-4 text-gray-400 font-medium text-sm">Rating</th>
                                        <th className="text-left py-4 px-4 text-gray-400 font-medium text-sm">Bookings</th>
                                        <th className="text-left py-4 px-4 text-gray-400 font-medium text-sm">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {/* ✅ SAFELY MAP OVER APPROVED PROVIDERS */}
                                    {safeApprovedProviders.map((provider) => (
                                        <tr key={provider.id} className="border-b border-white/5 hover:bg-[#1a1d29] transition-colors cursor-pointer" onClick={() => setSelectedProvider(provider)}>
                                            <td className="py-4 px-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-gradient-to-br from-[#ff6b35] to-[#d4af37] rounded-lg flex items-center justify-center text-white font-bold">
                                                        {provider.name.charAt(0)}
                                                    </div>
                                                    <span className="text-white font-medium">{provider.name}</span>
                                                </div>
                                            </td>
                                            <td className="py-4 px-4 text-gray-400">{provider.business}</td>
                                            <td className="py-4 px-4 text-white">{provider.license}</td>
                                            <td className="py-4 px-4">
                                                <Badge variant={provider.status === "Approved" ? "success" : "warning"}>{provider.status}</Badge>
                                            </td>
                                            <td className="py-4 px-4">
                                                <div className="flex items-center gap-1">
                                                    <Star className="text-yellow-400 fill-yellow-400" size={16} />
                                                    <span className="text-white">{provider.rating}</span>
                                                </div>
                                            </td>
                                            <td className="py-4 px-4 text-white">{provider.bookings}</td>
                                            <td className="py-4 px-4">
                                                <div className="flex gap-2">
                                                    <button
                                                         className="p-2 hover:bg-blue-500/20 rounded-lg transition-colors"
                                                         onClick={(e) => { e.stopPropagation(); setSelectedProvider(provider); }}
                                                     >
                                                         <Eye size={16} className="text-blue-400" />
                                                     </button>
                                                     <button className="p-2 hover:bg-[#ff6b35]/20 rounded-lg transition-colors" onClick={(e) => e.stopPropagation()}>
                                                         <Edit size={16} className="text-[#ff6b35]" />
                                                     </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {providers.length === 0 && <div className="text-gray-500 text-center py-4">No provider data available.</div>}
                        </div>
                    </Card>
                </>
            )}
        </div>
    );
};

const BookingsPage = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-white">Bookings & Operations</h2>
        <div className="flex gap-3">
          <Button variant="secondary">Calendar View</Button>
          <Button variant="primary">List View</Button>
        </div>
      </div>

      <Card>
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <Input placeholder="Search bookings..." icon={<Search size={18} />} className="flex-1" />
          <Input type="date" className="w-auto" />
          <Button variant="secondary" icon={<Filter size={18} />}>
            Filters
          </Button>
        </div>

        {/* 🟢 FIX: Loading/Error Guards */}
        {loading ? (
          <LoadingState message="Fetching booking data..." />
        ) : error ? (
          <ErrorState message={`Failed to load bookings: ${error}`} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-4 px-4 text-gray-400 font-medium text-sm">Booking ID</th>
                  <th className="text-left py-4 px-4 text-gray-400 font-medium text-sm">Customer</th>
                  <th className="text-left py-4 px-4 text-gray-400 font-medium text-sm">Provider</th>
                  <th className="text-left py-4 px-4 text-gray-400 font-medium text-sm">Route</th>
                  <th className="text-left py-4 px-4 text-gray-400 font-medium text-sm">Date & Time</th>
                  <th className="text-left py-4 px-4 text-gray-400 font-medium text-sm">Status</th>
                  <th className="text-left py-4 px-4 text-gray-400 font-medium text-sm">Amount</th>
                  <th className="text-left py-4 px-4 text-gray-400 font-medium text-sm">Actions</th>
                </tr>
              </thead>
              <tbody>
                {/* 🟢 USE STATE: bookings */}
                {bookings.map((booking) => (
                  <tr key={booking.id} className="border-b border-white/5 hover:bg-[#1a1d29] transition-colors cursor-pointer" onClick={() => setSelectedBooking(booking)}>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <div className={`p-2 rounded-lg ${booking.type === "flight" ? "bg-blue-500/20" : booking.type === "train" ? "bg-purple-500/20" : "bg-amber-500/20"}`}>
                          {booking.type === "flight" ? <Plane size={14} className="text-blue-400" /> : booking.type === "train" ? <Train size={14} className="text-purple-400" /> : <Bus size={14} className="text-amber-400" />}
                        </div>
                        <span className="text-white font-medium">{booking.id}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-gray-400">{booking.customer}</td>
                    <td className="py-4 px-4 text-gray-400">{booking.provider}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2 text-white">{booking.route}</div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-white">{booking.date}</div>
                      <div className="text-gray-400 text-sm">{booking.time}</div>
                    </td>
                    <td className="py-4 px-4">
                      <Badge variant={booking.status === "Confirmed" ? "default" : booking.status === "Completed" ? "success" : "danger"}>{booking.status}</Badge>
                    </td>
                    <td className="py-4 px-4 text-white font-semibold">${booking.amount}</td>
                    <td className="py-4 px-4">
                      <div className="flex gap-2">
                        <button
                          className="p-2 hover:bg-blue-500/20 rounded-lg transition-colors"
                          onClick={(e) => { e.stopPropagation(); setSelectedBooking(booking); }}
                        >
                          <Eye size={16} className="text-blue-400" />
                        </button>
                        <button className="p-2 hover:bg-red-500/20 rounded-lg transition-colors" onClick={(e) => e.stopPropagation()}>
                          <X size={16} className="text-red-400" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {bookings.length === 0 && <div className="text-gray-500 text-center py-4">No bookings found.</div>}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
);

const FinancialPage = () => {
    // 🟢 NEW: Loading/Error Guards
    if (loading) return <LoadingState message="Loading financial reports..." />;
    if (error) return <ErrorState message={`Financial data failed to load: ${error}`} />;
    
    // Aggregate Metrics
    const totalRevenue = transactions.reduce((sum, t) => sum + Math.max(0, t.amount), 0);
    const totalRefunds = Math.abs(transactions.reduce((sum, t) => sum + Math.min(0, t.amount), 0));
    const pendingSettlementsAmount = transactions.filter(t => t.status === 'Pending').reduce((sum, t) => sum + t.amount, 0);

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white">Financial Center</h2>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card className="hover:scale-105 transition-transform">
                    <div className="text-gray-400 text-sm mb-2">Total Revenue</div>
                    {/* 🟢 DYNAMIC */}
                    <div className="text-4xl font-bold text-white mb-2">${totalRevenue.toLocaleString()}</div>
                    <div className="flex items-center gap-2 text-emerald-400 text-sm">
                        <TrendingUp size={16} />
                        <span>All time data</span>
                    </div>
                </Card>

                <Card className="hover:scale-105 transition-transform">
                    <div className="text-gray-400 text-sm mb-2">Total Refunds</div>
                    {/* 🟢 DYNAMIC */}
                    <div className="text-4xl font-bold text-white mb-2">${totalRefunds.toLocaleString()}</div>
                    <div className="flex items-center gap-2 text-red-400 text-sm">
                        <TrendingDown size={16} />
                        <span>-1.5% vs last month</span>
                    </div>
                </Card>

                <Card className="hover:scale-105 transition-transform">
                    <div className="text-gray-400 text-sm mb-2">Total Transactions</div>
                    {/* 🟢 DYNAMIC */}
                    <div className="text-4xl font-bold text-white mb-2">{transactions.length.toLocaleString()}</div>
                    <div className="flex items-center gap-2 text-emerald-400 text-sm">
                        <TrendingUp size={16} />
                        <span>+12.4%</span>
                    </div>
                </Card>

                <Card className="hover:scale-105 transition-transform bg-gradient-to-br from-amber-500/20 to-[#ff6b35]/20 border-amber-500/30">
                    <div className="text-gray-400 text-sm mb-2">Pending Settlements</div>
                    {/* 🟢 DYNAMIC */}
                    <div className="text-4xl font-bold text-white mb-2">${pendingSettlementsAmount.toLocaleString()}</div>
                    <div className="flex items-center gap-2 text-amber-400 text-sm">
                        <Clock size={16} />
                        <span>{transactions.filter(t => t.status === 'Pending').length} pending</span>
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-xl font-bold text-white">Transaction History</h3>
                        <Button variant="secondary" size="sm" icon={<Download size={16} />}>
                            Export
                        </Button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/10">
                                    <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">Transaction ID</th>
                                    <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">Type</th>
                                    <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">Customer</th>
                                    <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">Amount</th>
                                    <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">Status</th>
                                    <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">Method</th>
                                </tr>
                            </thead>
                            <tbody>
                                {/* 🟢 USE STATE: transactions */}
                                {transactions.map((txn) => (
                                    <tr key={txn.id} className="border-b border-white/5 hover:bg-[#1a1d29] transition-colors">
                                        <td className="py-3 px-4 text-white font-medium">{txn.id}</td>
                                        <td className="py-3 px-4">
                                            <Badge variant={txn.type === "Booking" ? "default" : "warning"}>{txn.type}</Badge>
                                        </td>
                                        <td className="py-3 px-4 text-gray-400">{txn.customer}</td>
                                        <td className="py-3 px-4">
                                            <span className={`font-semibold ${txn.amount > 0 ? "text-emerald-400" : "text-red-400"}`}>{txn.amount > 0 ? "+" : ""}${Math.abs(txn.amount)}</span>
                                        </td>
                                        <td className="py-3 px-4">
                                            {/* Assuming status is dynamic from API */}
                                            <Badge variant={txn.status === "Success" ? "success" : txn.status === "Processed" ? "info" : "danger"}>{txn.status}</Badge>
                                        </td>
                                        <td className="py-3 px-4 text-gray-400">{txn.method}</td>
                                    </tr>
                                ))}
                                {transactions.length === 0 && <div className="text-gray-500 text-center py-4">No transactions found.</div>}
                            </tbody>
                        </table>
                    </div>
                </Card>

                <Card>
                    <h3 className="text-xl font-bold text-white mb-6">Generate Report</h3>
                    {/* ... (Report generation inputs remain static) ... */}
                    <div className="space-y-4">
                        <div>
                            <label className="text-gray-400 text-sm mb-2 block">Report Type</label>
                            <select className="w-full bg-[#1a1d29] border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#ff6b35]">
                                <option>Daily Report</option>
                                <option>Weekly Report</option>
                                <option>Monthly Report</option>
                                <option>Custom Range</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-gray-400 text-sm mb-2 block">Date Range</label>
                            <Input type="date" />
                        </div>
                        <div>
                            <label className="text-gray-400 text-sm mb-2 block">Format</label>
                            <select className="w-full bg-[#1a1d29] border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#ff6b35]">
                                <option>PDF</option>
                                <option>Excel</option>
                                <option>CSV</option>
                            </select>
                        </div>
                        <Button variant="primary" className="w-full" icon={<Download size={18} />}>
                            Generate Report
                        </Button>
                    </div>

                    <div className="mt-6 pt-6 border-t border-white/10">
                        <h4 className="text-white font-semibold mb-3">Recent Reports</h4>
                        <div className="space-y-2">
                            <div className="bg-[#1a1d29] rounded-lg p-3 flex items-center justify-between hover:bg-white/5 transition-colors cursor-pointer">
                                <div className="flex items-center gap-3">
                                    <FileText size={16} className="text-blue-400" />
                                    <div>
                                        <div className="text-white text-sm">Monthly Report - Sep</div>
                                        <div className="text-gray-400 text-xs">PDF • 2.4 MB</div>
                                    </div>
                                </div>
                                <Download size={16} className="text-gray-400" />
                            </div>
                            <div className="bg-[#1a1d29] rounded-lg p-3 flex items-center justify-between hover:bg-white/5 transition-colors cursor-pointer">
                                <div className="flex items-center gap-3">
                                    <FileText size={16} className="text-emerald-400" />
                                    <div>
                                        <div className="text-white text-sm">Weekly Report - W40</div>
                                        <div className="text-gray-400 text-xs">Excel • 1.8 MB</div>
                                    </div>
                                </div>
                                <Download size={16} className="text-gray-400" />
                            </div>
                        </div>
                    </div>
                </Card>
                
                {/* --- Spark Bars Card (Static for now) --- */}
                <Card className="mt-6">
                    <div className="flex gap-3 items-end justify-center">
                        {([60, 75, 45, 90, 70, 55, 82] as number[]).map((height, idx) => (
                            <div
                                key={idx}
                                className="w-4 mx-1 rounded-t-lg bg-gradient-to-t from-emerald-500 to-emerald-400 transition-all hover:opacity-80"
                                style={{ height: `${height}%` }}
                                title={`${height}%`}
                            />
                        ))}
                    </div>
                    <div className="mt-4 text-center">
                        <div className="text-3xl font-bold text-white">$2.8M</div>
                        <div className="text-gray-400 text-sm">This Month</div>
                    </div>
                </Card>

                {/* --- Provider Performance Matrix (Static for now) --- */}
                <Card className="mt-6">
                    <h3 className="text-xl font-bold text-white mb-6">Provider Performance Matrix</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/10">
                                    <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">Provider</th>
                                    <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">On-Time %</th>
                                    <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">Cancellation Rate</th>
                                    <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">Avg Rating</th>
                                    <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">Total Bookings</th>
                                    <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">Trend</th>
                                </tr>
                            </thead>
                            <tbody>
                                {/* 🟢 USE STATE: providers (Partial integration, metrics are static) */}
                                {providers.map((provider) => (
                                    // ✅ NEW CHECK: Ensure provider exists and has a name before rendering
                                    provider && provider.name ? (
                                        <tr key={provider.id} className="border-b border-white/5 hover:bg-[#1a1d29] transition-colors">
                                            <td className="py-4 px-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-gradient-to-br from-[#ff6b35] to-[#d4af37] rounded-lg flex items-center justify-center text-white font-bold">
                                                        {/* ✅ SAFELY access the first character */}
                                                        {provider.name.charAt(0)}
                                                    </div>
                                                    <span className="text-white font-medium">{provider.name}</span>
                                                </div>
                                            </td>
                                            {/* --- Metrics remain static placeholders --- */}
                                            <td className="py-4 px-4"><div className="flex items-center gap-2"><div className="flex-1 h-2 bg-[#1a1d29] rounded-full overflow-hidden"><div className="h-full bg-emerald-500" style={{ width: "92%" }} /></div><span className="text-white text-sm">92%</span></div></td>
                                            <td className="py-4 px-4"><div className="flex items-center gap-2"><div className="flex-1 h-2 bg-[#1a1d29] rounded-full overflow-hidden"><div className="h-full bg-amber-500" style={{ width: "8%" }} /></div><span className="text-white text-sm">8%</span></div></td>
                                            <td className="py-4 px-4"><div className="flex items-center gap-1"><Star className="text-yellow-400 fill-yellow-400" size={16} /><span className="text-white">{provider.rating}</span></div></td>
                                            <td className="py-4 px-4 text-white">{provider.bookings}</td>
                                            <td className="py-4 px-4"><TrendingUp className="text-emerald-400" size={20} /></td>
                                        </tr>
                                    ) : null // Skip rendering this row if the data is invalid/null
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>
        </div>
    );
};

const MonitoringPage = () => {
    // Accesses logs, loading, error from parent component scope.

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white">System Monitoring</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card>
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse" />
                            <span className="text-white font-semibold">API Status</span>
                        </div>
                        <Badge variant="success">Operational</Badge>
                    </div>
                    <div className="text-gray-400 text-sm">Response time: 45ms</div>
                </Card>

                <Card>
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse" />
                            <span className="text-white font-semibold">Database</span>
                        </div>
                        <Badge variant="success">Connected</Badge>
                    </div>
                    <div className="text-gray-400 text-sm">145 active connections</div>
                </Card>

                <Card>
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse" />
                            <span className="text-white font-semibold">Payment Gateway</span>
                        </div>
                        <Badge variant="success">Active</Badge>
                    </div>
                    <div className="text-gray-400 text-sm">All systems normal</div>
                </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                    <div className="text-gray-400 text-sm mb-2">Active Users</div>
                    <div className="text-4xl font-bold text-white mb-4">{users.length + providers.length}</div>
                    <div className="relative h-24">
                        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-blue-500/30 to-transparent rounded-lg" />
                        <svg className="w-full h-full" viewBox="0 0 100 50">
                            <polyline points="0,40 20,35 40,25 60,30 80,15 100,10" fill="none" stroke="#3b82f6" strokeWidth="2" />
                        </svg>
                    </div>
                </Card>

                <Card>
                    <div className="text-gray-400 text-sm mb-2">Bookings/Min</div>
                    <div className="text-4xl font-bold text-white mb-4">23</div>
                    <div className="relative h-24">
                        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-emerald-500/30 to-transparent rounded-lg" />
                        <svg className="w-full h-full" viewBox="0 0 100 50">
                            <polyline points="0,30 20,28 40,20 60,22 80,12 100,8" fill="none" stroke="#10b981" strokeWidth="2" />
                        </svg>
                    </div>
                </Card>

                <Card>
                    <div className="text-gray-400 text-sm mb-2">Response Time</div>
                    <div className="text-4xl font-bold text-white mb-4">45ms</div>
                    <div className="relative h-24">
                        <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-purple-500/30 to-transparent rounded-lg" />
                        <svg className="w-full h-full" viewBox="0 0 100 50">
                            <polyline points="0,45 20,42 40,40 60,43 80,38 100,35" fill="none" stroke="#a855f7" strokeWidth="2" />
                        </svg>
                    </div>
                </Card>

                <Card>
                    <div className="text-gray-400 text-sm mb-2">Error Rate</div>
                    <div className="text-4xl font-bold text-white mb-4">0.02%</div>
                    <div className="relative h-24">
                        <div className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-t from-emerald-500/30 to-transparent rounded-lg" />
                        <svg className="w-full h-full" viewBox="0 0 100 50">
                            <polyline points="0,48 20,47 40,49 60,48 80,49 100,48" fill="none" stroke="#10b981" strokeWidth="2" />
                        </svg>
                    </div>
                </Card>
            </div>

            <Card>
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-white">Activity Monitor</h3>
                    <Button variant="secondary" size="sm" icon={<RefreshCw size={16} />}>
                        Refresh
                    </Button>
                </div>
                {/* 🟢 DYNAMIC LOG LIST: MAPS OVER 'logs' STATE */}
                {loading && logs.length === 0 ? (
                    <LoadingState message="Connecting to activity feed..." />
                ) : error ? (
                    <ErrorState message={`Activity feed error: ${error}`} />
                ) : (
                    <div className="bg-[#0d0f14] rounded-lg p-4 font-mono text-sm max-h-96 overflow-auto">
                        <div className="space-y-1">
                            {logs.map((log, index) => (
                                <div 
                                    key={index} 
                                    className={log.risk === 'high' ? 'text-red-400' : log.risk === 'medium' ? 'text-amber-400' : 'text-emerald-400'}
                                >
                                    [{log.timestamp}] {log.status.toUpperCase()}: {log.action} - {log.email}
                                </div>
                            ))}
                            {logs.length === 0 && <div className="text-gray-500">No recent activity.</div>}
                        </div>
                    </div>
                )}
            </Card>
        </div>
    );
};

const CommunicationsPage = () => (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-white">Communications Center</h2>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <h3 className="text-xl font-bold text-white mb-6">Compose Message</h3>
          <div className="space-y-4">
            <div>
              <label className="text-gray-400 text-sm mb-2 block">Recipient Type</label>
              <select className="w-full bg-[#1a1d29] border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#ff6b35]">
                <option>All Customers</option>
                <option>All Providers</option>
                <option>Active Users</option>
                <option>Custom Segment</option>
              </select>
            </div>

            <div>
              <label className="text-gray-400 text-sm mb-2 block">Subject</label>
              <Input placeholder="Enter message subject..." />
            </div>

            <div>
              <label className="text-gray-400 text-sm mb-2 block">Message</label>
              <textarea
                className="w-full bg-[#1a1d29] border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-[#ff6b35] min-h-48 resize-none"
                placeholder="Type your message here..."
              />
            </div>

            <div>
              <label className="text-gray-400 text-sm mb-2 block">Channels</label>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#1a1d29] border border-white/10 rounded-lg p-3 flex items-center gap-3 cursor-pointer hover:border-[#ff6b35] transition-colors">
                  <input type="checkbox" className="w-4 h-4" defaultChecked />
                  <Bell size={18} className="text-[#ff6b35]" />
                  <span className="text-white">Push Notification</span>
                </div>

                <div className="bg-[#1a1d29] border border-white/10 rounded-lg p-3 flex items-center gap-3 cursor-pointer hover:border-[#ff6b35] transition-colors">
                  <input type="checkbox" className="w-4 h-4" defaultChecked />
                  {/* Using imported Play as PlayIcon */}
                  <PlayIcon size={18} className="text-blue-400" />
                  <span className="text-white">Email</span>
                </div>

                <div className="bg-[#1a1d29] border border-white/10 rounded-lg p-3 flex items-center gap-3 cursor-pointer hover:border-[#ff6b35] transition-colors">
                  <input type="checkbox" className="w-4 h-4" />
                  <MessageSquare size={18} className="text-emerald-400" />
                  <span className="text-white">SMS</span>
                </div>

                <div className="bg-[#1a1d29] border border-white/10 rounded-lg p-3 flex items-center gap-3 cursor-pointer hover:border-[#ff6b35] transition-colors">
                  <input type="checkbox" className="w-4 h-4" defaultChecked />
                  <Bell size={18} className="text-purple-400" />
                  <span className="text-white">In-App</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="secondary" className="flex-1">
                Save as Draft
              </Button>
              <Button variant="primary" className="flex-1" icon={<MessageSquare size={18} />}>
                Send Now
              </Button>
            </div>
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <h3 className="text-lg font-bold text-white mb-4">Quick Stats</h3>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400 text-sm">Messages Sent Today</span>
                  <span className="text-white font-semibold">1,247</span>
                </div>
                <div className="h-2 bg-[#1a1d29] rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#ff6b35] to-[#ff8555]" style={{ width: "75%" }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400 text-sm">Open Rate</span>
                  <span className="text-white font-semibold">68%</span>
                </div>
                <div className="h-2 bg-[#1a1d29] rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500" style={{ width: "68%" }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400 text-sm">Click Rate</span>
                  <span className="text-white font-semibold">23%</span>
                </div>
                <div className="h-2 bg-[#1a1d29] rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500" style={{ width: "23%" }} />
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <h3 className="text-lg font-bold text-white mb-4">Recent Campaigns</h3>
            <div className="space-y-3">
              <div className="bg-[#1a1d29] rounded-lg p-3 hover:bg-[#1f2330] transition-colors cursor-pointer">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-medium text-sm">Summer Sale Promotion</span>
                  <Badge variant="success">Sent</Badge>
                </div>
                <div className="text-gray-400 text-xs">5,420 recipients • 72% open rate</div>
              </div>

              <div className="bg-[#1a1d29] rounded-lg p-3 hover:bg-[#1f2330] transition-colors cursor-pointer">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-medium text-sm">New Feature Announcement</span>
                  <Badge variant="success">Sent</Badge>
                </div>
                <div className="text-gray-400 text-xs">3,210 recipients • 65% open rate</div>
              </div>

              <div className="bg-[#1a1d29] rounded-lg p-3 hover:bg-[#1f2330] transition-colors cursor-pointer">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-medium text-sm">Account Security Notice</span>
                  <Badge variant="warning">Scheduled</Badge>
                </div>
                <div className="text-gray-400 text-xs">All users • Tomorrow 9:00 AM</div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
);

const DatabasePage = () => {
    // Accesses users, loading, and error states from the parent component scope.

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold text-white">Database Query Runner</h2>
                <div className="flex gap-3">
                    <Button variant="secondary" icon={<Archive size={18} />}>
                        Saved Queries
                    </Button>
                    <Button variant="secondary" icon={<Clock size={18} />}>
                        History
                    </Button>
                </div>
            </div>

            <Card>
                <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                        <label className="text-gray-400 text-sm">SQL Query Editor</label>
                        <div className="flex gap-2">
                            <Button variant="ghost" size="sm">
                                Format
                            </Button>
                            <Button variant="ghost" size="sm">
                                Clear
                            </Button>
                        </div>
                    </div>
                    <div className="bg-[#0d0f14] rounded-lg p-4 font-mono text-sm">
                        <textarea
                            className="w-full bg-transparent text-white focus:outline-none resize-none min-h-64"
                            placeholder={`-- Enter your SQL query here\nSELECT * FROM users WHERE status = 'active' LIMIT 10;`}
                            defaultValue={`SELECT u.id, u.name, u.email, u.status, COUNT(b.id) as total_bookings
FROM users u
LEFT JOIN bookings b ON u.id = b.user_id
WHERE u.created_at >= '2024-01-01'
GROUP BY u.id
ORDER BY total_bookings DESC
LIMIT 10;`}
                        />
                    </div>
                </div>

                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <input type="checkbox" className="w-4 h-4" />
                        <span className="text-gray-400 text-sm">Read-only mode</span>
                    </div>
                    <Button variant="primary" icon={<PlaySVG size={18} />}>
                        Run Query
                    </Button>
                </div>

                <div className="border-t border-white/10 pt-6">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-lg font-bold text-white">Query Results</h3>
                            {/* 🟢 USE STATE: users.length for row count */}
                            <p className="text-gray-400 text-sm">Executed in 125ms • {users.length} rows returned</p>
                        </div>
                        <Button variant="secondary" size="sm" icon={<Download size={16} />}>
                            Export CSV
                        </Button>
                    </div>
                    
                    {/* 🟢 NEW: Loading/Error Guards */}
                    {loading ? (
                        <LoadingState message="Awaiting query results (Displaying initial user data as sample)..." />
                    ) : error ? (
                        <ErrorState message={`Query Results Error: ${error}`} />
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-white/10">
                                        <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">ID</th>
                                        <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">Name</th>
                                        <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">Email</th>
                                        <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">Status</th>
                                        <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">Total Bookings</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {/* 🟢 USE STATE: users */}
                                    {users.map((user) => (
                                        <tr key={user.id} className="border-b border-white/5">
                                            <td className="py-3 px-4 text-white font-mono">{user.id}</td>
                                            <td className="py-3 px-4 text-white">{user.name}</td>
                                            <td className="py-3 px-4 text-gray-400">{user.email}</td>
                                            <td className="py-3 px-4">
                                                <Badge variant={user.status === "Active" ? "success" : "danger"}>{user.status}</Badge>
                                            </td>
                                            <td className="py-3 px-4 text-white">{user.bookings}</td>
                                        </tr>
                                    ))}
                                    {users.length === 0 && <div className="text-gray-500 text-center py-4">No data available. Run a query or check API status.</div>}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </Card>

            <Card>
                <h3 className="text-lg font-bold text-white mb-4">Saved Queries</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="bg-[#1a1d29] rounded-lg p-4 hover:bg-[#1f2330] transition-colors cursor-pointer">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-white font-medium">Active Users Report</span>
                            <Star size={16} className="text-yellow-400" />
                        </div>
                        <p className="text-gray-400 text-sm">Get all active users with booking counts</p>
                    </div>
                    <div className="bg-[#1a1d29] rounded-lg p-4 hover:bg-[#1f2330] transition-colors cursor-pointer">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-white font-medium">Revenue by Provider</span>
                            <Star size={16} className="text-gray-400" />
                        </div>
                        <p className="text-gray-400 text-sm">Calculate total revenue per provider</p>
                    </div>
                    <div className="bg-[#1a1d29] rounded-lg p-4 hover:bg-[#1f2330] transition-colors cursor-pointer">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-white font-medium">Monthly Booking Trends</span>
                            <Star size={16} className="text-yellow-400" />
                        </div>
                        <p className="text-gray-400 text-sm">Analyze booking patterns by month</p>
                    </div>
                    <div className="bg-[#1a1d29] rounded-lg p-4 hover:bg-[#1f2330] transition-colors cursor-pointer">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-white font-medium">Inactive Users</span>
                            <Star size={16} className="text-gray-400" />
                        </div>
                        <p className="text-gray-400 text-sm">Find users with no bookings in 90 days</p>
                    </div>
                </div>
            </Card>
        </div>
    );
};

const SecurityPage = () => {

    // 🟢 NEW: Loading/Error Guards
    if (loading && logs.length === 0) return <LoadingState message="Fetching security logs..." />;
    
    // Calculate metrics based on filtered logs (this part is correct)
    const highRiskCount = logs.filter(log => log.risk === 'high').length;
    const failedLoginCount = logs.filter(log => log.action === 'Failed Login').length;
    const successfulLoginCount = logs.filter(log => log.action === 'Login' && log.status === 'Success').length;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold text-white">Security Logs</h2>
                <Button variant="secondary" icon={<Download size={18} />}>
                    Export Logs
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="border-red-500/30">
                    <div className="flex items-center gap-3 mb-2">
                        <AlertCircle className="text-red-400" size={24} />
                        <span className="text-white font-semibold">High-Risk Events</span>
                    </div>
                    {/* Metrics use DYNAMIC state counts */}
                    <div className="text-4xl font-bold text-white mb-1">{highRiskCount}</div>
                    <p className="text-gray-400 text-sm">In current dataset</p>
                </Card>

                <Card className="border-amber-500/30">
                    <div className="flex items-center gap-3 mb-2">
                        <AlertCircle className="text-amber-400" size={24} />
                        <span className="text-white font-semibold">Failed Login Attempts</span>
                    </div>
                    <div className="text-4xl font-bold text-white mb-1">{failedLoginCount}</div>
                    <p className="text-gray-400 text-sm">In current dataset</p>
                </Card>

                <Card className="border-emerald-500/30">
                    <div className="flex items-center gap-3 mb-2">
                        <Check className="text-emerald-400" size={24} />
                        <span className="text-white font-semibold">Successful Logins</span>
                    </div>
                    <div className="text-4xl font-bold text-white mb-1">{successfulLoginCount}</div>
                    <p className="text-gray-400 text-sm">In current dataset</p>
                </Card>
            </div>

            <Card>
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <Input placeholder="Search by user, email, or IP..." icon={<Search size={18} />} className="flex-1" />
                    <select className="bg-[#1a1d29] border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#ff6b35]">
                        <option>All Events</option>
                        <option>Login</option>
                        <option>Failed Login</option>
                        <option>Logout</option>
                        <option>Password Reset</option>
                    </select>
                    <select className="bg-[#1a1d29] border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#ff6b35]">
                        <option>All Risk Levels</option>
                        <option>Low</option>
                        <option>Medium</option>
                        <option>High</option>
                    </select>
                </div>

                {error && <ErrorState message={`Failed to load security logs: ${error}`} />}
                
                {loading && logs.length === 0 ? (
                    <LoadingState message="Fetching security logs..." />
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/10">
                                    <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">Timestamp</th>
                                    <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">User</th>
                                    <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">Action</th>
                                    <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">IP Address</th>
                                    <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">Location</th>
                                    <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">Device</th>
                                    <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">Status</th>
                                    <th className="text-left py-3 px-4 text-gray-400 font-medium text-sm">Risk</th>
                                </tr>
                            </thead>
                            <tbody>
                                {/* 🟢 NOW DYNAMIC: Maps over the 'logs' state */}
                                {logs.map((log, index) => (
                                    <tr key={index} className={`border-b border-white/5 ${log.risk === "high" ? "bg-red-500/5" : ""}`}>
                                        <td className="py-3 px-4 text-gray-400 text-sm font-mono">{log.timestamp}</td>
                                        <td className="py-3 px-4">
                                            <div className="text-white text-sm">{log.user}</div>
                                            <div className="text-gray-400 text-xs">{log.email}</div>
                                        </td>
                                        <td className="py-3 px-4">
                                            <Badge variant={log.action.includes("Failed") ? "danger" : "default"}>{log.action}</Badge>
                                        </td>
                                        <td className="py-3 px-4 text-white font-mono text-sm">{log.ip}</td>
                                        <td className="py-3 px-4 text-gray-400 text-sm">{log.location}</td>
                                        <td className="py-3 px-4 text-gray-400 text-sm">{log.device}</td>
                                        <td className="py-3 px-4">
                                            <Badge variant={log.status === "Success" ? "success" : "danger"}>{log.status}</Badge>
                                        </td>
                                        <td className="py-3 px-4">
                                            <Badge variant={log.risk === "low" ? "success" : log.risk === "medium" ? "warning" : "danger"}>{log.risk.toUpperCase()}</Badge>
                                        </td>
                                    </tr>
                                ))}
                                {logs.length === 0 && !loading && <div className="text-gray-500 text-center py-4">No security logs found.</div>}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>
        </div>
    );
};

const SettingsPage = () => (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-white">Settings</h2>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card>
          <nav className="space-y-2">
            {["General", "Payment", "Email Templates", "Policies", "System", "Admin Accounts", "API"].map((item) => (
              <button key={item} className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${item === "General" ? "bg-[#ff6b35] text-white" : "text-gray-400 hover:bg-[#1a1d29] hover:text-white"}`}>
                {item}
              </button>
            ))}
          </nav>
        </Card>

        <Card className="lg:col-span-3">
          <h3 className="text-xl font-bold text-white mb-6">General Settings</h3>
          <div className="space-y-6">
            <div>
              <label className="text-gray-400 text-sm mb-2 block">Platform Name</label>
              <Input defaultValue="Nexa Travel" />
              <p className="text-gray-500 text-xs mt-1">The name displayed across the platform</p>
            </div>

            <div>
              <label className="text-gray-400 text-sm mb-2 block">Platform Logo</label>
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 bg-gradient-to-br from-[#ff6b35] to-[#d4af37] rounded-lg flex items-center justify-center">
                  <span className="text-white text-2xl font-bold">N</span>
                </div>
                <Button variant="secondary" size="sm" icon={<Upload size={16} />}>
                  Upload New Logo
                </Button>
              </div>
            </div>

            <div>
              <label className="text-gray-400 text-sm mb-2 block">Support Email</label>
              <Input type="email" defaultValue="support@nexa.travel" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-gray-400 text-sm mb-2 block">Timezone</label>
                <select className="w-full bg-[#1a1d29] border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#ff6b35]">
                  <option>UTC +5:30 (IST)</option>
                  <option>UTC +0:00 (GMT)</option>
                  <option>UTC -5:00 (EST)</option>
                </select>
              </div>

              <div>
                <label className="text-gray-400 text-sm mb-2 block">Currency</label>
                <select className="w-full bg-[#1a1d29] border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#ff6b35]">
                  <option>USD ($)</option>
                  <option>INR (₹)</option>
                  <option>EUR (€)</option>
                </select>
              </div>
            </div>

            <div className="pt-6 border-t border-white/10">
              <Button variant="primary" icon={<Check size={18} />}>
                Save Changes
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
);


/* ---------------------------
    Detail Modals (Nested inside NexaAdminPortal for scope access)
    --------------------------- */

const UserDetailModal = () => (
    <Modal isOpen={selectedUser !== null} onClose={() => setSelectedUser(null)} title="User Details" size="lg">
      {selectedUser && (
        <div className="space-y-6">
          <div className="flex items-start gap-6">
            <img src={selectedUser.avatar} alt={selectedUser.name} className="w-24 h-24 rounded-full" />
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-white mb-2">{selectedUser.name}</h3>
              <div className="flex items-center gap-3 mb-4">
                <Badge variant={selectedUser.status === "Active" ? "success" : selectedUser.status === "Suspended" ? "warning" : selectedUser.status === "Pending" ? "info" : "danger"}>{selectedUser.status}</Badge>
                <Badge variant={selectedUser.type === "Customer" ? "default" : "info"}>{selectedUser.type}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-gray-400 text-sm mb-1">Email</div>
                  <div className="text-white flex items-center gap-2">
                    <PlayIcon size={16} className="text-gray-400" />
                    {selectedUser.email}
                  </div>
                </div>
                <div>
                  <div className="text-gray-400 text-sm mb-1">Total Bookings</div>
                  <div className="text-white flex items-center gap-2">
                    <Calendar size={16} className="text-gray-400" />
                    {selectedUser.bookings}
                  </div>
                </div>
                <div>
                  <div className="text-gray-400 text-sm mb-1">Joined</div>
                  <div className="text-white flex items-center gap-2">
                    <Clock size={16} className="text-gray-400" />
                    {selectedUser.joined}
                  </div>
                </div>
                <div>
                  <div className="text-gray-400 text-sm mb-1">User ID</div>
                  <div className="text-white">#{selectedUser.id}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 pt-6">
            <div className="flex gap-3">
              <Button variant="primary" icon={<Edit size={18} />}>
                Edit Profile
              </Button>
              <Button variant="secondary" icon={<RefreshCw size={18} />}>
                Reset Password
              </Button>
              {selectedUser.status === "Active" ? (
                <Button variant="warning" icon={<AlertCircle size={18} />}>
                  Suspend Account
                </Button>
              ) : (
                <Button variant="success" icon={<Check size={18} />}>
                  Activate Account
                </Button>
              )}
              {/* ✅ WIRED: DELETE USER */}
              <Button 
                variant="danger" 
                icon={<Trash2 size={18} />} 
                onClick={() => handleDeleteCustomer(selectedUser.id)} 
              >
                Delete User
              </Button>
            </div>
          </div>
        </div>
      )}
    </Modal>
);

// 🛑 MODAL REWRITE: Multi-step registration (Register -> OTP Verify -> Complete)
const AddUserModal = () => {
    const [formData, setFormData] = useState<CreateUserFormData>({
        first_name: '',
        last_name: '',
        username: '',
        email: '',
        password: '',
        user_type: 'Customer', // Default to Customer
        otp: '', // OTP field
    });

    const resetModalState = () => {
        setRegistrationStep('register');
        setRegistrationEmail('');
        setShowAddUserModal(false);
        setFormData({
            first_name: '',
            last_name: '',
            username: '',
            email: '',
            password: '',
            user_type: 'Customer',
            otp: '',
        });
    }

    // ✅ WORKING CHANGE HANDLER
    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ 
            ...prev, 
            [name]: value 
        } as CreateUserFormData));
    };
    
    const handleRegister = (e: MouseEvent) => {
        e.preventDefault();
        // Pass a subset of data relevant for registration
        handleRegistration(formData);
    };

    const handleVerifyOtp = (e: MouseEvent) => {
        e.preventDefault();
        // Pass full form data to mock user creation in the final step
        handleOtpVerification(formData.email, formData.otp, formData);
    };


    const renderStepContent = () => {
        if (registrationStep === 'register') {
            return (
                <form className="space-y-4">
                    <h3 className="text-xl font-semibold text-white">Step 1: Account Details</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <Input name="first_name" placeholder="First Name" value={formData.first_name} onChange={handleChange} />
                        <Input name="last_name" placeholder="Last Name" value={formData.last_name} onChange={handleChange} />
                    </div>
                    <Input name="username" placeholder="Username" icon={<User size={18} />} value={formData.username} onChange={handleChange} />
                    <Input name="email" type="email" placeholder="Email Address" icon={<Mail size={18} />} value={formData.email} onChange={handleChange} />
                    <Input name="password" type="password" placeholder="Password" icon={<Lock size={18} />} value={formData.password} onChange={handleChange} />

                    <div>
                        <label className="text-gray-400 text-sm mb-2 block">User Type</label>
                        <select 
                            name="user_type"
                            onChange={handleChange}
                            value={formData.user_type}
                            className="w-full bg-[#1a1d29] border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[#ff6b35]"
                        >
                            <option value="Customer">Customer</option>
                            <option value="Provider">Provider</option>
                        </select>
                    </div>

                    <div className="flex justify-end pt-4">
                        <Button variant="primary" icon={<ChevronRight size={18} />} onClick={handleRegister}>
                            Register & Get OTP
                        </Button>
                    </div>
                </form>
            );
        }

        if (registrationStep === 'otp') {
            return (
                <form className="space-y-4">
                    <h3 className="text-xl font-semibold text-white">Step 2: Verify OTP</h3>
                    <p className="text-gray-400 text-sm">An OTP has been sent to **{registrationEmail}**. Please enter it below to complete registration.</p>
                    
                    <Input 
                        name="otp" 
                        placeholder="Enter 6-digit OTP" 
                        value={formData.otp} 
                        onChange={handleChange} 
                        maxLength={6}
                        inputMode="numeric"
                        icon={<Lock size={18} />}
                    />
                    
                    <div className="flex justify-between pt-4">
                        <Button variant="secondary" onClick={(e) => { e.preventDefault(); setRegistrationStep('register'); }}>
                            <ChevronDown size={18} className="rotate-90" /> Back
                        </Button>
                        <Button variant="success" icon={<Check size={18} />} onClick={handleVerifyOtp}>
                            Verify & Complete
                        </Button>
                    </div>
                </form>
            );
        }

        if (registrationStep === 'complete') {
            return (
                <div className="text-center space-y-4 py-8">
                    <Check size={48} className="text-emerald-500 mx-auto" />
                    <h3 className="text-2xl font-bold text-white">Registration Complete!</h3>
                    <p className="text-gray-400">The new user (**{registrationEmail}**) has been created with a status of **Pending**. You can now manage their account in the User Management section.</p>
                    <Button variant="primary" onClick={resetModalState} className="mx-auto">
                        Close
                    </Button>
                </div>
            );
        }
    }


    return (
        <Modal 
            isOpen={showAddUserModal} 
            onClose={resetModalState} 
            title={registrationStep === 'complete' ? "Success" : "Add New User"} 
            size="md"
        >
            {renderStepContent()}
            {error && <ErrorState message={error} />}
        </Modal>
    );
};

const ProviderDetailModal = () => (
    <Modal isOpen={selectedProvider !== null} onClose={() => setSelectedProvider(null)} title="Provider Details" size="xl">
      {selectedProvider && (
        <div className="space-y-6">
          <div className="flex items-start gap-6">
            <div className="w-24 h-24 bg-gradient-to-br from-[#ff6b35] to-[#d4af37] rounded-xl flex items-center justify-center text-white text-4xl font-bold">
              {selectedProvider.name.charAt(0)}
            </div>
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-white mb-2">{selectedProvider.name}</h3>
              <p className="text-gray-400 mb-4">{selectedProvider.business}</p>
              <div className="flex items-center gap-3 mb-4">
                <Badge variant={selectedProvider.status === "Approved" ? "success" : "warning"}>{selectedProvider.status}</Badge>
                <div className="flex items-center gap-1">
                  <Star className="text-yellow-400 fill-yellow-400" size={18} />
                  <span className="text-white font-semibold">{selectedProvider.rating}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <Card>
              <h4 className="text-white font-semibold mb-4">Business Information</h4>
              <div className="space-y-3">
                <div>
                  <div className="text-gray-400 text-sm mb-1">License Number</div>
                  <div className="text-white">{selectedProvider.license}</div>
                </div>
                <div>
                  <div className="text-gray-400 text-sm mb-1">Total Bookings</div>
                  <div className="text-white">{selectedProvider.bookings}</div>
                </div>
                <div>
                  <div className="text-gray-400 text-sm mb-1">Documents Submitted</div>
                  <div className="text-white">{selectedProvider.documents} files</div>
                </div>
              </div>
            </Card>

            <Card>
              <h4 className="text-white font-semibold mb-4">Performance Metrics</h4>
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-400 text-sm">On-Time Performance</span>
                    <span className="text-white font-semibold">92%</span>
                  </div>
                  <div className="h-2 bg-[#1a1d29] rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500" style={{ width: "92%" }} />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-400 text-sm">Customer Satisfaction</span>
                    <span className="text-white font-semibold">{selectedProvider.rating}/5.0</span>
                  </div>
                  <div className="h-2 bg-[#1a1d29] rounded-full overflow-hidden">
                    <div className="h-full bg-[#ff6b35]" style={{ width: `${(selectedProvider.rating / 5) * 100}%` }} />
                  </div>
                </div>
              </div>
            </Card>
          </div>

          <div className="border-t border-white/10 pt-6">
            <div className="flex gap-3">
              {selectedProvider.status === "Pending" && (
                <>
                  {/* ✅ WIRED: APPROVE PROVIDER */}
                  <Button 
                    variant="success" 
                    icon={<Check size={18} />} 
                    onClick={() => handleProviderAction(selectedProvider.id, 'approve')}
                  >
                    Approve Provider
                  </Button>
                  {/* ✅ WIRED: REJECT APPLICATION */}
                  <Button 
                    variant="danger" 
                    icon={<X size={18} />} 
                    onClick={() => handleProviderAction(selectedProvider.id, 'reject')}
                  >
                    Reject Application
                  </Button>
                </>
              )}
              <Button variant="primary" icon={<Eye size={18} />}>
                View Documents
              </Button>
              <Button variant="secondary" icon={<Edit size={18} />}>
                Edit Details
              </Button>
            </div>
          </div>
        </div>
      )}
    </Modal>
);

const BookingDetailModal = () => (
    <Modal isOpen={selectedBooking !== null} onClose={() => setSelectedBooking(null)} title="Booking Details" size="lg">
      {selectedBooking && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold text-white mb-2">{selectedBooking.id}</h3>
              <Badge variant={selectedBooking.status === "Confirmed" ? "default" : selectedBooking.status === "Completed" ? "success" : "danger"}>
                {selectedBooking.status}
              </Badge>
            </div>
            <div className={`p-4 rounded-xl ${selectedBooking.type === "flight" ? "bg-blue-500/20" : selectedBooking.type === "train" ? "bg-purple-500/20" : "bg-amber-500/20"}`}>
              {selectedBooking.type === "flight" ? <Plane size={32} className="text-blue-400" /> : selectedBooking.type === "train" ? <Train size={32} className="text-purple-400" /> : <Bus size={32} className="text-amber-400" />}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <Card>
              <h4 className="text-white font-semibold mb-4">Customer Information</h4>
              <div className="space-y-3">
                <div>
                  <div className="text-gray-400 text-sm mb-1">Name</div>
                  <div className="text-white">{selectedBooking.customer}</div>
                </div>
                <div>
                  <div className="text-gray-400 text-sm mb-1">Contact</div>
                  <div className="text-white">john@example.com</div>
                </div>
              </div>
            </Card>

            <Card>
              <h4 className="text-white font-semibold mb-4">Travel Details</h4>
              <div className="space-y-3">
                <div>
                  <div className="text-gray-400 text-sm mb-1">Route</div>
                  <div className="text-white flex items-center gap-2">{selectedBooking.route}</div>
                </div>
                <div>
                  <div className="text-gray-400 text-sm mb-1">Date & Time</div>
                  <div className="text-white">
                    {selectedBooking.date} at {selectedBooking.time}
                  </div>
                </div>
              </div>
            </Card>
          </div>

          <Card>
            <h4 className="text-white font-semibold mb-4">Payment Information</h4>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-gray-400 text-sm mb-1">Total Amount</div>
                <div className="text-3xl font-bold text-white">${selectedBooking.amount}</div>
              </div>
              <Badge variant="success">Paid</Badge>
            </div>
          </Card>

          <div className="border-t border-white/10 pt-6">
            <div className="flex gap-3">
              <Button variant="primary" icon={<Eye size={18} />}>
                View Full Details
              </Button>
              <Button variant="secondary" icon={<Download size={18} />}>
                Download Receipt
              </Button>
              {selectedBooking.status === "Confirmed" && (
                <Button 
                    variant="danger" 
                    icon={<X size={18} />} 
                    onClick={() => handleCancelBooking(selectedBooking.id)} // ⬅️ THIS LINE IS NOW WIRED
                >
                  Cancel Booking
                </Button>
              )}
            </div>
          </div>
        </div>
      )}  
    </Modal>
);

// Final render function to switch between pages
  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <DashboardPage />;
      case "users":
        return <UsersPage />;
      case "providers":
        return <ProvidersPage />;
      case "bookings":
        return <BookingsPage />;
      case "financial":
        return <FinancialPage />;
      case "analytics":
        return <AnalyticsPage />;
      case "monitoring":
        return <MonitoringPage />;
      case "communications":
        return <CommunicationsPage />;
      case "database":
        return <DatabasePage />;
      case "security":
        return <SecurityPage />;
      case "settings":
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="min-h-screen bg-[#1a1d29] text-white">
    {/* Top Navigation */}
    <div className="fixed top-0 left-0 right-0 h-16 bg-[#252936] border-b border-white/10 z-40 flex items-center px-6">
        
        {/* Logo and Menu Toggle */}
        <div className="flex items-center gap-4">
            <button className="lg:hidden" onClick={() => setSidebarOpen((s) => !s)}>
                <Menu size={24} />
            </button>
            <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-gradient-to-br from-[#ff6b35] to-[#d4af37] rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-xl">N</span>
                </div>
                <span className="text-xl font-bold">Nexa</span>
            </div>
        </div>

        {/* Search Bar (Center) */}
        <div className="flex-1 max-w-2xl mx-auto px-8">
            {/* Assuming Input component is defined outside */}
            <Input 
                placeholder="Search users, bookings, providers..." 
                icon={<Search size={18} />} 
                value={searchQuery} 
                onChange={(e) => setSearchQuery((e.target as HTMLInputElement).value)} 
            />
        </div>

        {/* 🟢 Authentication and Notification Area (MODIFIED BLOCK) */}
        <div className="flex items-center gap-4">
            
            {/* Notification Button */}
            <button className="relative p-2 hover:bg-white/5 rounded-lg transition-colors" onClick={() => setShowNotifications((s) => !s)}>
                <Bell size={20} />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>

            {/* ✅ CONDITIONAL AUTHENTICATION BUTTON */}
            {authToken ? (
                <Button 
                    variant="secondary" 
                    icon={<Shield size={18} />} 
                    onClick={handleLogout} // Calls the handler to clear the token
                >
                    Logout
                </Button>
            ) : (
                <Button 
                    variant="primary" 
                    icon={<Users size={18} />} 
                    // Calls the mock login handler for testing the dynamic flow
                    onClick={() => executeLogin('admin@nexa.com', 'password')} 
                > 
                    Login
                </Button>
            )}
        </div>
    </div>

      {/* Sidebar */}
      <div className={`fixed top-16 left-0 bottom-0 w-64 bg-[#252936] border-r border-white/10 z-30 transition-transform ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}>
        <nav className="p-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentPage(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  currentPage === item.id ? "bg-gradient-to-r from-[#ff6b35] to-[#ff8555] text-white shadow-lg shadow-orange-500/20" : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Content */}
      <div className={`pt-16 transition-all ${sidebarOpen ? "lg:pl-64" : ""}`}>
        <div className="p-8">{renderPage()}</div>
      </div>

      {/* Modals */}
      <UserDetailModal />
      <ProviderDetailModal />
      <BookingDetailModal />
      <AddUserModal />


      {/* Notification Dropdown */}
      {showNotifications && (
        <div className="fixed top-20 right-6 w-96 bg-[#252936] border border-white/10 rounded-xl shadow-2xl z-50">
          <div className="p-4 border-b border-white/10">
            <h3 className="text-lg font-bold text-white">Notifications</h3>
          </div>
          <div className="max-h-96 overflow-auto">
            <div className="p-4 hover:bg-white/5 transition-colors cursor-pointer border-b border-white/5">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-blue-400 rounded-full mt-2" />
                <div className="flex-1">
                  <div className="text-white font-medium mb-1">New booking received</div>
                  <div className="text-gray-400 text-sm">John Smith booked a flight to London</div>
                  <div className="text-gray-500 text-xs mt-1">2 minutes ago</div>
                </div>
              </div>
            </div>

            <div className="p-4 hover:bg-white/5 transition-colors cursor-pointer border-b border-white/5">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-emerald-400 rounded-full mt-2" />
                <div className="flex-1">
                  <div className="text-white font-medium mb-1">Provider approved</div>
                  <div className="text-gray-400 text-sm">FastTrack Railways has been approved</div>
                  <div className="text-gray-500 text-xs mt-1">15 minutes ago</div>
                </div>
              </div>
            </div>

            <div className="p-4 hover:bg-white/5 transition-colors cursor-pointer">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-amber-400 rounded-full mt-2" />
                <div className="flex-1">
                  <div className="text-white font-medium mb-1">System alert</div>
                  <div className="text-gray-400 text-sm">High memory usage detected</div>
                  <div className="text-gray-500 text-xs mt-1">1 hour ago</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


export default NexaAdminPortal;
