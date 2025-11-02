"use client";

import React, { useRef, useState, KeyboardEvent, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Navbar } from "@/components/shared/navbar";
import {
  Check,
  Plus,
  X,
  ChevronDown,
  Plane,
  Clock,
  Calendar,
  Users,
  Shield,
  Info,
  Briefcase,
  Luggage,
  Lock,
  Ticket,
  Receipt,
} from "lucide-react";
import { ElegantAlert } from "@/components/ui/elegant-alert";

import {
  TravellerData,
  ProfileData,
  OfferData,
  FieldRefs,
  ContactDetails,
  BillingAddress,
} from "./types";

import { getFlightServiceDetails, FlightServiceDetails, getCoTravellers, CoTravellerResponse } from "@/app/api";
import { getAuthFromStorage } from "@/utils/authStorage";

// Constants
const indianStates = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat",
  "Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh",
  "Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab",
  "Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Delhi"
];

const offers: OfferData[] = [
  { 
    id: "none", 
    label: "No offer", 
    instantOff: 0,
    code: "NONE",
    discount: 0,
    description: "No offer applied"
  },
  { 
    id: "sale", 
    label: "SALE - ₹330 Off", 
    instantOff: 330,
    code: "SALE",
    discount: 330,
    description: "Enjoy an instant discount of ₹330 and receive a Hotel discount code after your booking."
  },
  { 
    id: "money", 
    label: "MONEY - ₹401 ixigo money", 
    instantOff: 401,
    code: "MONEY",
    discount: 401,
    description: "Get ₹401 ixigo money post this booking."
  },
  {
    id: "iphone",
    label: "iPhone 17 Contest",
    instantOff: 0,
    code: "IPHONE17",
    discount: 0,
    description: "Get a chance to win brand new iPhone 17 post this booking."
  }
];

