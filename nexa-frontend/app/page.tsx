"use client";

import { useState } from "react";
import { Navbar } from "@/components/shared/navbar";
import { HeroSection } from "@/components/shared/hero-section";
import BookingSearchForm  from "@/components/shared/booking-search-forms";
import { FeaturesSection } from "@/components/shared/features-section";
import { OffersSection } from "@/components/shared/offers-section";
import { Footer } from "@/components/shared/footer";
import OrionAgent from "@/components/shared/orion";

type TravelOption = "Flights" | "Trains" | "Buses";

export default function Home() {
  const [activeTab, setActiveTab] = useState<TravelOption>("Flights");

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main>
        <section>
          {/* pass controlled props to HeroSection */}
          <HeroSection activeTab={activeTab} onChange={setActiveTab} />

          {/* search form displays based on activeTab */}
          <div className="max-w-7xl mx-auto -mt-8 relative z-10">
            <div className="bg-white rounded-xl shadow-2xl overflow-hidden" style={{ boxShadow: '0 20px 50px rgba(0, 0, 0, 0.15), 0 10px 20px rgba(0, 0, 0, 0.1)' }}>
              <BookingSearchForm activeTab={activeTab} />
            </div>
          </div>
        </section>

        <FeaturesSection />
        <OffersSection />
        
        {/* Why book with Nexa? Section */}
        <section className="py-12 px-4 bg-white">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold text-center text-gray-800 mb-8">
              Why Book With Nexa?
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-blue-50 p-6 rounded-lg text-center">
                <div className="inline-flex items-center justify-center bg-blue-100 p-4 rounded-full mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold mb-2">Best Prices Guaranteed</h3>
                <p className="text-gray-600">Get the best deals and offers with our price match guarantee and no hidden fees.</p>
              </div>
              
              <div className="bg-green-50 p-6 rounded-lg text-center">
                <div className="inline-flex items-center justify-center bg-green-100 p-4 rounded-full mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold mb-2">Secure Booking</h3>
                <p className="text-gray-600">Your data is protected with industry-standard encryption and secure payment gateways.</p>
              </div>
              
              <div className="bg-orange-50 p-6 rounded-lg text-center">
                <div className="inline-flex items-center justify-center bg-orange-100 p-4 rounded-full mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold mb-2">24/7 Support</h3>
                <p className="text-gray-600">Our customer service team is available around the clock to assist you with any issues.</p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <OrionAgent />
    </div>
  );
}
