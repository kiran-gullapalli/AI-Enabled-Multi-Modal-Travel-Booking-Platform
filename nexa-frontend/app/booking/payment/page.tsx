"use client";

import React, { useState, useEffect } from 'react';
import { Check, ChevronDown, ChevronRight, Plane, Clock, CreditCard, Wallet, Building2, Smartphone, QrCode, Star, Shield, Info, X } from 'lucide-react';
import { Navbar } from '@/components/shared/navbar';
import { useSearchParams, useRouter } from 'next/navigation';
import { getAuthFromStorage } from '@/utils/authStorage';

// Types
interface Passenger {
  name: string;
  age: number;
  gender: string;
  nationality: string;
  seat_no?: string;
}

interface Station {
  station_id: string;
  name: string;
  code: string;
  city: string;
  state: string;
}

interface FlightService {
  service_id: string;
  route: {
    source: Station;
    destination: Station;
  };
  flight_number: string;
  airline_name: string;
  aircraft_model: string;
  departure_time: string;
  arrival_time: string;
  num_rows_business: number;
  num_columns_business: number;
  num_rows_premium: number;
  num_columns_premium: number;
  num_rows_economy: number;
  num_columns_economy: number;
  base_price: string;
  business_price: string;
  premium_price: string | null;
  economy_price: string;
  seats: any[];
  policy: {
    cancellation_fee: string;
    reschedule_fee: string;
    no_cancellation_fee_markup: string | null;
    no_reschedule_fee_markup: string | null;
  };
}

interface BookingData {
  tripType: 'oneWay' | 'roundTrip';
  class_type: 'Economy' | 'Premium' | 'Business';
  from_station_id: string;
  to_station_id: string;
  no_cancellation_free_markup: boolean;
  no_reschedule_free_markup: boolean;
  passengers: Passenger[];
  service_ids: string[];
}

interface BookingResponse {
  booking: {
    booking_id: string;
    customer: string;
    service_details: any;
    total_amount: string;
    status: string;
    payment_status: string;
    booking_date: string;
    created_at: string;
    passengers: any[];
    ticket: any;
    status_logs: any[];
  };
  assigned_seats: string[];
  payment_next: string;
}

