"use client";

import React from 'react';
import { Search, Filter, Plus, Edit2, Trash2, Clock } from 'lucide-react';

interface ServicesPageProps {
  theme: any;
  isDarkMode: boolean;
  services: any[];
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  onAddService: () => void;
  onEditService: (service: any) => void;
  showServiceModal: boolean;
  ServiceFormModal: any;
  selectedService: any;
  setShowServiceModal: (show: boolean) => void;
  handleServiceSubmit: () => void;
}

export default function ServicesPage({
  theme,
  isDarkMode,
  services,
  searchTerm,
  setSearchTerm,
  onAddService,
  onEditService,
  showServiceModal,
  ServiceFormModal,
  selectedService,
  setShowServiceModal,
  handleServiceSubmit
}: ServicesPageProps) {
  const t = theme;
  const filteredServices = services.filter(s => 
    s.route.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.vehicle.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className={`text-3xl font-bold ${t.text}`}>Services & Routes</h1>
        <button 
          onClick={onAddService}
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
                  onClick={() => onEditService(service)}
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
}