const FlightReviewPage = () => {
  const searchParams = useSearchParams();
  
  // Get parameters from URL
  const serviceId = searchParams.get('service_id');
  const returnServiceId = searchParams.get('return_service_id');
  const tripType = searchParams.get('tripType') as 'oneWay' | 'roundTrip' || 'oneWay';
  const numTravellers = parseInt(searchParams.get('travellers') || '1', 10);
  const classType = searchParams.get('class_type') || 'Economy';

  // Flight details state
  const [outboundFlight, setOutboundFlight] = useState<FlightServiceDetails | null>(null);
  const [returnFlight, setReturnFlight] = useState<FlightServiceDetails | null>(null);
  const [loadingFlights, setLoadingFlights] = useState(true);
  const [flightError, setFlightError] = useState<string | null>(null);

  // Saved profiles state
  const [savedProfiles, setSavedProfiles] = useState<ProfileData[]>([]);
  const [loadingProfiles, setLoadingProfiles] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Fetch saved profiles from backend
  useEffect(() => {
    const fetchSavedProfiles = async () => {
      try {
        setLoadingProfiles(true);
        setProfileError(null);
        
        const auth = getAuthFromStorage();
        if (!auth?.token) {
          console.warn('[Review] No auth token for fetching profiles');
          setLoadingProfiles(false);
          return;
        }

        console.log('[Review] Fetching co-travellers...');
        const coTravellers = await getCoTravellers(auth.token);
        
        // Transform backend response to ProfileData format
        const transformedProfiles: ProfileData[] = coTravellers.map((traveller) => ({
          id: traveller.traveller_id,
          customerName: traveller.customer_name,
          firstName: traveller.first_name,
          lastName: traveller.last_name,
          gender: traveller.gender,
          maritalStatus: traveller.marital_status,
          dateOfBirth: traveller.date_of_birth,
          email: traveller.email,
          phoneNumber: traveller.phone_number,
          address: traveller.address,
        }));
        
        setSavedProfiles(transformedProfiles);
        console.log('[Review] Co-travellers fetched successfully:', transformedProfiles);
      } catch (error) {
        console.error('[Review] Error fetching co-travellers:', error);
        setProfileError(error instanceof Error ? error.message : "Failed to load co-travellers");
      } finally {
        setLoadingProfiles(false);
      }
    };

    fetchSavedProfiles();
  }, []);

  // Fetch flight details
  useEffect(() => {
    const fetchFlightDetails = async () => {
      try {
        setLoadingFlights(true);
        setFlightError(null);
        
        const auth = getAuthFromStorage();
        console.log('[Review] Auth from storage:', auth);
        console.log('[Review] Token exists:', !!auth?.token);
        console.log('[Review] Token value:', auth?.token);
        
        if (!auth?.token) {
          console.error('[Review] No auth token found in storage');
          setFlightError("Authentication required");
          return;
        }

        if (!serviceId) {
          console.error('[Review] No service_id in URL params');
          setFlightError("No flight selected");
          return;
        }

        console.log('[Review] Fetching flight details for service_id:', serviceId);
        console.log('[Review] Using token:', auth.token);
        
        // Fetch outbound flight
        const outbound = await getFlightServiceDetails(serviceId, auth.token);
        setOutboundFlight(outbound);
        console.log('[Review] Outbound flight fetched successfully');

        // Fetch return flight if it's a round trip
        if (tripType === 'roundTrip' && returnServiceId) {
          console.log('[Review] Fetching return flight for service_id:', returnServiceId);
          const returnFlightData = await getFlightServiceDetails(returnServiceId, auth.token);
          setReturnFlight(returnFlightData);
          console.log('[Review] Return flight fetched successfully');
        }
      } catch (error) {
        console.error("[Review] Error fetching flight details:", error);
        setFlightError(error instanceof Error ? error.message : "Failed to load flight details");
      } finally {
        setLoadingFlights(false);
      }
    };

    fetchFlightDetails();
  }, [serviceId, returnServiceId, tripType]);

  // travellers initial: initialize based on numTravellers
  const [travellers, setTravellers] = useState<TravellerData[]>(() => {
    const initialTravellers: TravellerData[] = [];
    for (let i = 0; i < numTravellers; i++) {
      if (i < savedProfiles.length) {
        const profile = savedProfiles[i];
        initialTravellers.push({
          id: i + 1,
          saved: true,
          linkedProfileId: profile.id,
          firstName: profile.firstName,
          lastName: profile.lastName,
          gender: "",
          maritalStatus: "",
          dateOfBirth: ""
        });
      } else {
        initialTravellers.push({
          id: i + 1,
          saved: false,
          linkedProfileId: null,
          firstName: "",
          lastName: "",
          gender: "",
          maritalStatus: "",
          dateOfBirth: ""
        });
      }
    }
    return initialTravellers;
  });

  const [selectedProfiles, setSelectedProfiles] = useState<Set<string>>(
    new Set(travellers.filter(t => t.linkedProfileId !== null).map(t => t.linkedProfileId as string))
  );
  const [expanded, setExpanded] = useState<Set<number>>(
    new Set(travellers.filter(t => !t.saved).map(t => t.id))
  );
  
  const [contactDetails, setContactDetails] = useState<ContactDetails>({
    countryCode: "+91",
    mobile: "6303811202",
    email: "",
  });
  const [billingAddress, setBillingAddress] = useState<BillingAddress>({
    pincode: "502032",
    address: "Hyderabad",
    city: "Sangareddy",
    state: "Telangana",
  });
  const [addGST, setAddGST] = useState(false);
  const [selectedCancellation, setSelectedCancellation] = useState("free");
  const [selectedOfferId, setSelectedOfferId] = useState<string>(offers[1].id); // default SALE
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const router = useRouter();
  
  const pageRefs = {
    travellers: useRef<HTMLDivElement>(null),
    contact: useRef<HTMLDivElement>(null),
    billing: useRef<HTMLDivElement>(null),
  };
  const fieldRefs = useRef<FieldRefs>({});

  // helper: update a traveller field
  const updateTraveller = (
    id: number,
    field: keyof TravellerData,
    value: string | boolean | null
  ) => {
    setTravellers((prev) => prev.map((t) => (t.id === id ? { ...t, [field]: value } : t)));
  };

  // toggle expand/collapse of a traveller card
  const toggleExpand = (id: number) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // toggle selection of a saved profile chip
  const handleToggleProfile = (profile: ProfileData) => {
    const isSelected = selectedProfiles.has(profile.id);
    if (isSelected) {
      // deselect: find traveller linked to this profile and clear it
      setTravellers((prev) =>
        prev.map((t) =>
          t.linkedProfileId === profile.id ? { ...t, saved: false, linkedProfileId: null, firstName: "", lastName: "", gender: "", maritalStatus: "", dateOfBirth: "" } : t
        )
      );
      setSelectedProfiles((prev) => {
        const copy = new Set(prev);
        copy.delete(profile.id);
        return copy;
      });
      // ensure that traveller card for that slot is expanded for edit (if user wants to add new)
      return;
    }

    // selecting: find first un-saved traveller slot
    const freeSlot = travellers.find((t) => !t.saved);
    if (freeSlot) {
      setTravellers((prev) =>
        prev.map((t) =>
          t.id === freeSlot.id
            ? { 
                ...t, 
                saved: true, 
                linkedProfileId: profile.id, 
                firstName: profile.firstName, 
                lastName: profile.lastName,
                gender: profile.gender || "",
                maritalStatus: profile.maritalStatus || "",
                dateOfBirth: profile.dateOfBirth || ""
              }
            : t
        )
      );
      setSelectedProfiles((prev) => new Set(prev).add(profile.id));
      // collapse that slot
      setExpanded((prev) => {
        const copy = new Set(prev);
        copy.delete(freeSlot.id);
        return copy;
      });
    } else {
      // no free slot: optionally replace the last traveller (or show a toast). We'll replace the last unsaved/smallest index.
      // We'll replace the last traveller (ID largest) for convenience:
      const lastId = travellers[travellers.length - 1].id;
      setTravellers((prev) =>
        prev.map((t) =>
          t.id === lastId
            ? { 
                ...t, 
                saved: true, 
                linkedProfileId: profile.id, 
                firstName: profile.firstName, 
                lastName: profile.lastName,
                gender: profile.gender || "",
                maritalStatus: profile.maritalStatus || "",
                dateOfBirth: profile.dateOfBirth || ""
              }
            : t
        )
      );
      setSelectedProfiles((prev) => new Set(prev).add(profile.id));
      setExpanded((prev) => {
        const copy = new Set(prev);
        copy.delete(lastId);
        return copy;
      });
    }
  };

  // Continue pressed on traveller card => validate minimal fields, mark saved, collapse and open next
  const handleTravellerContinue = (id: number) => {
    const t = travellers.find((x) => x.id === id);
    if (!t) return;
    // minimal validation: firstName + lastName
    if (!t.firstName || !t.lastName) {
      alert("Please fill First & Last name before continuing.");
      setExpanded((prev) => new Set(prev).add(id));
      return;
    }

    // mark saved
    setTravellers((prev) => prev.map((x) => (x.id === id ? { ...x, saved: true } : x)));
    // collapse this
    setExpanded((prev) => {
      const copy = new Set(prev);
      copy.delete(id);
      return copy;
    });

    // open next traveller or move to next section
    const idx = travellers.findIndex((x) => x.id === id);
    const next = travellers[idx + 1];
    if (next) {
      setExpanded((prev) => new Set(prev).add(next.id));
      setTimeout(() => {
        const el = document.getElementById(`traveller-card-${next.id}`) as HTMLElement;
        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 120);
    } else {
      const el = pageRefs.contact.current;
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };


  // on Enter, move to next field in same traveller or finish the traveller
  const handleKeyDown = (travellerId: number, fieldIndex: number, e: KeyboardEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (e.key !== "Enter") return;
    e.preventDefault();

    const nextKey = `t${travellerId}-f${fieldIndex + 1}`;
    const nextEl = fieldRefs.current[nextKey];

    if (nextEl) {
      nextEl.focus();
      // place cursor at end (works for inputs)
      if (nextEl instanceof HTMLInputElement) {
        try {
          const len = nextEl.value?.length || 0;
          nextEl.setSelectionRange(len, len);
        } catch {}
      }
    }
  };

  // Clear traveller details and remove profile link
  const handleClearTraveller = (id: number) => {
    setTravellers((prev: TravellerData[]) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              saved: false,
              linkedProfileId: null,
              firstName: "",
              lastName: "",
              gender: "",
              maritalStatus: "",
              dateOfBirth: ""
            }
          : t
      )
    );

  // also remove any profile selection that referenced this traveller
  setSelectedProfiles((prev) => {
    // prev is a Set; make a shallow copy and remove any profile that was assigned to this traveller
    const copy = new Set(prev);
    // find the profile id (if any) that was linked to this traveller BEFORE we cleared travellers
    // NOTE: because setTravellers is async, we check the current travellers array synchronously
    const t = travellers.find((x) => x.id === id);
    if (t && t.linkedProfileId) copy.delete(t.linkedProfileId);
    return copy;
  });

  // Open the card so the user can immediately add new details if they want
  setExpanded((prev) => {
    const copy = new Set(prev);
    copy.add(id);
    return copy;
  });
};

  // Validation and Continue Handler
  const validateAndContinue = () => {
    // Validate all travellers have required fields
    for (const traveller of travellers) {
      if (!traveller.firstName || !traveller.lastName) {
        setAlertMessage("Please fill in all traveller details (First Name & Last Name are required)");
        return;
      }
      if (!traveller.gender) {
        setAlertMessage("Please select gender for all travellers");
        return;
      }
      if (!traveller.dateOfBirth) {
        setAlertMessage("Please provide date of birth for all travellers");
        return;
      }
    }

    // Validate contact details
    if (!contactDetails.mobile || !contactDetails.email) {
      setAlertMessage("Please fill in contact details (Mobile & Email are required)");
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(contactDetails.email)) {
      setAlertMessage("Please provide a valid email address");
      return;
    }

    // Validate billing address
    if (!billingAddress.pincode || !billingAddress.address || !billingAddress.city || !billingAddress.state) {
      setAlertMessage("Please fill in all billing address fields");
      return;
    }

    // All validations passed - prepare booking data
    if (!outboundFlight) {
      setAlertMessage("Flight data not available. Please try again.");
      return;
    }

    // Map cancellation selection to markup booleans
    let no_cancellation_free_markup = false;
    let no_reschedule_free_markup = false;
    
    if (selectedCancellation === 'free') {
      no_cancellation_free_markup = true;
      no_reschedule_free_markup = false;
    } else if (selectedCancellation === 'flex') {
      no_cancellation_free_markup = true;
      no_reschedule_free_markup = true;
    }

    // Prepare passengers data
    const passengers = travellers.map(t => ({
      name: `${t.firstName} ${t.lastName}`,
      age: t.dateOfBirth ? new Date().getFullYear() - new Date(t.dateOfBirth).getFullYear() : 0,
      gender: t.gender,
      nationality: "Indian", // Default for now
    }));

    // Prepare service IDs
    const service_ids = returnServiceId 
      ? [serviceId!, returnServiceId] 
      : [serviceId!];

    // Prepare booking data
    const bookingData = {
      tripType,
      class_type: classType as 'Economy' | 'Premium' | 'Business',
      from_station_id: outboundFlight.route.source.station_id,
      to_station_id: outboundFlight.route.destination.station_id,
      no_cancellation_free_markup,
      no_reschedule_free_markup,
      passengers,
      service_ids,
    };

    // Store in sessionStorage
    sessionStorage.setItem('bookingData', JSON.stringify(bookingData));

    // Navigate to seat selection
    router.push('/booking/add-ons/seat-selection');
  };

  // offers -> calculate instant off
  const currentOffer = offers.find((o: OfferData) => o.id === selectedOfferId) || offers[0];
  
  // Get price for the selected class type
  const getPriceForClass = (flight: FlightServiceDetails, classType: string): number => {
    const classLower = classType.toLowerCase();
    if (classLower.includes('business')) {
      return parseFloat(flight.business_price);
    } else if (classLower.includes('premium') && flight.premium_price) {
      return parseFloat(flight.premium_price);
    } else {
      return parseFloat(flight.economy_price);
    }
  };
  
  // Calculate fare based on flight data
  const calculateBaseFare = () => {
    if (!outboundFlight) return 0;
    
    const outboundPrice = getPriceForClass(outboundFlight, classType);
    const returnPrice = returnFlight ? getPriceForClass(returnFlight, classType) : 0;
    
    return (outboundPrice + returnPrice) * numTravellers;
  };
  
  const baseFare = calculateBaseFare();
  
  // Calculate cancellation and reschedule markup fees
  const cancellationMarkup = outboundFlight?.policy.no_cancellation_fee_markup 
    ? parseFloat(outboundFlight.policy.no_cancellation_fee_markup) * numTravellers 
    : 0;
  const rescheduleMarkup = outboundFlight?.policy.no_reschedule_fee_markup 
    ? parseFloat(outboundFlight.policy.no_reschedule_fee_markup) * numTravellers 
    : 0;
  
  // Add markup fees to base fare if selected
  let adjustedBaseFare = baseFare;
  if (selectedCancellation === 'free') {
    adjustedBaseFare += cancellationMarkup;
  } else if (selectedCancellation === 'flex') {
    adjustedBaseFare += cancellationMarkup + rescheduleMarkup;
  }
  
  const taxesAndFees = Math.round(adjustedBaseFare * 0.15); // 15% taxes
  const instantOff = currentOffer.instantOff * numTravellers;
  const totalAmount = adjustedBaseFare + taxesAndFees - instantOff;
  const originalAmount = adjustedBaseFare + taxesAndFees;

  // Helper functions
  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString('en-US', { weekday: 'short', day: '2-digit', month: 'short' });
  };

  const calculateDuration = (departure: string, arrival: string) => {
    const dep = new Date(departure);
    const arr = new Date(arrival);
    const diff = arr.getTime() - dep.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-50 to-slate-100">
      <Navbar />

      {/* Page body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* main column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Loading state */}
            {loadingFlights && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-4 text-slate-600">Loading flight details...</p>
              </div>
            )}

            {/* Error state */}
            {flightError && (
              <div className="bg-red-50 rounded-2xl shadow-sm border border-red-200 p-6">
                <p className="text-red-600 font-semibold">Error: {flightError}</p>
              </div>
            )}

            {/* Outbound Flight Details */}
            {!loadingFlights && !flightError && outboundFlight && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 bg-gradient-to-r from-slate-800 to-slate-900">
                  <h2 className="text-xl font-bold text-white flex items-center">
                    {outboundFlight.route.source.code} → {outboundFlight.route.destination.code}
                  </h2>
                  <p className="text-blue-100 text-sm mt-1">
                    {formatDate(outboundFlight.departure_time)} • 
                    {outboundFlight.route.stops.length === 0 ? ' Non-stop' : ` ${outboundFlight.route.stops.length} stop(s)`} • 
                    {' '}{calculateDuration(outboundFlight.departure_time, outboundFlight.arrival_time)}
                  </p>
                </div>

                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-orange-200 to-orange-300 rounded-xl flex items-center justify-center">
                        <Plane className="w-6 h-6 text-orange-700" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">{outboundFlight.airline_name}</p>
                        <p className="text-sm text-slate-500">{outboundFlight.flight_number}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-3xl font-bold text-slate-900">{formatTime(outboundFlight.departure_time)}</p>
                      <p className="text-sm font-medium text-slate-600 mt-1">{outboundFlight.route.source.city}</p>
                    </div>

                    <div className="flex-1 flex flex-col items-center px-4">
                      <Clock className="w-4 h-4 text-slate-400 mb-1" />
                      <p className="text-sm text-slate-500">{calculateDuration(outboundFlight.departure_time, outboundFlight.arrival_time)}</p>
                      <div className="w-full h-0.5 bg-gradient-to-r from-slate-300 via-blue-500 to-slate-300 my-2" />
                      <p className="text-xs text-emerald-600 font-medium">
                        {outboundFlight.route.stops.length === 0 ? 'Non-stop' : `${outboundFlight.route.stops.length} stop(s)`}
                      </p>
                    </div>

                    <div className="flex-1 text-right">
                      <p className="text-3xl font-bold text-slate-900">{formatTime(outboundFlight.arrival_time)}</p>
                      <p className="text-sm font-medium text-slate-600 mt-1">{outboundFlight.route.destination.city}</p>
                    </div>
                  </div>

                  <div className="mt-6 pt-6 border-t border-slate-200">
                    <div className="flex items-center justify-between text-sm flex-wrap gap-4">
                      <div className="flex items-center text-slate-600">
                        <Luggage className="w-4 h-4 mr-2" />
                        <span>Cabin: 7 kg per adult</span>
                      </div>
                      <div className="flex items-center text-slate-600">
                        <Briefcase className="w-4 h-4 mr-2" />
                        <span>Check-in: 15 kg per piece</span>
                      </div>
                      {Array.isArray(outboundFlight.vehicle.amenities) && outboundFlight.vehicle.amenities.length > 0 && (
                        <div className="flex items-center text-slate-600">
                          <Info className="w-4 h-4 mr-2" />
                          <span>{outboundFlight.vehicle.amenities.join(', ')}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Return Flight Details */}
            {!loadingFlights && !flightError && returnFlight && tripType === 'roundTrip' && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 bg-gradient-to-r from-indigo-800 to-indigo-900">
                  <h2 className="text-xl font-bold text-white flex items-center">
                    {returnFlight.route.source.code} → {returnFlight.route.destination.code} (Return)
                  </h2>
                  <p className="text-blue-100 text-sm mt-1">
                    {formatDate(returnFlight.departure_time)} • 
                    {returnFlight.route.stops.length === 0 ? ' Non-stop' : ` ${returnFlight.route.stops.length} stop(s)`} • 
                    {' '}{calculateDuration(returnFlight.departure_time, returnFlight.arrival_time)}
                  </p>
                </div>

                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-indigo-200 to-indigo-300 rounded-xl flex items-center justify-center">
                        <Plane className="w-6 h-6 text-indigo-700" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">{returnFlight.airline_name}</p>
                        <p className="text-sm text-slate-500">{returnFlight.flight_number}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-3xl font-bold text-slate-900">{formatTime(returnFlight.departure_time)}</p>
                      <p className="text-sm font-medium text-slate-600 mt-1">{returnFlight.route.source.city}</p>
                    </div>

                    <div className="flex-1 flex flex-col items-center px-4">
                      <Clock className="w-4 h-4 text-slate-400 mb-1" />
                      <p className="text-sm text-slate-500">{calculateDuration(returnFlight.departure_time, returnFlight.arrival_time)}</p>
                      <div className="w-full h-0.5 bg-gradient-to-r from-slate-300 via-indigo-500 to-slate-300 my-2" />
                      <p className="text-xs text-emerald-600 font-medium">
                        {returnFlight.route.stops.length === 0 ? 'Non-stop' : `${returnFlight.route.stops.length} stop(s)`}
                      </p>
                    </div>

                    <div className="flex-1 text-right">
                      <p className="text-3xl font-bold text-slate-900">{formatTime(returnFlight.arrival_time)}</p>
                      <p className="text-sm font-medium text-slate-600 mt-1">{returnFlight.route.destination.city}</p>
                    </div>
                  </div>

                  <div className="mt-6 pt-6 border-t border-slate-200">
                    <div className="flex items-center justify-between text-sm flex-wrap gap-4">
                      <div className="flex items-center text-slate-600">
                        <Luggage className="w-4 h-4 mr-2" />
                        <span>Cabin: 7 kg per adult</span>
                      </div>
                      <div className="flex items-center text-slate-600">
                        <Briefcase className="w-4 h-4 mr-2" />
                        <span>Check-in: 15 kg per piece</span>
                      </div>
                      {Array.isArray(returnFlight.vehicle.amenities) && returnFlight.vehicle.amenities.length > 0 && (
                        <div className="flex items-center text-slate-600">
                          <Info className="w-4 h-4 mr-2" />
                          <span>{returnFlight.vehicle.amenities.join(', ')}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Flight Details: toned down header */}
            {!loadingFlights && !flightError && !outboundFlight && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-6 py-4 bg-gradient-to-r from-slate-800 to-slate-900">
                <h2 className="text-xl font-bold text-white flex items-center">
                  Lucknow → New Delhi
                </h2>
                <p className="text-blue-100 text-sm mt-1">Mon, 27 Oct • Non-stop • 1h 30m • Economy</p>
              </div>

              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-orange-200 to-orange-300 rounded-xl flex items-center justify-center">
                      <Plane className="w-6 h-6 text-orange-700" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">Air India Express</p>
                      <p className="text-sm text-slate-500">IX 1618</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-3xl font-bold text-slate-900">19:30</p>
                    <p className="text-sm font-medium text-slate-600 mt-1">LKO - Lucknow</p>
                    <p className="text-xs text-slate-500">Chaudhary Charan Singh Airport</p>
                    <p className="text-xs text-slate-500">Terminal 3</p>
                  </div>

                  <div className="flex-1 flex flex-col items-center px-4">
                    <Clock className="w-4 h-4 text-slate-400 mb-1" />
                    <p className="text-sm text-slate-500">1h 30m</p>
                    <div className="w-full h-0.5 bg-gradient-to-r from-slate-300 via-blue-500 to-slate-300 my-2" />
                    <p className="text-xs text-emerald-600 font-medium">Non-stop</p>
                  </div>

                  <div className="flex-1 text-right">
                    <p className="text-3xl font-bold text-slate-900">21:00</p>
                    <p className="text-sm font-medium text-slate-600 mt-1">DEL - New Delhi</p>
                    <p className="text-xs text-slate-500">Indira Gandhi Airport</p>
                    <p className="text-xs text-slate-500">Terminal 1</p>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-slate-200 flex items-center justify-between text-sm">
                  <div className="flex items-center text-slate-600">
                    <Luggage className="w-4 h-4 mr-2" />
                    <span>Cabin: 7 kg per adult</span>
                  </div>
                  <div className="flex items-center text-slate-600">
                    <Briefcase className="w-4 h-4 mr-2" />
                    <span>Check-in: 15 kg per piece, 1 piece per adult</span>
                  </div>
                </div>
              </div>
            </div>
            )}

            {/* Cancellation options */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900 flex items-center">
                  <Shield className="w-5 h-5 mr-2 text-slate-700" />
                   Refund On Cancellation
                </h3>
                <span className="text-xs text-emerald-600 font-semibold px-2 py-1 bg-emerald-50 rounded-full">Trusted by travellers</span>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div
                    onClick={() => setSelectedCancellation("free")}
                    className={`relative p-5 rounded-xl border-2 cursor-pointer transition-all ${
                      selectedCancellation === "free" ? "border-sky-400 bg-sky-50 shadow-md" : "border-slate-200 hover:border-slate-300 hover:shadow"
                    }`}
                  >
                    {selectedCancellation === "free" && (
                      <div className="absolute top-3 right-3 w-6 h-6 bg-sky-600 rounded-full flex items-center justify-center">
                        <Check className="w-4 h-4 text-white" />
                      </div>
                    )}
                    <div className="flex items-center space-x-2 mb-3">
                      <Shield className="w-5 h-5 text-sky-600" />
                      <span className="font-bold text-slate-900">Free Cancellation</span>
                      <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-semibold">Most Popular</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-900 mb-1">
                      ₹{outboundFlight?.policy.no_cancellation_fee_markup || '819'}
                      <span className="text-sm text-slate-500">/traveller</span>
                    </p>
                    <ul className="space-y-2 text-sm text-slate-600 mt-4">
                      <li className="flex items-start">
                        <Check className="w-4 h-4 text-emerald-500 mr-2 mt-0.5 flex-shrink-0" />
                        <span>Instant refund of full amount</span>
                      </li>
                      <li className="flex items-start">
                        <Check className="w-4 h-4 text-emerald-500 mr-2 mt-0.5 flex-shrink-0" />
                        <span>Cancel up to {outboundFlight?.policy.cancellation_window || 24}hrs before departure</span>
                      </li>
                      <li className="flex items-start">
                        <Check className="w-4 h-4 text-emerald-500 mr-2 mt-0.5 flex-shrink-0" />
                        <span>No-questions-asked refund</span>
                      </li>
                      <li className="flex items-start">
                        <Check className="w-4 h-4 text-emerald-500 mr-2 mt-0.5 flex-shrink-0" />
                        <span>24x7 priority customer service</span>
                      </li>
                    </ul>
                  </div>

                  <div
                    onClick={() => setSelectedCancellation("flex")}
                    className={`relative p-5 rounded-xl border-2 cursor-pointer transition-all ${
                      selectedCancellation === "flex" ? "border-sky-400 bg-sky-50 shadow-md" : "border-slate-200 hover:border-slate-300 hover:shadow"
                    }`}
                  >
                    {selectedCancellation === "flex" && (
                      <div className="absolute top-3 right-3 w-6 h-6 bg-sky-600 rounded-full flex items-center justify-center">
                        <Check className="w-4 h-4 text-white" />
                      </div>
                    )}
                    <div className="flex items-center space-x-2 mb-3">
                      <Shield className="w-5 h-5 text-emerald-600" />
                      <span className="font-bold text-slate-900">Free Cancellation + Rescheduling</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-900 mb-1">
                      ₹{outboundFlight?.policy.no_reschedule_fee_markup || '1119'}
                      <span className="text-sm text-slate-500">/traveller</span>
                    </p>
                    <ul className="space-y-2 text-sm text-slate-600 mt-4">
                      <li className="flex items-start">
                        <Check className="w-4 h-4 text-emerald-500 mr-2 mt-0.5 flex-shrink-0" />
                        <span>Instant refund of full amount</span>
                      </li>
                      <li className="flex items-start">
                        <Check className="w-4 h-4 text-emerald-500 mr-2 mt-0.5 flex-shrink-0" />
                        <span>Change date, airline & even sector for free up to {outboundFlight?.policy.cancellation_window || 24}hrs before</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="mt-4 p-4 bg-slate-50 rounded-lg flex items-start">
                  <input
                    type="checkbox"
                    checked={selectedCancellation === "none"}
                    onChange={() => setSelectedCancellation("none")}
                    className="mt-1"
                  />
                  <label className="ml-3 text-sm text-slate-600">
                    I don&apos;t want Free Cancellation. Pay{' '}
                    <span className="font-semibold">₹{outboundFlight?.policy.cancellation_fee || '4300'}</span> if you cancel and{' '}
                    <span className="font-semibold">₹{outboundFlight?.policy.reschedule_fee || '0'}</span> if you reschedule
                  </label>
                </div>
              </div>
            </div>

            {/* Traveller Details */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden" ref={pageRefs.travellers}>
              <div className="px-6 py-4 border-b border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 flex items-center">
                  <Users className="w-5 h-5 mr-2 text-slate-700" />
                  Traveller Details
                </h3>
                <p className="text-sm text-slate-500 mt-1">Choose from saved profiles or add new passengers</p>
              </div>

              <div className="p-6 space-y-4">
                <div className="mb-2 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start">
                  <Info className="w-5 h-5 text-amber-600 mr-3 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-amber-800">
                    Please ensure your name matches your govt. ID (Aadhaar, Passport or Driver&apos;s License).
                  </p>
                </div>

                {/* Saved profiles chips */}
                <div>
                  <p className="text-sm font-semibold text-slate-700 mb-3">Saved Profiles</p>
                  {loadingProfiles && (
                    <p className="text-sm text-slate-500 mb-3">Loading profiles...</p>
                  )}
                  {profileError && (
                    <p className="text-sm text-red-600 mb-3">Error loading profiles: {profileError}</p>
                  )}
                  <div className="flex flex-wrap gap-3 mb-4">
                    {savedProfiles.map((p) => {
                      const isSel = selectedProfiles.has(p.id);
                      return (
                        <button
                          key={p.id}
                          onClick={() => handleToggleProfile(p)}
                          className={`px-4 py-2 rounded-lg border-2 text-sm font-medium flex items-center space-x-2 transition ${
                            isSel
                              ? "border-sky-500 bg-sky-50 text-sky-700"
                              : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                          }`}
                        >
                          {isSel ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                          <span>{p.firstName} {p.lastName}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Traveller cards */}
                <div className="space-y-4">
                {travellers.map((traveller, idx) => {
                    const isOpen = expanded.has(traveller.id);

                    return (
                    <div
                        id={`traveller-card-${traveller.id}`}
                        key={traveller.id}
                        className={`p-5 bg-slate-50 rounded-xl border border-slate-200 ${isOpen ? "ring-2 ring-sky-100" : ""}`}
                    >
                        <div
                        // clicking header toggles open (but clicking the Clear button below won't toggle)
                        onClick={(e) => {
                            // avoid toggling when Clear is clicked
                            const target = e.target as Element;
                            if (target.closest("[data-clear-btn]")) return;
                            setExpanded((prev) => {
                            const copy = new Set(prev);
                            if (copy.has(traveller.id)) copy.delete(traveller.id);
                            else copy.add(traveller.id);
                            return copy;
                            });
                        }}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => { if (e.key === "Enter") { setExpanded(p=> { const c=new Set(p); c.add(traveller.id); return c; }); } }}
                        className="flex items-center justify-between mb-4 cursor-pointer"
                        >
                        <h4 className="font-semibold text-slate-900 flex items-center space-x-3">
                            <span className="text-sm text-slate-500">Adult {idx + 1}</span>
                            {traveller.saved && <span className="text-sm text-emerald-600">✓ {traveller.firstName} {traveller.lastName}</span>}
                        </h4>

                        <div className="flex items-center space-x-3">
                            {/* Clear always visible */}
                            <button
                            data-clear-btn
                            onClick={(e) => {
                                e.stopPropagation();
                                handleClearTraveller(traveller.id);
                            }}
                            className="text-sm text-slate-600 hover:text-slate-800"
                            title="Clear this traveller's details"
                            >
                            Clear
                            </button>

                            {/* show small hint when collapsed */}
                            {!isOpen ? (
                            <span className="text-sm px-3 py-1 bg-white border border-slate-200 rounded-md text-slate-600">Edit</span>
                            ) : (
                            <span className="text-sm px-3 py-1 bg-white border border-slate-200 rounded-md text-slate-600">Open</span>
                            )}
                        </div>
                        </div>

                        {/* expanded form */}
                        {isOpen && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* First Name (fieldIndex 0) */}
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">First name<span className="text-red-500">*</span></label>
                <input
                  ref={(el) => {
                    if (el) fieldRefs.current[`t${traveller.id}-f0`] = el;
                  }}
                  type="text"
                  value={traveller.firstName}
                  onChange={(e) => updateTraveller(traveller.id, "firstName", e.target.value)}
                  onKeyDown={(e) => handleKeyDown(traveller.id, 0, e)}
                  placeholder="Enter first name"
                  maxLength={50}
                  minLength={1}
                  required
                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-400 text-slate-900"
                />
              </div>

              {/* Last Name (fieldIndex 1) */}
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Last name<span className="text-red-500">*</span></label>
                <input
                  ref={(el) => {
                    if (el) fieldRefs.current[`t${traveller.id}-f1`] = el;
                  }}
                  type="text"
                  value={traveller.lastName}
                  onChange={(e) => updateTraveller(traveller.id, "lastName", e.target.value)}
                  onKeyDown={(e) => handleKeyDown(traveller.id, 1, e)}
                  placeholder="Enter last name"
                  maxLength={50}
                  minLength={1}
                  required
                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-400 text-slate-900"
                />
              </div>

              {/* Gender (fieldIndex 2) */}
              <div className="relative">
                <label className="block text-xs font-medium text-slate-600 mb-1">Gender</label>
                <select
                  ref={(el) => {
                    if (el) fieldRefs.current[`t${traveller.id}-f2`] = el;
                  }}
                  value={traveller.gender || ""}
                  onChange={(e) => updateTraveller(traveller.id, "gender", e.target.value)}
                  onKeyDown={(e) => handleKeyDown(traveller.id, 2, e)}
                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-400 appearance-none text-slate-900 font-medium"
                >
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
                <ChevronDown className="absolute right-3 top-9 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>

              {/* Marital Status (fieldIndex 3) */}
              <div className="relative">
                <label className="block text-xs font-medium text-slate-600 mb-1">Marital status</label>
                <select
                  ref={(el) => {
                    if (el) fieldRefs.current[`t${traveller.id}-f3`] = el;
                  }}
                  value={traveller.maritalStatus || ""}
                  onChange={(e) => updateTraveller(traveller.id, "maritalStatus", e.target.value)}
                  onKeyDown={(e) => handleKeyDown(traveller.id, 3, e)}
                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-400 appearance-none text-slate-900 font-medium"
                >
                  <option value="">Select</option>
                  <option value="Single">Single</option>
                  <option value="Married">Married</option>
                  <option value="Other">Other</option>
                </select>
                <ChevronDown className="absolute right-3 top-9 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>

              {/* Date of Birth (fieldIndex 4) */}
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Date of birth</label>
                <input
                  ref={(el) => {
                    if (el) fieldRefs.current[`t${traveller.id}-f4`] = el;
                  }}
                  type="date"
                  value={traveller.dateOfBirth || ""}
                  onChange={(e) => updateTraveller(traveller.id, "dateOfBirth", e.target.value)}
                  onKeyDown={(e) => handleKeyDown(traveller.id, 4, e)}
                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-400 text-slate-900"
                />
              </div>
            </div>
                        )}
                    </div>
                    );
                })}
                </div>
              </div>
            </div>

            {/* Contact Details */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden" ref={pageRefs.contact}>
              <div className="px-6 py-4 border-b border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 flex items-center">
                  <Lock className="w-5 h-5 mr-2 text-slate-700" />
                  Contact Details
                </h3>
                <p className="text-sm text-slate-500 mt-1">Your ticket & flight information will be sent here</p>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="relative">
                    <label className="block text-xs font-medium text-slate-600 mb-1">Country Code</label>
                    <select
                      value={contactDetails.countryCode}
                      onChange={(e) => setContactDetails({ ...contactDetails, countryCode: e.target.value })}
                      className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-400 focus:border-transparent appearance-none text-slate-900 font-medium"
                    >
                      <option value="+91">India (+91)</option>
                      <option value="+1">USA (+1)</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-9 w-4 h-4 text-slate-400 pointer-events-none" />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Mobile Number</label>
                    <input
                      type="tel"
                      value={contactDetails.mobile}
                      onChange={(e) => setContactDetails({ ...contactDetails, mobile: e.target.value })}
                      className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-400 focus:border-transparent text-slate-900"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-slate-600 mb-1">Email</label>
                    <input
                      type="email"
                      value={contactDetails.email}
                      onChange={(e) => setContactDetails({ ...contactDetails, email: e.target.value })}
                      placeholder="your@email.com"
                      className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-400 focus:border-transparent text-slate-900"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Billing address with State dropdown */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden" ref={pageRefs.billing}>
              <div className="px-6 py-4 border-b border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 flex items-center">
                  <Briefcase className="w-5 h-5 mr-2 text-slate-700" />
                  Billing Address
                </h3>
                <p className="text-sm text-slate-500 mt-1">Provide your billing address (mandatory)</p>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Pincode</label>
                    <input
                      type="text"
                      value={billingAddress.pincode}
                      onChange={(e) => setBillingAddress({ ...billingAddress, pincode: e.target.value })}
                      className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-400 focus:border-transparent text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Address</label>
                    <input
                      type="text"
                      value={billingAddress.address}
                      onChange={(e) => setBillingAddress({ ...billingAddress, address: e.target.value })}
                      className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-400 focus:border-transparent text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">City</label>
                    <input
                      type="text"
                      value={billingAddress.city}
                      onChange={(e) => setBillingAddress({ ...billingAddress, city: e.target.value })}
                      className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-400 focus:border-transparent text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">State</label>
                    <select
                      value={billingAddress.state}
                      onChange={(e) => setBillingAddress({ ...billingAddress, state: e.target.value })}
                      className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-400 focus:border-transparent appearance-none text-slate-900 font-medium"
                    >
                      <option value="">Select State</option>
                      {indianStates.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <ChevronDown className="absolute right-3 top-9 w-4 h-4 text-slate-400 pointer-events-none" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Offers card */}
                {/* Offers Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="p-6">
                        <h3 className="text-lg font-bold text-slate-900 flex items-center mb-4">
                            <Ticket className="w-5 h-5 mr-3 text-black-600"/>
                            Offers For You
                        </h3>
                        <div className="relative mb-4">
                            <input type="text" placeholder="Have a promocode?" className="w-full px-4 py-3 pr-24 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                            <button className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 text-sm font-semibold text-blue-600 hover:text-blue-700">Redeem</button>
                        </div>
                        <div className="space-y-3">
                            {offers.map((offer: OfferData) => (
                                <div key={offer.id} className="flex items-start cursor-pointer" onClick={() => setSelectedOfferId(offer.id)}>
                                    <input type="radio" name="offer" checked={selectedOfferId === offer.id} readOnly className="mt-1" />
                                    <div className="ml-3">
                                        <p className="font-semibold text-slate-800 flex items-center">{offer.code} <span className="ml-2 px-2 py-0.5 text-xs bg-emerald-100 text-emerald-700 rounded-md">Save ₹{offer.discount}</span></p>
                                        <p className="text-xs text-slate-500">{offer.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

              {/* Fare Summary */}
              <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 bg-gradient-to-r from-slate-50 to-slate-100">
                  <h3 className="text-lg font-semibold text-slate-900 flex items-center">
                        <Receipt className="w-5 h-5 mr-3 text-black-600"/>
                        Fare Summary
                    </h3>
                  <p className="text-slate-500 text-sm ml-8">{numTravellers} {numTravellers === 1 ? 'Traveller' : 'Travellers'}</p>
                </div>

                <div className="p-6 space-y-4">
                  <div className="flex justify-between items-center"><span className="text-slate-600">Fare Type</span><span className="font-semibold text-emerald-600">Partially Refundable</span></div>
                  <div className="flex justify-between items-center"><span className="text-slate-600">Base Fare</span><span className="font-semibold text-slate-900">₹{baseFare.toLocaleString('en-IN')}</span></div>
                  {selectedCancellation === 'free' && cancellationMarkup > 0 && (
                    <div className="flex justify-between items-center"><span className="text-slate-600">Cancellation Protection</span><span className="font-semibold text-slate-900">₹{cancellationMarkup.toLocaleString('en-IN')}</span></div>
                  )}
                  {selectedCancellation === 'flex' && rescheduleMarkup > 0 && (
                    <div className="flex justify-between items-center"><span className="text-slate-600">Cancellation + Reschedule Protection</span><span className="font-semibold text-slate-900">₹{(cancellationMarkup + rescheduleMarkup).toLocaleString('en-IN')}</span></div>
                  )}
                  <div className="flex justify-between items-center"><span className="text-slate-600">Taxes & Fees</span><span className="font-semibold text-slate-900">₹{taxesAndFees.toLocaleString('en-IN')}</span></div>
                  <div className="flex justify-between items-center text-emerald-600"><span className="font-medium">Instant Off</span><span className="font-semibold">-₹{instantOff.toLocaleString('en-IN')}</span></div>
                  
                  <div className="pt-4 border-t-2 border-slate-200">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold text-slate-900">Total Amount</span>
                      <span className="text-2xl font-bold text-slate-900">₹{totalAmount.toLocaleString('en-IN')}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 line-through text-right">₹{originalAmount.toLocaleString('en-IN')}</p>
                  </div>

                  {/* Alert Message */}
                  {alertMessage && (
                    <div className="mt-4">
                      <ElegantAlert
                        message={alertMessage}
                        type="error"
                        onClose={() => setAlertMessage(null)}
                      />
                    </div>
                  )}

                  <div className="-mt-3 relative z-10">
                    <button 
                      onClick={validateAndContinue}
                      className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold py-4 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
                    >
                      Continue
                    </button>
                  </div>

                  <div className="pt-4 border-t border-slate-200">
                    <div className="flex items-start space-x-2">
                      <Shield className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">100% Safe Payment Process</p>
                        <div className="flex items-center space-x-2 mt-2">
                          <div className="px-2 py-1 bg-slate-100 rounded text-xs font-medium text-slate-600">UPI</div>
                          <div className="px-2 py-1 bg-slate-100 rounded text-xs font-medium text-slate-600">Credit Card</div>
                          <div className="px-2 py-1 bg-slate-100 rounded text-xs font-medium text-slate-600">Net Banking</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4">
                    <p className="text-xs text-slate-500 leading-relaxed">
                      By clicking on continue, I confirm that I have read, understood, and agree with the{' '}
                      <a href="#" className="text-blue-600 hover:underline">Fare Rules</a>,{' '}
                      <a href="#" className="text-blue-600 hover:underline">Privacy Policy</a> and{' '}
                      <a href="#" className="text-blue-600 hover:underline">Terms of Use</a>.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 bg-gradient-to-r from-amber-400 to-orange-500 rounded-2xl p-4 shadow-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                    <Clock className="w-5 h-5 text-orange-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-bold text-sm">Lock Price @ ₹329</p>
                    <p className="text-amber-100 text-xs">Hold this fare for 24 hours</p>
                  </div>
                </div>
              </div>

            </div>
          </div> {/* end sidebar */}
        </div>
      </div>
    </div>
  );
};

export default FlightReviewPage;