const PaymentPage = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  // State for booking data from sessionStorage
  const [bookingData, setBookingData] = useState<BookingData | null>(null);
  const [bookingIds, setBookingIds] = useState<string[]>([]);
  const [bookingResponses, setBookingResponses] = useState<BookingResponse[]>([]);
  const [flightData, setFlightData] = useState<Record<string, FlightService>>({});
  const [loading, setLoading] = useState(true);
  const [totalAmount, setTotalAmount] = useState<number>(0);
  
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('upi');
  const [selectedUpiOption, setSelectedUpiOption] = useState('app');
  const [selectedBank, setSelectedBank] = useState('');
  const [upiId, setUpiId] = useState('');
  const [showQR, setShowQR] = useState(false);
  const [cardDetails, setCardDetails] = useState({
    number: '',
    expiry: '',
    cvv: '',
    saveCard: false
  });
  const [fareSummaryExpanded, setFareSummaryExpanded] = useState(true);

  // Load data from sessionStorage or URL params
  useEffect(() => {
    const loadBookingData = async () => {
      try {
        // Check if coming from bus booking (URL params)
        const serviceType = searchParams.get('service_type');
        const bookingId = searchParams.get('booking_id');
        
        console.log('Payment page params:', { serviceType, bookingId });
        
        if (serviceType === 'bus' && bookingId) {
          console.log('Loading bus booking details for ID:', bookingId);
          
          // Fetch bus booking details
          const auth = getAuthFromStorage();
          if (!auth || !auth.token) {
            console.error('No auth token found');
            alert('Please log in to continue.');
            router.push('/login');
            return;
          }
          
          try {
            const apiUrl = `http://127.0.0.1:8000/bookings/bookings/${bookingId}/`;
            console.log('Fetching from:', apiUrl);
            
            const response = await fetch(apiUrl, {
              headers: {
                accept: 'application/json',
                Authorization: `Token ${auth.token}`
              }
            });
            
            if (response.ok) {
              const busBookingData = await response.json();
              console.log('Bus booking data fetched:', busBookingData);
              
              // Set the total amount
              setTotalAmount(parseFloat(busBookingData.total_amount));
              
              // Store in state using existing bookingResponses format
              setBookingResponses([{
                booking: {
                  booking_id: busBookingData.booking_id,
                  customer: busBookingData.customer,
                  service_details: busBookingData.service_details,
                  total_amount: busBookingData.total_amount,
                  status: busBookingData.status,
                  payment_status: busBookingData.payment_status,
                  booking_date: busBookingData.booking_date,
                  created_at: busBookingData.created_at,
                  passengers: busBookingData.passengers,
                  ticket: busBookingData.ticket,
                  status_logs: busBookingData.status_logs
                },
                assigned_seats: busBookingData.passengers.map((p: { seat_no: string }) => p.seat_no),
                payment_next: ''
              }]);
              
              // Set booking IDs
              setBookingIds([busBookingData.booking_id]);
              
              // Create a synthetic bookingData for bus
              setBookingData({
                tripType: 'oneWay',
                class_type: busBookingData.class_type as 'Economy' | 'Premium' | 'Business',
                from_station_id: busBookingData.source_id,
                to_station_id: busBookingData.destination_id,
                no_cancellation_free_markup: false,
                no_reschedule_free_markup: false,
                passengers: busBookingData.passengers.map((p: { name: string; age: number; gender: string; document_id: string; seat_no: string }) => ({
                  name: p.name,
                  age: p.age,
                  gender: p.gender,
                  nationality: p.document_id,
                  seat_no: p.seat_no
                })),
                service_ids: [busBookingData.service_details.service_id]
              });
              
              setLoading(false);
              return;
            } else {
              throw new Error('Failed to fetch bus booking details');
            }
          } catch (error) {
            console.error('Error fetching bus booking:', error);
            alert('Failed to load booking details.');
            setLoading(false);
            return;
          }
        }
        
        // Original flight booking flow from sessionStorage
        const storedBookingData = sessionStorage.getItem('bookingData');
        const storedBookingIds = sessionStorage.getItem('bookingIds');
        const storedBookingResponses = sessionStorage.getItem('bookingResponses');
        const storedTotalAmount = sessionStorage.getItem('totalAmount');
        
        // Set total amount from session storage
        if (storedTotalAmount) {
          setTotalAmount(parseFloat(storedTotalAmount));
        }
        
        if (storedBookingData) {
          const parsedBookingData = JSON.parse(storedBookingData);
          setBookingData(parsedBookingData);
          
          // Fetch flight data for each service
          parsedBookingData.service_ids.forEach(async (serviceId: string) => {
            try {
              const response = await fetch(
                `http://127.0.0.1:8000/services/flight-services/${serviceId}/`,
                {
                  method: 'GET',
                  headers: {
                    'accept': 'application/json'
                  }
                }
              );

              if (response.ok) {
                const data = await response.json();
                setFlightData(prev => ({
                  ...prev,
                  [serviceId]: {
                    service_id: data.service_id,
                    route: {
                      source: data.route.source,
                      destination: data.route.destination
                    },
                    flight_number: data.flight_number,
                    airline_name: data.airline_name,
                    aircraft_model: data.aircraft_model,
                    departure_time: data.departure_time,
                    arrival_time: data.arrival_time,
                    num_rows_business: data.num_rows_business,
                    num_columns_business: data.num_columns_business,
                    num_rows_premium: data.num_rows_premium,
                    num_columns_premium: data.num_columns_premium,
                    num_rows_economy: data.num_rows_economy,
                    num_columns_economy: data.num_columns_economy,
                    base_price: data.base_price,
                    business_price: data.business_price,
                    premium_price: data.premium_price,
                    economy_price: data.economy_price,
                    seats: data.seats,
                    policy: {
                      cancellation_fee: data.policy.cancellation_fee,
                      reschedule_fee: data.policy.reschedule_fee,
                      no_cancellation_fee_markup: data.policy.no_cancellation_fee_markup,
                      no_reschedule_fee_markup: data.policy.no_reschedule_fee_markup
                    }
                  }
                }));
              }
            } catch (error) {
              console.error(`Error fetching flight ${serviceId}:`, error);
            }
          });
        }
        
        if (storedBookingIds) {
          setBookingIds(JSON.parse(storedBookingIds));
        }
        
        if (storedBookingResponses) {
          setBookingResponses(JSON.parse(storedBookingResponses));
        }
        
        setLoading(false);
      } catch (error) {
        console.error('Error loading booking data:', error);
        setLoading(false);
      }
    };
    
    loadBookingData();
  }, [searchParams, router]);

  // Helper functions
  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      day: '2-digit',
      month: 'short'
    });
  };

  const calculateDuration = (departure: string, arrival: string) => {
    const diff = new Date(arrival).getTime() - new Date(departure).getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  // Payment confirmation handler
  const handlePayment = async (paymentMethod: string) => {
    try {
      const auth = getAuthFromStorage();
      const token = auth?.token || '';

      if (!token) {
        alert('Please login to continue');
        return;
      }

      if (bookingIds.length === 0) {
        alert('No booking found');
        return;
      }

      console.log('Starting payment confirmation for bookings:', bookingIds);
      console.log('Payment method:', paymentMethod);

      // Make payment confirmation API call for each booking
      for (const bookingId of bookingIds) {
        console.log(`Confirming payment for booking ${bookingId}...`);
        
        const requestBody = {
          booking_id: bookingId,
          method: paymentMethod
        };
        
        console.log('Request body:', requestBody);

        const response = await fetch('http://127.0.0.1:8000/payments/confirm/', {
          method: 'POST',
          headers: {
            'Accept': 'application/json',
            'Authorization': `Token ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(requestBody)
        });

        console.log('Response status:', response.status);

        if (!response.ok) {
          const errorText = await response.text();
          console.error('Error response:', errorText);
          let errorData;
          try {
            errorData = JSON.parse(errorText);
          } catch {
            errorData = { detail: errorText };
          }
          throw new Error(`Payment confirmation failed for booking ${bookingId}: ${JSON.stringify(errorData)}`);
        }

        const result = await response.json();
        console.log(`Payment confirmed for booking ${bookingId}:`, result);
      }

      // Navigate to confirmation page
      router.push('/userDetails/confirm');
    } catch (error) {
      console.error('Payment error:', error);
      alert(`Payment failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const banks = [
    { id: 'sbi', name: 'State Bank of India', icon: '🏦', color: 'from-blue-600 to-blue-700' },
    { id: 'icici', name: 'ICICI Bank', icon: '🏦', color: 'from-orange-600 to-red-600' },
    { id: 'hdfc', name: 'HDFC Bank', icon: '🏦', color: 'from-blue-700 to-blue-800' },
    { id: 'axis', name: 'Axis Bank', icon: '🏦', color: 'from-pink-600 to-pink-700' },
    { id: 'kotak', name: 'Kotak Mahindra Bank', icon: '🏦', color: 'from-red-600 to-red-700' }
  ];

  const upiApps = [
    { id: 'phonepe', name: 'PhonePe', icon: '📱' },
    { id: 'googlepay', name: 'Google Pay', icon: '💳' },
    { id: 'paytm', name: 'Paytm', icon: '💰' },
    { id: 'bhim', name: 'BHIM', icon: '🏛️' },
    { id: 'amazonpay', name: 'Amazon Pay', icon: '🛒' }
  ];

  const paymentMethods = [
    { id: 'upi', label: 'Pay via any UPI app', subtitle: 'Scan and pay with UPI', icon: <Smartphone className="w-5 h-5" />, recommended: true },
    { id: 'card', label: 'Credit/Debit/ATM Card', subtitle: 'VISA, Mastercard, Amex, RuPay & more', icon: <CreditCard className="w-5 h-5" /> },
    { id: 'emi', label: 'EMI', subtitle: 'Credit & Debit Card EMI options', icon: <Wallet className="w-5 h-5" /> },
    { id: 'wallets', label: 'Wallets', subtitle: 'Amazonpay', icon: <Wallet className="w-5 h-5" /> },
    { id: 'netbanking', label: 'Net Banking', subtitle: 'Select from list of banks', icon: <Building2 className="w-5 h-5" /> }
  ];

  if (loading || !bookingData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Plane className="w-16 h-16 text-blue-600 animate-bounce mx-auto mb-4" />
          <p className="text-lg font-semibold text-gray-700">Loading Payment Details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Sidebar - Booking Summary */}
          <div className="lg:col-span-1 order-2 lg:order-1">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden sticky top-24">
              <div 
                className="bg-gradient-to-r from-slate-800 to-slate-900 px-6 py-4 flex items-center justify-between cursor-pointer"
                onClick={() => setFareSummaryExpanded(!fareSummaryExpanded)}
              >
                <div>
                  <h3 className="text-lg font-bold text-white">Booking Summary</h3>
                  <p className="text-slate-300 text-sm">{bookingData.passengers.length} Traveller{bookingData.passengers.length > 1 ? 's' : ''}</p>
                </div>
                <ChevronDown className={`w-5 h-5 text-white transition-transform ${fareSummaryExpanded ? 'rotate-180' : ''}`} />
              </div>

              <div className="p-5">
                {/* Section 1: Amount To Be Paid */}
                <div className="space-y-3 mb-5">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Amount To Be Paid</span>
                    <span className="text-2xl font-bold text-gray-900">₹{totalAmount.toFixed(2)}</span>
                  </div>
                  <p className="text-xs text-gray-500">({bookingData.passengers.length} Traveller{bookingData.passengers.length > 1 ? 's' : ''})</p>
                </div>

                {fareSummaryExpanded && (
                  <>
                    {/* Section 2: Trip Details */}
                    <div className="border-t border-gray-200 pt-5 mb-5">
                  {/* Check if this is a bus booking */}
                  {bookingResponses.length > 0 && bookingResponses[0].booking.service_details?.type === 'BusService' ? (
                    // Bus Booking Display
                    <>
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="text-base font-bold text-gray-900">Your Bus</h2>
                        <span className="px-2.5 py-1 bg-gradient-to-r from-slate-100 to-gray-100 text-slate-700 rounded-full text-xs font-semibold border border-slate-300">
                          One Way
                        </span>
                      </div>

                      {bookingResponses.map((booking, index) => {
                        const serviceDetails = booking.booking.service_details;
                        
                        return (
                          <div key={index}>
                            <div className="flex items-center justify-between mb-3">
                              <div className="px-3 py-1.5 bg-gradient-to-r from-slate-100 to-gray-100 rounded-lg border border-slate-300 shadow-sm">
                                <span className="text-xs font-bold text-slate-700">
                                  {formatDate(serviceDetails.departure_time)}
                                </span>
                              </div>
                              <div className="text-xs font-semibold text-gray-500">
                                {serviceDetails.service_id.substring(0, 8).toUpperCase()}
                              </div>
                            </div>

                            <div className="space-y-3">
                              <div className="flex items-center justify-between gap-3">
                                <div>
                                  <div className="text-lg font-bold text-gray-900">{formatTime(serviceDetails.departure_time)}</div>
                                  <div className="text-xs font-medium text-gray-600 mt-0.5">{serviceDetails.source}</div>
                                  <div className="text-xs text-gray-400">{serviceDetails.route.split(' → ')[0].match(/\(([^)]+)\)/)?.[1] || ''}</div>
                                </div>

                                <div className="flex-1 flex flex-col items-center">
                                  <div className="text-xs font-semibold text-gray-500 mb-1">
                                    {calculateDuration(serviceDetails.departure_time, serviceDetails.arrival_time)}
                                  </div>
                                  <div className="w-full h-px bg-gray-300 relative">
                                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 border-slate-400 rounded-full flex items-center justify-center shadow-sm">
                                      <svg className="w-2.5 h-2.5 text-slate-600" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                        <rect x="3" y="6" width="18" height="12" rx="2" strokeWidth="2"/>
                                        <circle cx="7" cy="19" r="1" fill="currentColor"/>
                                        <circle cx="17" cy="19" r="1" fill="currentColor"/>
                                      </svg>
                                    </div>
                                  </div>
                                  <div className="text-xs text-gray-400 mt-1">{serviceDetails.status}</div>
                                </div>

                                <div className="text-right">
                                  <div className="text-lg font-bold text-gray-900">{formatTime(serviceDetails.arrival_time)}</div>
                                  <div className="text-xs font-medium text-gray-600 mt-0.5">{serviceDetails.destination}</div>
                                  <div className="text-xs text-gray-400">{serviceDetails.route.split(' → ')[1].match(/\(([^)]+)\)/)?.[1] || ''}</div>
                                </div>
                              </div>

                              <div className="flex items-center justify-between p-3 bg-gradient-to-r from-slate-50 to-gray-50 rounded-xl border border-slate-200 shadow-sm">
                                <div className="flex items-center gap-2">
                                  <div className="w-8 h-8 bg-gradient-to-br from-slate-600 to-slate-700 rounded-lg flex items-center justify-center flex-shrink-0 shadow-md">
                                    <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                      <rect x="3" y="6" width="18" height="12" rx="2"/>
                                      <circle cx="7" cy="19" r="1" fill="currentColor"/>
                                      <circle cx="17" cy="19" r="1" fill="currentColor"/>
                                    </svg>
                                  </div>
                                  <div>
                                    <div className="text-sm font-bold text-gray-900">Bus Service</div>
                                    <div className="text-xs text-gray-500">{bookingData.class_type}</div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </>
                  ) : (
                    // Flight Booking Display (original)
                    <>
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="text-base font-bold text-gray-900">Your Flight</h2>
                        <span className="px-2.5 py-1 bg-gradient-to-r from-slate-100 to-gray-100 text-slate-700 rounded-full text-xs font-semibold border border-slate-300">
                          {bookingData.tripType === 'roundTrip' ? 'Round Trip' : 'One Way'}
                        </span>
                      </div>

                      {bookingData.service_ids.map((serviceId, index) => {
                        const flight = flightData[serviceId];
                        if (!flight) return null;

                        return (
                          <div key={serviceId} className={index > 0 ? 'mt-4 pt-4 border-t border-gray-100' : ''}>
                            <div className="flex items-center justify-between mb-3">
                              <div className="px-3 py-1.5 bg-gradient-to-r from-slate-100 to-gray-100 rounded-lg border border-slate-300 shadow-sm">
                                <span className="text-xs font-bold text-slate-700">
                                  {formatDate(flight.departure_time)}
                                </span>
                              </div>
                              <div className="text-xs font-semibold text-gray-500">
                                {flight.flight_number}
                              </div>
                            </div>

                            <div className="space-y-3">
                              <div className="flex items-center justify-between gap-3">
                                <div>
                                  <div className="text-lg font-bold text-gray-900">{formatTime(flight.departure_time)}</div>
                                  <div className="text-xs font-medium text-gray-600 mt-0.5">{flight.route.source.city}</div>
                                  <div className="text-xs text-gray-400">{flight.route.source.code}</div>
                                </div>

                                <div className="flex-1 flex flex-col items-center">
                                  <div className="text-xs font-semibold text-gray-500 mb-1">
                                    {calculateDuration(flight.departure_time, flight.arrival_time)}
                                  </div>
                                  <div className="w-full h-px bg-gray-300 relative">
                                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 border-slate-400 rounded-full flex items-center justify-center shadow-sm">
                                      <Plane className="w-2.5 h-2.5 text-slate-600" />
                                    </div>
                                  </div>
                                  <div className="text-xs text-gray-400 mt-1">Non-stop</div>
                                </div>

                                <div className="text-right">
                                  <div className="text-lg font-bold text-gray-900">{formatTime(flight.arrival_time)}</div>
                                  <div className="text-xs font-medium text-gray-600 mt-0.5">{flight.route.destination.city}</div>
                                  <div className="text-xs text-gray-400">{flight.route.destination.code}</div>
                                </div>
                              </div>

                              <div className="flex items-center justify-between p-3 bg-gradient-to-r from-slate-50 to-gray-50 rounded-xl border border-slate-200 shadow-sm">
                                <div className="flex items-center gap-2">
                                  <div className="w-8 h-8 bg-gradient-to-br from-slate-600 to-slate-700 rounded-lg flex items-center justify-center flex-shrink-0 shadow-md">
                                    <Plane className="w-4 h-4 text-white" />
                                  </div>
                                  <div>
                                    <div className="text-sm font-bold text-gray-900">{flight.airline_name}</div>
                                    <div className="text-xs text-gray-500">{flight.aircraft_model}</div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </>
                  )}
                </div>

                {/* Section 3: Travellers */}
                <div className="border-t border-gray-200 pt-5">
                  <h2 className="text-base font-bold text-gray-900 mb-3">Travellers</h2>
                  <div className="space-y-2.5">
                    {bookingData.passengers.map((passenger, index) => {
                      // Get seat numbers from booking responses
                      const seats = bookingResponses.map(response => 
                        response.assigned_seats[index]
                      ).filter(Boolean);

                      return (
                        <div key={index} className="p-3 bg-gradient-to-r from-slate-50 to-gray-50 rounded-xl border border-slate-200 shadow-sm">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center text-white font-bold text-xs flex-shrink-0 shadow-md">
                                {index + 1}
                              </div>
                              <div>
                                <div className="font-semibold text-gray-900 text-sm">{passenger.name}</div>
                                <div className="text-xs text-gray-500 mt-0.5">
                                  {passenger.age} yrs • {passenger.gender}
                                </div>
                              </div>
                            </div>
                            
                            {seats.length > 0 && (
                              <div className="flex gap-2">
                                {seats.map((seat, seatIdx) => (
                                  <div key={seatIdx} className="group relative">
                                    <div className="px-3 py-2 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border-2 border-blue-300 shadow-sm">
                                      <div className="text-xs font-bold text-blue-700">{seat}</div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Main Content - Payment Options */}
          <div className="lg:col-span-2 order-1 lg:order-2 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-6 py-4 bg-gradient-to-r from-blue-50 to-slate-50 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Star className="w-5 h-5 text-blue-600" />
                  <span className="font-semibold text-slate-900">Payment Methods</span>
                </div>
                {/* Group the Shield icon and the text together */}
                <div className="flex items-center gap-1">
                    <Shield className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span className="text-xs text-slate-500">100% Safe Payment Process</span>
                </div>
              </div>

              {/* Payment Methods List */}
              <div className="p-6">
                <div className="space-y-3">
                  {paymentMethods.map((method) => (
                    <div
                      key={method.id}
                      onClick={() => setSelectedPaymentMethod(method.id)}
                      className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        selectedPaymentMethod === method.id
                          ? 'border-blue-500 bg-blue-50 shadow-md'
                          : 'border-slate-200 hover:border-slate-300 hover:shadow'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                            selectedPaymentMethod === method.id ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {method.icon}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 flex items-center">
                              {method.label}
                              {method.recommended && (
                                <span className="ml-2 text-xs bg-gradient-to-r from-green-500 to-emerald-600 text-white px-2 py-0.5 rounded-full font-semibold">
                                  Recommended
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5">{method.subtitle}</p>
                          </div>
                        </div>
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          selectedPaymentMethod === method.id
                            ? 'border-blue-600 bg-blue-600'
                            : 'border-slate-300'
                        }`}>
                          {selectedPaymentMethod === method.id && (
                            <div className="w-2 h-2 bg-white rounded-full" />
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Payment Details Section */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              {/* UPI Payment */}
              {selectedPaymentMethod === 'upi' && (
                <div className="p-6">
                  <h3 className="text-lg font-bold text-slate-900 mb-6">Pay via UPI</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Scan QR Code */}
                    <div
                      onClick={() => setSelectedUpiOption('qr')}
                      className={`p-6 rounded-xl border-2 cursor-pointer transition-all ${
                        selectedUpiOption === 'qr'
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <QrCode className="w-6 h-6 text-blue-600" />
                          <span className="font-semibold text-slate-900">Scan & Pay with UPI</span>
                        </div>
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          selectedUpiOption === 'qr'
                            ? 'border-blue-600 bg-blue-600'
                            : 'border-slate-300'
                        }`}>
                          {selectedUpiOption === 'qr' && (
                            <div className="w-2 h-2 bg-white rounded-full" />
                          )}
                        </div>
                      </div>

                      {selectedUpiOption === 'qr' && (
                        <div className="mt-4">
                          <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-6 rounded-xl border border-slate-200">
                            <div className="bg-white p-4 rounded-lg">
                              {showQR ? (
                                <div className="space-y-4">
                                  <div className="w-48 h-48 mx-auto bg-gradient-to-br from-blue-100 to-slate-100 rounded-lg flex items-center justify-center">
                                    <div className="text-center">
                                      <QrCode className="w-32 h-32 mx-auto text-slate-400" />
                                      <p className="text-xs text-slate-500 mt-2">QR Code</p>
                                    </div>
                                  </div>
                                  <div className="text-center space-y-2">
                                    <p className="text-sm font-semibold text-slate-900">Scan this QR code</p>
                                    <p className="text-xs text-slate-500">1. Open any UPI app on your phone</p>
                                    <p className="text-xs text-slate-500">2. Scan the QR code to pay</p>
                                  </div>
                                </div>
                              ) : (
                                <button
                                  onClick={() => setShowQR(true)}
                                  className="w-full py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all shadow-lg"
                                >
                                  Generate QR
                                </button>
                              )}
                            </div>
                          </div>
                          
                          <div className="mt-4 flex items-center space-x-2">
                            <Info className="w-4 h-4 text-slate-400" />
                            <p className="text-xs text-slate-500">Supported UPI apps: PhonePe, Google Pay, Paytm, BHIM & more</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Enter UPI ID */}
                    <div
                      onClick={() => setSelectedUpiOption('app')}
                      className={`p-6 rounded-xl border-2 cursor-pointer transition-all ${
                        selectedUpiOption === 'app'
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <Smartphone className="w-6 h-6 text-blue-600" />
                          <span className="font-semibold text-slate-900">Enter UPI ID</span>
                        </div>
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          selectedUpiOption === 'app'
                            ? 'border-blue-600 bg-blue-600'
                            : 'border-slate-300'
                        }`}>
                          {selectedUpiOption === 'app' && (
                            <div className="w-2 h-2 bg-white rounded-full" />
                          )}
                        </div>
                      </div>

                      {selectedUpiOption === 'app' && (
                        <div className="mt-4 space-y-4">
                          <div>
                            <label className="block text-xs font-medium text-slate-600 mb-2">UPI ID</label>
                            <input
                              type="text"
                              value={upiId}
                              onChange={(e) => setUpiId(e.target.value)}
                              placeholder="e.g.: name@bank"
                              className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900"
                            />
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {upiApps.map(app => (
                              <div key={app.id} className="flex items-center space-x-1 px-3 py-2 bg-slate-100 rounded-lg text-xs font-medium text-slate-600">
                                <span>{app.icon}</span>
                                <span>{app.name}</span>
                              </div>
                            ))}
                          </div>

                          <button 
                            onClick={() => handlePayment('upi')}
                            className="w-full py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all shadow-lg"
                          >
                            Pay ₹{totalAmount.toFixed(2)}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Net Banking */}
              {selectedPaymentMethod === 'netbanking' && (
                <div className="p-6">
                  <h3 className="text-lg font-bold text-slate-900 mb-6">Select Your Bank</h3>
                  
                  <div className="space-y-3 mb-4">
                    {banks.map((bank) => (
                      <div
                        key={bank.id}
                        onClick={() => setSelectedBank(bank.id)}
                        className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          selectedBank === bank.id
                            ? 'border-blue-500 bg-blue-50 shadow-md'
                            : 'border-slate-200 hover:border-slate-300 hover:shadow'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className={`w-10 h-10 bg-gradient-to-br ${bank.color} rounded-full flex items-center justify-center text-white font-bold text-sm`}>
                            {bank.icon}
                          </div>
                          <span className="font-medium text-slate-900">{bank.name}</span>
                        </div>
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          selectedBank === bank.id
                            ? 'border-blue-600 bg-blue-600'
                            : 'border-slate-300'
                        }`}>
                          {selectedBank === bank.id && <Check className="w-3 h-3 text-white" />}
                        </div>
                      </div>
                    ))}
                  </div>

                  {selectedBank && (
                    <button 
                      onClick={() => handlePayment('netbanking')}
                      className="w-full mt-6 py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all shadow-lg"
                    >
                      Securely Pay ₹{totalAmount.toFixed(2)}
                    </button>
                  )}

                  <button className="w-full mt-3 text-orange-600 font-medium text-sm flex items-center justify-center space-x-1 hover:text-orange-700">
                    <span>View All Banks</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Card Payment */}
              {selectedPaymentMethod === 'card' && (
                <div className="p-6">
                  <h3 className="text-lg font-bold text-slate-900 mb-6">Add New Card</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-2">Card Number</label>
                      <input
                        type="text"
                        value={cardDetails.number}
                        onChange={(e) => setCardDetails({...cardDetails, number: e.target.value})}
                        placeholder="1234 5678 9012 3456"
                        className="w-full px-4 py-3 bg-white border-2 border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 font-medium"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-2">Exp. Date (MM/YY)</label>
                        <input
                          type="text"
                          value={cardDetails.expiry}
                          onChange={(e) => setCardDetails({...cardDetails, expiry: e.target.value})}
                          placeholder="MM/YY"
                          className="w-full px-4 py-3 bg-white border-2 border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 font-medium"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-2">CVV</label>
                        <input
                          type="text"
                          value={cardDetails.cvv}
                          onChange={(e) => setCardDetails({...cardDetails, cvv: e.target.value})}
                          placeholder="123"
                          maxLength={3}
                          className="w-full px-4 py-3 bg-white border-2 border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 font-medium"
                        />
                      </div>
                    </div>

                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={cardDetails.saveCard}
                        onChange={(e) => setCardDetails({...cardDetails, saveCard: e.target.checked})}
                        className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-slate-700">Save my card for future payments</span>
                    </label>

                    <button 
                      onClick={() => handlePayment('card')}
                      className="w-full mt-4 py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all shadow-lg"
                    >
                      Securely Pay ₹{totalAmount.toFixed(2)}
                    </button>
                  </div>
                </div>
              )}

              {/* EMI */}
              {selectedPaymentMethod === 'emi' && (
                <div className="p-6">
                  <h3 className="text-lg font-bold text-slate-900 mb-4">EMI Options</h3>
                  <p className="text-slate-600 text-sm mb-6">Convert your payment into easy monthly installments</p>
                  
                  <div className="space-y-3">
                    {[3, 6, 9, 12].map(months => (
                      <div key={months} className="p-4 border-2 border-slate-200 rounded-xl hover:border-blue-500 cursor-pointer transition-all">
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-semibold text-slate-900">{months} Months EMI</p>
                            <p className="text-sm text-slate-500">₹{Math.round(12589 / months)}/month</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-slate-600">Interest: 12% p.a.</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Wallets */}
              {selectedPaymentMethod === 'wallets' && (
                <div className="p-6">
                  <h3 className="text-lg font-bold text-slate-900 mb-6">Select Wallet</h3>
                  
                  <div className="space-y-3">
                    {['Amazon Pay', 'Paytm', 'PhonePe', 'MobiKwik'].map((wallet) => (
                      <div key={wallet} className="p-4 border-2 border-slate-200 rounded-xl hover:border-blue-500 cursor-pointer transition-all">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <Wallet className="w-6 h-6 text-blue-600" />
                            <span className="font-medium text-slate-900">{wallet}</span>
                          </div>
                          <ChevronRight className="w-5 h-5 text-slate-400" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;