"use client";

import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Plus, TrendingUp, TrendingDown, DollarSign, Users, MapPin, Package, Star } from 'lucide-react';

interface DashboardPageProps {
  theme: any;
  isDarkMode: boolean;
  username: string;
  mockBookings: any[];
  revenueData: any[];
  performanceData: any[];
  bookingDistribution: any[];
  COLORS: string[];
  onAddService: () => void;
}

const StatCard = ({ icon: Icon, title, value, change, color, theme }: any) => {
  const t = theme;
  const isDarkMode = theme.bg === 'bg-gray-950';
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
};

export default function DashboardPage({ 
  theme, 
  isDarkMode, 
  username, 
  mockBookings, 
  revenueData, 
  performanceData, 
  bookingDistribution, 
  COLORS,
  onAddService 
}: DashboardPageProps) {
  const t = theme;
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
          onClick={onAddService}
          className={`bg-gradient-to-r from-blue-600 via-blue-500 to-blue-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 via-blue-600 to-blue-700 transition-all duration-300 flex items-center gap-2 shadow-lg ${isDarkMode ? 'hover:shadow-sky-500/50' : 'hover:shadow-sky-300/50'}`}>
          <Plus className="w-5 h-5" />
          Add Service
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={Package} title="Total Bookings" value={animatedValues.bookings.toLocaleString()} change={12} color="from-sky-600 to-sky-700" theme={t} />
        <StatCard icon={DollarSign} title="Revenue (Oct)" value={`₹${animatedValues.revenue.toLocaleString()}`} change={8} color="from-pink-600 to-pink-700" theme={t} />
        <StatCard icon={Users} title="Avg Occupancy" value={`${animatedValues.occupancy}%`} change={-3} color="from-blue-600 to-blue-700" theme={t} />
        <StatCard icon={MapPin} title="Active Routes" value={animatedValues.routes} change={5} color="from-emerald-600 to-emerald-700" theme={t} />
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
                    {booking.passengerName.split(' ').map((n: string) => n[0]).join('')}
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
}
