"use client";   

import React, { useState } from 'react';
import { CheckCircle, Download, Mail, Calendar, MapPin, Clock, Users, CreditCard, FileText, Share2, Phone, MessageSquare, ArrowRight, Ticket, Info } from 'lucide-react';
import { Navbar } from '@/components/shared/navbar';    

const BookingConfirmation = () => {
  const [isDownloading, setIsDownloading] = useState(false);

  // Dummy booking data
  const booking = {
    booking_id: "BKG-2025-001234",
    status: "Confirmed",
    payment_status: "Paid",
    total_amount: "2,450.00",
    booking_date: "2025-10-15T14:30:00Z",
    service: {
      route: {
        source: "Mumbai Central Station",
        destination: "Goa International Airport",
        distance_km: 465,
        estimated_duration: "8h 30m"
      },
      vehicle: {
        model: "Volvo Multi-Axle B11R",
        type: "Luxury Coach",
        registration_no: "MH-02-AB-1234",
        capacity: 45,
        amenities: ["WiFi", "AC", "Reclining Seats", "USB Charging", "Entertainment System"]
      },
      pricing: {
        base_fare: "2,100.00",
        current_price: "2,450.00"
      },
      policy: {
        cancellation_window: 24,
        cancellation_fee: "245.00",
        reschedule_allowed: true,
        reschedule_fee: "150.00"
      },
      departure_time: "2025-10-20T06:00:00Z",
      arrival_time: "2025-10-20T14:30:00Z"
    },
    passengers: [
      {
        name: "Rajesh Kumar",
        age: 32,
        gender: "Male",
        seat: { seat_no: "A12", seat_class: "Premium" }
      },
      {
        name: "Priya Kumar",
        age: 29,
        gender: "Female",
        seat: { seat_no: "A13", seat_class: "Premium" }
      }
    ],
    ticket: {
      ticket_no: "TKT-NX-20251020-001234",
      qr_code: "QR_CODE_DATA_HERE",
      issued_at: "2025-10-15T14:30:00Z"
    }
  };

  const handleDownload = () => {
    setIsDownloading(true);
    setTimeout(() => setIsDownloading(false), 2000);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <Navbar />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        
        {/* Success Banner */}
        <div className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl p-8 text-white shadow-xl animate-fade-in">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              <div className="bg-white/20 backdrop-blur-sm rounded-full p-3 animate-bounce-slow">
                <CheckCircle className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-3xl font-bold mb-2">Booking Confirmed!</h2>
                <p className="text-emerald-50 text-lg">
                  Your journey is all set. We've sent the confirmation to your email.
                </p>
                <p className="text-white font-semibold mt-3 text-xl">
                  Booking ID: {booking.booking_id}
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={handleDownload}
                className="bg-white text-emerald-600 px-6 py-3 rounded-xl font-semibold hover:bg-emerald-50 transition-all flex items-center gap-2 shadow-lg hover:shadow-xl"
                disabled={isDownloading}
              >
                <Download className="w-5 h-5" />
                {isDownloading ? 'Downloading...' : 'Download'}
              </button>
              <button className="bg-white/10 backdrop-blur-sm text-white px-6 py-3 rounded-xl font-semibold hover:bg-white/20 transition-all flex items-center gap-2">
                <Share2 className="w-5 h-5" />
                Share
              </button>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Booking Card */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Journey Details Card */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-slate-200">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4">
                <h3 className="text-white font-semibold text-lg flex items-center gap-2">
                  <Ticket className="w-5 h-5" />
                  Journey Details
                </h3>
              </div>
              
              <div className="p-6 space-y-6">
                {/* Route */}
                <div className="relative">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-3 h-3 rounded-full bg-blue-600"></div>
                        <div>
                          <p className="text-sm text-slate-500">Departure</p>
                          <p className="font-bold text-xl text-slate-900">{booking.service.route.source}</p>
                          <p className="text-slate-600 mt-1">{formatDate(booking.service.departure_time)}</p>
                          <p className="text-blue-600 font-semibold text-lg">{formatTime(booking.service.departure_time)}</p>
                        </div>
                      </div>
                      
                      <div className="ml-1.5 my-4 border-l-2 border-dashed border-slate-300 h-16 pl-6 flex items-center">
                        <div className="bg-slate-100 rounded-lg px-4 py-2 text-sm text-slate-600">
                          <Clock className="w-4 h-4 inline mr-2" />
                          {booking.service.route.estimated_duration} • {booking.service.route.distance_km} km
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full bg-emerald-600"></div>
                        <div>
                          <p className="text-sm text-slate-500">Arrival</p>
                          <p className="font-bold text-xl text-slate-900">{booking.service.route.destination}</p>
                          <p className="text-slate-600 mt-1">{formatDate(booking.service.arrival_time)}</p>
                          <p className="text-emerald-600 font-semibold text-lg">{formatTime(booking.service.arrival_time)}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Vehicle Info */}
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                  <h4 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                    <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                    </svg>
                    Vehicle Information
                  </h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-slate-500">Model</p>
                      <p className="font-semibold text-slate-900">{booking.service.vehicle.model}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">Type</p>
                      <p className="font-semibold text-slate-900">{booking.service.vehicle.type}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">Registration</p>
                      <p className="font-semibold text-slate-900">{booking.service.vehicle.registration_no}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">Capacity</p>
                      <p className="font-semibold text-slate-900">{booking.service.vehicle.capacity} seats</p>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-200">
                    <p className="text-slate-500 text-sm mb-2">Amenities</p>
                    <div className="flex flex-wrap gap-2">
                      {booking.service.vehicle.amenities.map((amenity, idx) => (
                        <span key={idx} className="bg-white px-3 py-1 rounded-full text-xs font-medium text-slate-700 border border-slate-200">
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Passengers */}
                <div>
                  <h4 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-600" />
                    Passenger Details
                  </h4>
                  <div className="space-y-2">
                    {booking.passengers.map((passenger, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-slate-50 rounded-lg p-4 border border-slate-200">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white font-bold">
                            {passenger.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">{passenger.name}</p>
                            <p className="text-sm text-slate-500">{passenger.age} years • {passenger.gender}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-slate-500">Seat</p>
                          <p className="font-bold text-blue-600">{passenger.seat.seat_no}</p>
                          <p className="text-xs text-slate-500">{passenger.seat.seat_class}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Policies */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-200">
              <h3 className="font-semibold text-lg text-slate-900 mb-4 flex items-center gap-2">
                <Info className="w-5 h-5 text-blue-600" />
                Important Information
              </h3>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
                  <p className="font-semibold text-amber-900 mb-2">Cancellation Policy</p>
                  <p className="text-amber-800">Free cancellation up to {booking.service.policy.cancellation_window} hours before departure</p>
                  <p className="text-amber-700 mt-1 text-xs">Fee: ₹{booking.service.policy.cancellation_fee} after that</p>
                </div>
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <p className="font-semibold text-blue-900 mb-2">Reschedule Policy</p>
                  <p className="text-blue-800">
                    {booking.service.policy.reschedule_allowed ? 'Rescheduling allowed' : 'Rescheduling not allowed'}
                  </p>
                  <p className="text-blue-700 mt-1 text-xs">Fee: ₹{booking.service.policy.reschedule_fee}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            
            {/* Payment Summary */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-slate-200">
              <div className="bg-gradient-to-r from-violet-600 to-purple-600 px-6 py-4">
                <h3 className="text-white font-semibold text-lg flex items-center gap-2">
                  <CreditCard className="w-5 h-5" />
                  Payment Summary
                </h3>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Base Fare</span>
                  <span className="font-semibold text-slate-900">₹{booking.service.pricing.base_fare}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Taxes & Fees</span>
                  <span className="font-semibold text-slate-900">₹350.00</span>
                </div>
                <div className="border-t border-slate-200 pt-4">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-slate-900">Total Paid</span>
                    <span className="text-2xl font-bold text-violet-600">₹{booking.total_amount}</span>
                  </div>
                  <div className="mt-2 bg-emerald-50 rounded-lg px-3 py-2 flex items-center justify-center gap-2 border border-emerald-200">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    <span className="text-sm font-medium text-emerald-700">Payment Successful</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Ticket QR */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-200">
              <h3 className="font-semibold text-slate-900 mb-4 text-center">Your E-Ticket</h3>
              <div className="bg-slate-100 rounded-xl p-6 flex items-center justify-center">
                <div className="w-48 h-48 bg-white rounded-lg flex items-center justify-center border-4 border-slate-200">
                  <div className="text-center">
                    <div className="w-32 h-32 bg-slate-900 rounded-lg mb-2"></div>
                    <p className="text-xs text-slate-500 font-mono">{booking.ticket.ticket_no}</p>
                  </div>
                </div>
              </div>
              <p className="text-xs text-center text-slate-500 mt-3">
                Show this QR code at the boarding point
              </p>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-200">
              <h3 className="font-semibold text-slate-900 mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <button className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg px-4 py-3 flex items-center justify-between transition-colors group">
                  <span className="text-sm font-medium text-slate-700 flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Email Ticket
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-slate-600" />
                </button>
                <button className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg px-4 py-3 flex items-center justify-between transition-colors group">
                  <span className="text-sm font-medium text-slate-700 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Add to Calendar
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-slate-600" />
                </button>
                <button className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg px-4 py-3 flex items-center justify-between transition-colors group">
                  <span className="text-sm font-medium text-slate-700 flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    Contact Support
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-slate-600" />
                </button>
              </div>
            </div>

            {/* Travel Tips */}
            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl shadow-lg p-6 text-white">
              <h3 className="font-semibold mb-3">Travel Tips</h3>
              <ul className="space-y-2 text-sm text-blue-50">
                <li className="flex items-start gap-2">
                  <span className="text-white mt-0.5">•</span>
                  <span>Arrive at least 30 minutes before departure</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-white mt-0.5">•</span>
                  <span>Carry a valid ID proof for verification</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-white mt-0.5">•</span>
                  <span>Keep your e-ticket handy for boarding</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Related Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-200">
          <h3 className="font-semibold text-slate-900 mb-4 text-lg">You might also like</h3>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-slate-50 rounded-xl p-4 hover:bg-slate-100 transition-colors cursor-pointer border border-slate-200">
              <FileText className="w-8 h-8 text-blue-600 mb-2" />
              <h4 className="font-semibold text-slate-900 mb-1">Travel Guide</h4>
              <p className="text-sm text-slate-600">Explore destinations and plan better</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-4 hover:bg-slate-100 transition-colors cursor-pointer border border-slate-200">
              <MessageSquare className="w-8 h-8 text-blue-600 mb-2" />
              <h4 className="font-semibold text-slate-900 mb-1">Travel Blog</h4>
              <p className="text-sm text-slate-600">Read stories from fellow travelers</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-4 hover:bg-slate-100 transition-colors cursor-pointer border border-slate-200">
              <MapPin className="w-8 h-8 text-blue-600 mb-2" />
              <h4 className="font-semibold text-slate-900 mb-1">Popular Routes</h4>
              <p className="text-sm text-slate-600">Discover trending destinations</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-sm text-slate-500">
            <p>Need help? Contact us at support@nexa.com or call +91 1800-123-4567</p>
            <p className="mt-2">© 2025 Nexa. All rights reserved.</p>
          </div>
        </div>
      </footer>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes bounce-slow {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }
        
        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }
        
        .animate-bounce-slow {
          animation: bounce-slow 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default BookingConfirmation;