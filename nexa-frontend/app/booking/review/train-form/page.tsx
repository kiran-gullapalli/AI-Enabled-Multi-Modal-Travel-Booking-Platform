"use client";   

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, ChevronUp, Train, MapPin, Clock, Users, Shield, Star, Plus, Trash2, Edit3, Check, X, Tag, Sparkles, Info, ArrowRight, UserPlus, Phone } from 'lucide-react';
import { Navbar } from '@/components/shared/navbar';
import { useSearchParams, useRouter } from 'next/navigation';
import { getAuthFromStorage } from '@/utils/authStorage';

const defaultTrainService = {
  train_name: "Rajdhani Express",
  train_number: "12301",
  route: {
    source: "New Delhi",
    destination: "Mumbai Central",
    distance_km: 1384,
    estimated_duration: "16h 35m"
  },
  departure_time: "2025-10-25T16:30:00",
  arrival_time: "2025-10-26T09:05:00",
  vehicle: {
    amenities: ["WiFi", "Charging Points", "AC", "Meals", "Entertainment", "Blankets"]
  },
  policy: {
    cancellation_window: 24,
    cancellation_fee: "200.00",
    reschedule_allowed: true,
    reschedule_fee: "150.00",
    no_show_penalty: "500.00"
  },
  base_price: "1500.00",
  sleeper_price: "800.00",
  third_ac_price: "1500.00",
  second_ac_price: "2200.00"
};

const offers = [
  { code: "FIRST50", discount: "50% off up to ₹500", description: "For first time users" },
  { code: "TRAIN20", discount: "20% off up to ₹300", description: "Valid on all train bookings" },
  { code: "WEEKEND", discount: "15% off up to ₹250", description: "Weekend special offer" }
];

const countries = ["India", "United States", "United Kingdom", "Canada", "Australia", "Singapore", "UAE", "Other"];

// Mock user profile presets
const userPresets = [
  { firstName: "Rajesh", lastName: "Kumar", age: "32", gender: "Male", nationality: "India" },
  { firstName: "Priya", lastName: "Sharma", age: "28", gender: "Female", nationality: "India" },
  { firstName: "Amit", lastName: "Patel", age: "45", gender: "Male", nationality: "India" }
];

const Card = ({ children, className = "" }) => (
  <div className={`bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-200/50 ${className}`}>
    {children}
  </div>
);

