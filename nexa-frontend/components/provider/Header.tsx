"use client";

import React, { useState } from 'react';
import { Bell, Sun, Moon } from 'lucide-react';

interface HeaderProps {
  theme: any;
  isDarkMode: boolean;
  setIsDarkMode: (dark: boolean) => void;
  username: string;
}

export default function Header({ theme, isDarkMode, setIsDarkMode, username }: HeaderProps) {
  const t = theme;
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <div className={`${isDarkMode ? 'bg-gray-900/50' : 'bg-white/80'} backdrop-blur-sm border-b ${t.cardBorder} px-6 py-4 flex items-center justify-between sticky top-0 z-40`}>
      <div className="flex-1" />
      
      <div className="flex items-center gap-4">
        <button
          onClick={() => setIsDarkMode(!isDarkMode)}
          className={`p-2 ${t.textSecondary} ${isDarkMode ? 'hover:text-white hover:bg-gray-800' : 'hover:text-gray-900 hover:bg-gray-200'} rounded-lg transition-colors`}
          title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {isDarkMode ? <Sun className="w-6 h-6" /> : <Moon className="w-6 h-6" />}
        </button>

        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className={`relative p-2 ${t.textSecondary} ${isDarkMode ? 'hover:text-white hover:bg-gray-800' : 'hover:text-gray-900 hover:bg-gray-200'} rounded-lg transition-colors`}>
            <Bell className="w-6 h-6" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
          
          {showNotifications && (
            <div className={`absolute right-0 mt-2 w-80 ${t.card} border ${t.cardBorder} rounded-xl shadow-2xl overflow-hidden`}>
              <div className={`p-4 border-b ${t.cardBorder}`}>
                <h3 className={`font-bold ${t.text}`}>Notifications</h3>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {[
                  { type: 'booking', message: 'New booking received for Mumbai → Delhi', time: '5 min ago' },
                  { type: 'payment', message: 'Payment of ₹2,500 received', time: '1 hour ago' },
                  { type: 'review', message: 'New 5-star review from John D.', time: '2 hours ago' },
                ].map((notif, i) => (
                  <div key={i} className={`p-4 ${t.hover} cursor-pointer border-b ${t.cardBorder} last:border-0`}>
                    <p className={`${t.text} text-sm`}>{notif.message}</p>
                    <p className={`${t.textSecondary} text-xs mt-1`}>{notif.time}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className={`flex items-center gap-3 pl-4 border-l ${t.cardBorder}`}>
          <div className="text-right">
            <div className={`${t.text} font-medium`}>{username}</div>
            <div className={`${t.textSecondary} text-sm`}>Provider</div>
          </div>
          <div className={`w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 via-blue-500 to-blue-600 flex items-center justify-center ${t.text} font-bold`}>
            {username.substring(0, 2).toUpperCase()}
          </div>
        </div>
      </div>
    </div>
  );
}
