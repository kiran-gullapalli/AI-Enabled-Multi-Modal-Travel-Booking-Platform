"use client";

import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { DollarSign, Clock, TrendingDown, Wallet, Download } from 'lucide-react';

interface FinancesPageProps {
  theme: any;
  isDarkMode: boolean;
  mockTransactions: any[];
  COLORS: string[];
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
      </div>
      <div className={`${t.textSecondary} text-sm mb-1`}>{title}</div>
      <div className={`text-3xl font-bold ${t.text}`}>{value}</div>
    </div>
  );
};

export default function FinancesPage({ theme, isDarkMode, mockTransactions, COLORS }: FinancesPageProps) {
  const t = theme;

  return (
    <div className="space-y-6">
      <h1 className={`text-3xl font-bold ${t.text}`}>Financial Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={DollarSign} title="Total Earnings" value="₹58,000" change={15} color="from-emerald-600 to-emerald-700" theme={t} />
        <StatCard icon={Clock} title="Pending Settlement" value="₹12,500" change={null} color="from-yellow-600 to-yellow-700" theme={t} />
        <StatCard icon={TrendingDown} title="Refunds Issued" value="₹3,200" change={-5} color="from-red-600 to-red-700" theme={t} />
        <StatCard icon={Wallet} title="Platform Fees" value="₹5,800" change={null} color="from-blue-600 to-blue-700" theme={t} />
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
}