const CollapsibleCard = ({ title, icon: Icon, children, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  
  return (
    <Card className="mb-5 overflow-hidden transition-all duration-300 hover:shadow-md">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-7 py-5 flex items-center justify-between hover:bg-gray-50/50 transition-all duration-200"
      >
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-white border-2 border-gray-200 flex items-center justify-center shadow-sm">
            <Icon className="w-5 h-5 text-gray-900" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800 tracking-tight">{title}</h3>
        </div>
        <div className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
          <ChevronDown className="w-5 h-5 text-gray-400" />
        </div>
      </button>
      <div className={`transition-all duration-300 ${isOpen ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'} overflow-hidden`}>
        <div className="px-7 pb-6">{children}</div>
      </div>
    </Card>
  );
};

const Alert = ({ message, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm">
    <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full animate-in fade-in zoom-in duration-300">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
          <Info className="w-6 h-6 text-amber-600" />
        </div>
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Incomplete Information</h3>
          <p className="text-gray-600 leading-relaxed">{message}</p>
        </div>
      </div>
      <button
        onClick={onClose}
        className="mt-6 w-full py-3 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-colors"
      >
        Got it
      </button>
    </div>
  </div>
);

export default function TrainBookingPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const serviceId = searchParams.get('service_id');
  
  const [trainService, setTrainService] = useState(defaultTrainService);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [travellers, setTravellers] = useState([{
    firstName: '',
    lastName: '',
    age: '',
    gender: '',
    nationality: 'India',
    saved: false
  }]);
  const [selectedClass, setSelectedClass] = useState('third_ac');
  const [contactDetails, setContactDetails] = useState({ mobile: '', email: '' });
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [alertMessage, setAlertMessage] = useState('');
  const [showPresets, setShowPresets] = useState({});
  const inputRefs = useRef({});

  // Fetch train service data
  useEffect(() => {
    if (!serviceId) {
      setLoading(false);
      return;
    }

    const fetchServiceData = async () => {
      try {
        const auth = getAuthFromStorage();
        if (!auth || !auth.token) {
          setError('Authentication required');
          setLoading(false);
          return;
        }

        const response = await fetch(`http://127.0.0.1:8000/services/train-services/${serviceId}/`, {
          method: 'GET',
          headers: {
            'accept': 'application/json',
            'Authorization': `Token ${auth.token}`,
            'X-CSRFTOKEN': '0FOGM80CL1PfbBkg3gLiudCBv3A2Bhsi'
          }
        });

        if (!response.ok) {
          throw new Error('Failed to fetch service data');
        }

        const data = await response.json();
        
        // Map API response to trainService structure
        // Handle source and destination which might be objects with name property
        const getLocationName = (location: any) => {
          if (!location) return "N/A";
          if (typeof location === 'string') return location;
          return location.name || location.city || "N/A";
        };
        
        setTrainService({
          train_name: data.train_name || "Train Service",
          train_number: data.train_number || "N/A",
          route: {
            source: getLocationName(data.route?.source),
            destination: getLocationName(data.route?.destination),
            distance_km: data.route?.distance_km || 0,
            estimated_duration: data.route?.estimated_duration || "N/A"
          },
          departure_time: data.departure_time || new Date().toISOString(),
          arrival_time: data.arrival_time || new Date().toISOString(),
          vehicle: {
            amenities: data.vehicle?.amenities || []
          },
          policy: {
            cancellation_window: data.policy?.cancellation_window || 24,
            cancellation_fee: data.policy?.cancellation_fee || "0.00",
            reschedule_allowed: data.policy?.reschedule_allowed || false,
            reschedule_fee: data.policy?.reschedule_fee || "0.00",
            no_show_penalty: data.policy?.no_show_penalty || "0.00"
          },
          base_price: data.base_price || "0.00",
          sleeper_price: data.sleeper_price || "0.00",
          third_ac_price: data.third_ac_price || "0.00",
          second_ac_price: data.second_ac_price || "0.00"
        });
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching service data:', err);
        setError(err.message);
        setLoading(false);
      }
    };

    fetchServiceData();
  }, [serviceId]);

  const addTraveller = () => {
    if (travellers.length < 6) {
      setTravellers([...travellers, { firstName: '', lastName: '', age: '', gender: '', nationality: 'India', saved: false }]);
    }
  };

  const removeTraveller = (index) => {
    if (travellers.length > 1) {
      setTravellers(travellers.filter((_, i) => i !== index));
    }
  };

  const updateTraveller = (index, field, value) => {
    const updated = [...travellers];
    updated[index][field] = value;
    updated[index].saved = false;
    setTravellers(updated);
  };

  const applyPreset = (index, preset) => {
    const updated = [...travellers];
    updated[index] = { ...preset, saved: true };
    setTravellers(updated);
    setShowPresets({ ...showPresets, [index]: false });
  };

  const saveTraveller = (index) => {
    const t = travellers[index];
    if (t.firstName && t.lastName && t.age && t.gender && t.nationality) {
      const updated = [...travellers];
      updated[index].saved = true;
      setTravellers(updated);
    }
  };

  const clearTraveller = (index) => {
    const updated = [...travellers];
    updated[index] = { firstName: '', lastName: '', age: '', gender: '', nationality: 'India', saved: false };
    setTravellers(updated);
  };

  const editTraveller = (index) => {
    const updated = [...travellers];
    updated[index].saved = false;
    setTravellers(updated);
  };

  const handleKeyDown = (e, index, field) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const t = travellers[index];
      const fieldOrder = ['firstName', 'lastName', 'age', 'gender', 'nationality'];
      const currentIndex = fieldOrder.indexOf(field);
      
      const isValid = t[field] && t[field].toString().trim() !== '';
      
      if (isValid && currentIndex < fieldOrder.length - 1) {
        const nextField = fieldOrder[currentIndex + 1];
        const nextInput = inputRefs.current[`${index}-${nextField}`];
        if (nextInput) {
          nextInput.focus();
        }
      } else if (isValid && currentIndex === fieldOrder.length - 1) {
        e.target.blur();
      }
    }
  };

  const handleMobileChange = (value) => {
    const digits = value.replace(/\D/g, '');
    if (digits.length <= 10) {
      setContactDetails({...contactDetails, mobile: digits});
    }
  };

  const getClassPrice = () => {
    const prices = {
      sleeper: parseFloat(trainService.sleeper_price),
      third_ac: parseFloat(trainService.third_ac_price),
      second_ac: parseFloat(trainService.second_ac_price),
      first_ac: parseFloat(trainService.base_price)
    };
    return prices[selectedClass] || 0;
  };

  const calculateTotal = () => {
    const baseTotal = getClassPrice() * travellers.length;
    if (appliedPromo) {
      const discount = baseTotal * 0.2;
      return baseTotal - Math.min(discount, 300);
    }
    return baseTotal;
  };

  const applyPromo = (code) => {
    const promo = offers.find(o => o.code === code);
    if (promo) {
      setAppliedPromo(promo);
      setPromoCode('');
    }
  };

  const validateAndProceed = () => {
    for (let i = 0; i < travellers.length; i++) {
      const t = travellers[i];
      if (!t.firstName || !t.lastName) {
        setAlertMessage(`Please complete all details for Traveller ${i + 1}. Name fields are required.`);
        return;
      }
      if (!t.age || parseInt(t.age) < 1 || parseInt(t.age) > 120) {
        setAlertMessage(`Please enter a valid age for Traveller ${i + 1}.`);
        return;
      }
      if (!t.gender) {
        setAlertMessage(`Please select gender for Traveller ${i + 1}.`);
        return;
      }
      if (!t.nationality) {
        setAlertMessage(`Please select nationality for Traveller ${i + 1}.`);
        return;
      }
    }
    
    if (!contactDetails.mobile || contactDetails.mobile.length !== 10) {
      setAlertMessage('Please enter a valid 10-digit mobile number.');
      return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!contactDetails.email || !emailRegex.test(contactDetails.email)) {
      setAlertMessage('Please enter a valid email address.');
      return;
    }
    
    // Navigate to payment with all booking details
    const bookingData: Record<string, string> = {
      service_id: serviceId || '',
      travellers: JSON.stringify(travellers),
      selectedClass,
      contactDetails: JSON.stringify(contactDetails),
      totalAmount: calculateTotal().toFixed(2)
    };
    
    if (appliedPromo) {
      bookingData.appliedPromo = JSON.stringify(appliedPromo);
    }
    
    const params = new URLSearchParams(bookingData);
    router.push(`/booking/payment?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-stone-50">
      <Navbar />
      
      {loading && (
        <div className="py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto text-center">
            <div className="text-gray-600">Loading service details...</div>
          </div>
        </div>
      )}
      
      {error && (
        <div className="py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto text-center">
            <div className="text-red-600">Error: {error}</div>
          </div>
        </div>
      )}
      
      {!loading && !error && (
      <div className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column */}
            <div className="lg:col-span-2 space-y-5">
              {/* Journey Details */}
              <Card className="p-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-slate-100/50 to-transparent rounded-full -mr-32 -mt-32"></div>
                <div className="relative">
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-950 flex items-center justify-center shadow-lg">
                        <Train className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <h2 className="text-3xl font-bold text-gray-900 tracking-tight">{trainService.train_name}</h2>
                        <p className="text-gray-500 text-sm mt-1">#{trainService.train_number}</p>
                      </div>
                    </div>
                    <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-full">
                      <Clock className="w-4 h-4 text-slate-600" />
                      <span className="text-sm font-medium text-slate-700">{trainService.route.estimated_duration}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="group">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center flex-shrink-0 group-hover:bg-emerald-100 transition-colors">
                          <MapPin className="w-6 h-6 text-emerald-600" />
                        </div>
                        <div>
                          <p className="text-xs uppercase tracking-wider text-gray-500 mb-2 font-medium">Departure</p>
                          <p className="font-bold text-gray-900 text-xl mb-1">{trainService.route.source}</p>
                          <p className="text-gray-600 text-sm">{new Date(trainService.departure_time).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</p>
                        </div>
                      </div>
                    </div>

                    <div className="group">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-xl bg-rose-50 flex items-center justify-center flex-shrink-0 group-hover:bg-rose-100 transition-colors">
                          <MapPin className="w-6 h-6 text-rose-600" />
                        </div>
                        <div>
                          <p className="text-xs uppercase tracking-wider text-gray-500 mb-2 font-medium">Arrival</p>
                          <p className="font-bold text-gray-900 text-xl mb-1">{trainService.route.destination}</p>
                          <p className="text-gray-600 text-sm">{new Date(trainService.arrival_time).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-gray-200 flex items-center justify-between">
                    <span className="text-gray-600 text-sm">Total Distance</span>
                    <span className="font-semibold text-gray-900">{trainService.route.distance_km} kilometers</span>
                  </div>
                </div>
              </Card>

              {/* Amenities */}
              <CollapsibleCard title="Onboard Amenities" icon={Sparkles}>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-4">
                  {(Array.isArray(trainService.vehicle.amenities) ? trainService.vehicle.amenities : []).map((amenity, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100/50 border border-gray-200/50 hover:border-gray-300 transition-all">
                      <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow-sm">
                        <Check className="w-4 h-4 text-slate-600" />
                      </div>
                      <span className="text-sm font-medium text-gray-700">{amenity}</span>
                    </div>
                  ))}
                </div>
              </CollapsibleCard>

              {/* Policies */}
              <CollapsibleCard title="Booking Policies" icon={Shield}>
                <div className="space-y-3 mt-4">
                  <div className="flex justify-between items-center p-5 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100/50 border border-gray-200/50">
                    <div>
                      <p className="font-semibold text-gray-900 mb-1">Cancellation Fee</p>
                      <p className="text-sm text-gray-600">Within {trainService.policy.cancellation_window}h of departure</p>
                    </div>
                    <span className="text-xl font-bold text-gray-900">₹{trainService.policy.cancellation_fee}</span>
                  </div>
                  <div className="flex justify-between items-center p-5 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100/50 border border-gray-200/50">
                    <div>
                      <p className="font-semibold text-gray-900 mb-1">Reschedule Fee</p>
                      <p className="text-sm text-gray-600">{trainService.policy.reschedule_allowed ? 'Modification allowed' : 'Not permitted'}</p>
                    </div>
                    <span className="text-xl font-bold text-gray-900">₹{trainService.policy.reschedule_fee}</span>
                  </div>
                  <div className="flex justify-between items-center p-5 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100/50 border border-gray-200/50">
                    <div>
                      <p className="font-semibold text-gray-900 mb-1">No-Show Penalty</p>
                      <p className="text-sm text-gray-600">If you miss your train</p>
                    </div>
                    <span className="text-xl font-bold text-gray-900">₹{trainService.policy.no_show_penalty}</span>
                  </div>
                </div>
              </CollapsibleCard>

              {/* Ratings */}
              <CollapsibleCard title="Passenger Reviews" icon={Star}>
                <div className="flex items-start gap-8 mt-4">
                  <div className="text-center">
                    <div className="text-5xl font-bold text-gray-900 mb-2">4.5</div>
                    <div className="flex gap-1 justify-center mb-2">
                      {[1,2,3,4,5].map(i => <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />)}
                    </div>
                    <p className="text-sm text-gray-500">1,234 reviews</p>
                  </div>
                  <div className="flex-1 space-y-2">
                    {[5,4,3,2,1].map(rating => (
                      <div key={rating} className="flex items-center gap-3">
                        <span className="text-sm font-medium w-3 text-gray-600">{rating}</span>
                        <div className="flex-1 h-2.5 bg-gray-200 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full" style={{width: `${rating * 18}%`}}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CollapsibleCard>

              {/* Travellers */}
              <Card className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl bg-white border-2 border-gray-200 flex items-center justify-center shadow-sm">
                      <Users className="w-5 h-5 text-gray-900" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-800">Traveller Information</h3>
                  </div>
                  <button
                    onClick={addTraveller}
                    disabled={travellers.length >= 6}
                    className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl hover:bg-slate-800 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all font-medium text-sm shadow-sm"
                  >
                    <Plus className="w-4 h-4" />
                    Add Traveller
                  </button>
                </div>

                {travellers.map((traveller, idx) => (
                  <div key={idx} className="mb-5">
                    {traveller.saved ? (
                      <div className="p-5 border-2 border-gray-200 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100/50 flex items-center justify-between hover:border-gray-300 transition-all">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center">
                            <Check className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{traveller.firstName} {traveller.lastName}</p>
                            <p className="text-sm text-gray-600">{traveller.age} years • {traveller.gender}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => editTraveller(idx)}
                            className="p-2 hover:bg-gray-200 rounded-lg transition-colors text-gray-600"
                            title="Edit"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => clearTraveller(idx)}
                            className="p-2 hover:bg-gray-200 rounded-lg transition-colors text-gray-600"
                            title="Clear"
                          >
                            <X className="w-4 h-4" />
                          </button>
                          {travellers.length > 1 && (
                            <button
                              onClick={() => removeTraveller(idx)}
                              className="p-2 hover:bg-red-100 rounded-lg transition-colors text-red-600"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="p-6 border-2 border-gray-200 rounded-xl bg-white">
                        <div className="flex items-center justify-between mb-5">
                          <h4 className="font-semibold text-gray-900 text-lg">Traveller {idx + 1}</h4>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setShowPresets({ ...showPresets, [idx]: !showPresets[idx] })}
                              className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors text-slate-700 text-sm font-medium"
                            >
                              <UserPlus className="w-4 h-4" />
                              Quick Fill
                            </button>
                            <button
                              onClick={() => clearTraveller(idx)}
                              className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600"
                              title="Clear"
                            >
                              <X className="w-4 h-4" />
                            </button>
                            {travellers.length > 1 && (
                              <button
                                onClick={() => removeTraveller(idx)}
                                className="p-2 hover:bg-red-100 rounded-lg transition-colors text-red-600"
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>

                        {showPresets[idx] && (
                          <div className="mb-5 p-4 bg-slate-50 rounded-xl border border-slate-200">
                            <p className="text-sm font-medium text-gray-700 mb-3">Select from your saved profiles:</p>
                            <div className="space-y-2">
                              {userPresets.map((preset, pIdx) => (
                                <button
                                  key={pIdx}
                                  onClick={() => applyPreset(idx, preset)}
                                  className="w-full text-left p-3 bg-white hover:bg-slate-100 rounded-lg border border-gray-200 hover:border-slate-300 transition-all flex items-center justify-between"
                                >
                                  <div>
                                    <p className="font-semibold text-gray-900">{preset.firstName} {preset.lastName}</p>
                                    <p className="text-sm text-gray-600">{preset.age} years • {preset.gender}</p>
                                  </div>
                                  <ArrowRight className="w-4 h-4 text-gray-400" />
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <input
                            ref={el => inputRefs.current[`${idx}-firstName`] = el}
                            type="text"
                            placeholder="First Name"
                            value={traveller.firstName}
                            onChange={(e) => updateTraveller(idx, 'firstName', e.target.value)}
                            onKeyDown={(e) => handleKeyDown(e, idx, 'firstName')}
                            className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-slate-500 focus:border-slate-500 outline-none transition-all"
                          />
                          <input
                            ref={el => inputRefs.current[`${idx}-lastName`] = el}
                            type="text"
                            placeholder="Last Name"
                            value={traveller.lastName}
                            onChange={(e) => updateTraveller(idx, 'lastName', e.target.value)}
                            onKeyDown={(e) => handleKeyDown(e, idx, 'lastName')}
                            className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-slate-500 focus:border-slate-500 outline-none transition-all"
                          />
                          <input
                            ref={el => inputRefs.current[`${idx}-age`] = el}
                            type="number"
                            placeholder="Age"
                            value={traveller.age}
                            onChange={(e) => updateTraveller(idx, 'age', e.target.value)}
                            onKeyDown={(e) => handleKeyDown(e, idx, 'age')}
                            className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-slate-500 focus:border-slate-500 outline-none transition-all"
                          />
                          <select
                            ref={el => inputRefs.current[`${idx}-gender`] = el}
                            value={traveller.gender}
                            onChange={(e) => updateTraveller(idx, 'gender', e.target.value)}
                            onKeyDown={(e) => handleKeyDown(e, idx, 'gender')}
                            className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-slate-500 focus:border-slate-500 outline-none bg-white transition-all"
                          >
                            <option value="">Select Gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                          </select>
                          <select
                            ref={el => inputRefs.current[`${idx}-nationality`] = el}
                            value={traveller.nationality}
                            onChange={(e) => updateTraveller(idx, 'nationality', e.target.value)}
                            onKeyDown={(e) => handleKeyDown(e, idx, 'nationality')}
                            className="px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-slate-500 focus:border-slate-500 outline-none bg-white md:col-span-2 transition-all"
                          >
                            {countries.map(country => (
                              <option key={country} value={country}>{country}</option>
                            ))}
                          </select>
                        </div>
                        <button
                          onClick={() => saveTraveller(idx)}
                          className="w-full py-3 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-colors"
                        >
                          Save Traveller
                        </button>
                      </div>
                    )}
                  </div>
                ))}

                <div className="mt-8 pt-6 border-t-2 border-gray-200">
                  <h4 className="font-semibold text-gray-900 mb-4 text-lg">Select Class</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      { value: 'sleeper', label: 'Sleeper', price: trainService.sleeper_price },
                      { value: 'third_ac', label: '3rd AC', price: trainService.third_ac_price },
                      { value: 'second_ac', label: '2nd AC', price: trainService.second_ac_price },
                      { value: 'first_ac', label: '1st AC', price: trainService.base_price }
                    ].map(cls => (
                      <button
                        key={cls.value}
                        onClick={() => setSelectedClass(cls.value)}
                        className={`p-5 rounded-xl border-2 transition-all ${
                          selectedClass === cls.value
                            ? 'border-slate-900 bg-slate-50 shadow-md'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <p className="font-bold text-gray-900 mb-1">{cls.label}</p>
                        <p className="text-sm text-gray-600">₹{cls.price}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </Card>

              {/* Contact Details */}
              <Card className="p-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-11 h-11 rounded-xl bg-white border-2 border-gray-200 flex items-center justify-center shadow-sm">
                    <Phone className="w-5 h-5 text-gray-900" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900">Contact Information</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Mobile Number</label>
                    <div className="flex items-center border-2 border-gray-200 rounded-xl focus-within:ring-2 focus-within:ring-slate-500 focus-within:border-slate-500 transition-all overflow-hidden">
                      <span className="px-4 py-3 bg-gray-100 text-gray-700 font-medium border-r-2 border-gray-200">+91</span>
                      <input
                        type="tel"
                        placeholder="10-digit number"
                        value={contactDetails.mobile}
                        onChange={(e) => handleMobileChange(e.target.value)}
                        className="flex-1 px-4 py-3 outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                    <input
                      type="email"
                      placeholder="your@email.com"
                      value={contactDetails.email}
                      onChange={(e) => setContactDetails({...contactDetails, email: e.target.value})}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-slate-500 focus:border-slate-500 outline-none transition-all"
                    />
                  </div>
                </div>
              </Card>
            </div>

            {/* Right Column - Fare Summary */}
            <div className="lg:col-span-1">
              <div className="sticky top-6">
                <Card className="p-7">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-white border-2 border-gray-200 flex items-center justify-center shadow-sm">
                      <Tag className="w-5 h-5 text-gray-900" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900">Fare Summary</h3>
                  </div>
                  
                  <div className="space-y-4 mb-6 pb-6 border-b-2 border-gray-200">
                    <div className="flex justify-between text-gray-700">
                      <span className="text-sm">Base Fare ({travellers.length} {travellers.length === 1 ? 'traveller' : 'travellers'})</span>
                      <span className="font-semibold">₹{(getClassPrice() * travellers.length).toFixed(2)}</span>
                    </div>
                    {appliedPromo && (
                      <div className="flex justify-between text-emerald-600">
                        <span className="text-sm">Discount ({appliedPromo.code})</span>
                        <span className="font-semibold">-₹{(getClassPrice() * travellers.length - calculateTotal()).toFixed(2)}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between items-center mb-6">
                    <span className="text-lg font-semibold text-gray-900">Total Amount</span>
                    <span className="text-3xl font-bold text-slate-900">₹{calculateTotal().toFixed(2)}</span>
                  </div>

                  <button 
                    onClick={validateAndProceed}
                    className="w-full py-4 bg-gradient-to-r from-slate-800 to-slate-950 text-white rounded-xl font-semibold hover:from-slate-700 hover:to-slate-900 transition-all shadow-lg shadow-slate-900/30 flex items-center justify-center gap-2"
                  >
                    Proceed to Payment
                    <ArrowRight className="w-5 h-5" />
                  </button>

                  <div className="mt-8 pt-6 border-t-2 border-gray-200">
                    <div className="flex items-center gap-2 mb-4">
                      <Tag className="w-5 h-5 text-gray-600" />
                      <h4 className="font-semibold text-gray-900">Apply Promo Code</h4>
                    </div>
                    
                    <div className="flex gap-2 mb-4">
                      <input
                        type="text"
                        placeholder="Enter code"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                        className="flex-1 px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-slate-500 focus:border-slate-500 outline-none transition-all"
                      />
                      <button
                        onClick={() => applyPromo(promoCode)}
                        className="px-6 py-2.5 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-colors font-medium"
                      >
                        Apply
                      </button>
                    </div>

                    {appliedPromo && (
                      <div className="mb-4 p-3 bg-emerald-50 border-2 border-emerald-200 rounded-xl">
                        <p className="text-sm font-medium text-emerald-800 flex items-center gap-2">
                          <Check className="w-4 h-4" />
                          {appliedPromo.code} applied successfully!
                        </p>
                      </div>
                    )}

                    <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                      <p className="text-xs uppercase tracking-wider text-gray-500 mb-3 font-medium">Available Offers</p>
                      {offers.map((offer, idx) => (
                        <button
                          key={idx}
                          onClick={() => applyPromo(offer.code)}
                          className="w-full text-left p-4 rounded-xl border-2 border-gray-200 hover:border-slate-300 hover:bg-slate-50 transition-all"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-mono font-bold text-slate-900 text-sm">{offer.code}</span>
                            <span className="text-xs text-slate-600 font-medium">Tap to apply</span>
                          </div>
                          <p className="text-sm font-semibold text-gray-900 mb-1">{offer.discount}</p>
                          <p className="text-xs text-gray-600">{offer.description}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>
      )}

      {alertMessage && <Alert message={alertMessage} onClose={() => setAlertMessage('')} />}
    </div>
  );
}