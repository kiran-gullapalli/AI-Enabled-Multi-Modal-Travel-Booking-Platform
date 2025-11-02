"use client";

import React, { useState } from 'react';
import { LineChart, Line, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { AlertCircle, TrendingUp, Award, CheckCircle, XCircle } from 'lucide-react';

interface AnalyticsPageProps {
  theme: any;
  isDarkMode: boolean;
  revenueData: any[];
}

export default function AnalyticsPage({ theme, isDarkMode, revenueData }: AnalyticsPageProps) {
  const t = theme;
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
                : `${t.textSecondary} hover:text-white`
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
}
