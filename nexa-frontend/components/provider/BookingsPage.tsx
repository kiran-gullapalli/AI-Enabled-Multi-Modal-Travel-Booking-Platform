"use client";

import React from 'react';
import { Search, Send, Eye, MoreVertical, X } from 'lucide-react';

interface BookingsPageProps {
  theme: any;
  isDarkMode: boolean;
  bookings: any[];
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  selectedBookings: string[];
  toggleBookingSelection: (id: string) => void;
  showNotificationModal: boolean;
  setShowNotificationModal: (show: boolean) => void;
}

export default function BookingsPage({
  theme,
  isDarkMode,
  bookings,
  searchTerm,
  setSearchTerm,
  selectedBookings,
  toggleBookingSelection,
  showNotificationModal,
  setShowNotificationModal
}: BookingsPageProps) {
  const t = theme;
  const filteredBookings = bookings.filter(b =>
    b.passengerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.route.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
                <th className={`px-6 py-4 text-left text-sm font-semibold ${t.textSecondary}`}>Booking ID</th>
                <th className={`px-6 py-4 text-left text-sm font-semibold ${t.textSecondary}`}>Passenger</th>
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
}
