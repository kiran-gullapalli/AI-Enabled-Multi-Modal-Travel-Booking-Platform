// frontend/apps/apiEndpoints.ts
// Central place to store all backend API endpoints.

const BASE_URL = "http://127.0.0.1:8000";

export const API = {
  REGISTER: `${BASE_URL}/auth/register/`,
  VERIFY_OTP: `${BASE_URL}/auth/verify-otp/`,
  RESEND_OTP: `${BASE_URL}/auth/resend-otp/`,
  LOGIN: `${BASE_URL}/auth/login/`,
  LOGOUT: `${BASE_URL}/auth/logout/`,
  CHECK_USERNAME: `${BASE_URL}/auth/check-username/`,
  CHECK_EMAIL: `${BASE_URL}/auth/check-email/`,
  FORGOT_PASSWORD: `${BASE_URL}/auth/forgot-password/`,
  RESET_PASSWORD: `${BASE_URL}/auth/reset-password/`,
  GOOGLE_LOGIN: `${BASE_URL}/auth/google-login/`,
  MICROSOFT_LOGIN: `${BASE_URL}/auth/microsoft-login/`,
  GITHUB_LOGIN: `${BASE_URL}/auth/github-login/`,


  // Booking Search Endpoints
  SEARCH_FLIGHTS: `${BASE_URL}/bookings/search/flights`,    // No trailing slash
  SEARCH_TRAINS: `${BASE_URL}/bookings/search/trains/`,     // Has trailing slash
  SEARCH_BUSES: `${BASE_URL}/bookings/search/buses/`,        // No trailing slash (check backend)
  
  // Flight Service Details
  FLIGHT_SERVICE_DETAILS: (serviceId: string) => `${BASE_URL}/services/flight-services/${serviceId}/`,
  
  // User Management - Co-travellers
  CO_TRAVELLERS: `${BASE_URL}/user_management/co-travellers/`,
};


// Train Search Inputs
export type SearchTrainsParams = {
  source: string;
  destination: string;
  date: string;         // YYYY-MM-DD
  class_type?: string;  // optional ("Sleeper", etc.)
  authToken: string;    // REQUIRED
  csrf: string;         // REQUIRED
};

// Train Search Outputs
export type SearchTrainsResult = {
  mode: "train";
  count: number;
  results: Array<{
    service_id: string;
    provider_name: string;
    train_name: string;
    train_number: string;
    source: string;
    destination: string;
    departure_time: string; // ISO
    arrival_time: string;   // ISO
    amenities: string[];
    stops: string[];
    rating: number;
    no_of_reviews: number;
    class_type: string;
    price: number;
    available_seats: number;
    bookable: boolean;
  }>;
};

// Bus Search Inputs
export type SearchBusesParams = {
  source: string;
  destination: string;
  date: string;      // YYYY-MM-DD
  authToken: string; // REQUIRED
  csrf: string;      // REQUIRED
};

// Bus Search Outputs
export type SearchBusesResult = Array<{
  service_id: string;
  route: {
    route_id: string;
    source: {
      station_id: string;
      name: string;
      code: string;
      city: string;
      state: string;
      BusStations: any[];
    };
    destination: {
      station_id: string;
      name: string;
      code: string;
      city: string;
      state: string;
      BusStations: any[];
    };
    distance_km: number;
    estimated_duration: string;
    stops: Array<{
      stop_order: number;
      station: {
        station_id: string;
        name: string;
        code: string;
        city: string;
        state: string;
        BusStations: any[];
      };
      price_to_destination: string;
      duration_to_destination: string;
    }>;
  };
  departure_time: string;
  arrival_time: string;
  status: string;
  current_sleeper_price: number | null;
  current_non_sleeper_price: number | null;
  available_seats: any[];
  total_available: number;
}>;

export interface APIFlightResponse {
  service_id: string;
  flight_number: string;
  airline_name: string;
  aircraft_model: string;
  route: string;          // UUID reference to route
  vehicle: string;        // UUID reference to vehicle
  policy: string;         // UUID reference to policy
  departure_time: string; // ISO timestamp
  arrival_time: string;   // ISO timestamp
  status: string;         // "Scheduled", etc.
  base_price: string;     // Decimal as string
  business_price: string; // Decimal as string
  premium_price: string;  // Decimal as string
  economy_price: string;  // Decimal as string
  available_seats: any[]; // Array of seat objects (we'll ignore for now)
}

export interface FlightSearchResponse {
  mode?: string;      // "flight" (optional)
  count?: number;     // total count (optional)
  results?: APIFlightResponse[]; // Can be array directly or under results
}

// Flight Service Details Response
export interface StationInfo {
  station_id: string;
  name: string;
  code: string;
  city: string;
  state: string;
  BusStations: any[];
}

export interface RouteStop {
  stop_order: number;
  station: StationInfo;
  price_to_destination: string;
  duration_to_destination: string;
}

export interface FlightRouteDetails {
  route_id: string;
  source: StationInfo;
  destination: StationInfo;
  distance_km: number;
  estimated_duration: string;
  stops: RouteStop[];
}

export interface FlightVehicleDetails {
  vehicle_id: string;
  registration_no: string;
  model: string;
  capacity: number;
  amenities: any[] | Record<string, any>;
  status: string;
}

export interface FlightPolicyDetails {
  policy_id: string;
  cancellation_window: number;
  cancellation_fee: string;
  reschedule_allowed: boolean;
  reschedule_fee: string;
  no_show_penalty: string;
  terms_conditions: string;
  no_cancellation_fee_markup: string | null;
  no_reschedule_fee_markup: string | null;
}

export interface FlightServiceDetails {
  service_id: string;
  route: FlightRouteDetails;
  vehicle: FlightVehicleDetails;
  policy: FlightPolicyDetails;
  flight_number: string;
  airline_name: string;
  aircraft_model: string;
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
  dynamic_pricing_enabled: boolean;
  dynamic_factor: number;
  departure_time: string;
  arrival_time: string;
  status: string;
  total_capacity: number;
  booked_seats: number;
  created_at: string;
  updated_at: string;
  provider_user_id: string;
}

type SearchFlightsParams = {
  source: string;        // e.g., "DEL"
  destination: string;   // e.g., "BOM"
  date: string;          // "YYYY-MM-DD"
  classType?: string;    // optional: "Economy" | "Premium" | "Business" (not used for now)
  signal?: AbortSignal;  // optional abort support
  token?: string;        // optional auth token
  csrfToken?: string;    // optional CSRF token
};

const _flightCache = new Map<string, FlightSearchResponse>();
export const clearFlightCache = () => _flightCache.clear();

const buildKey = (p: SearchFlightsParams) =>
  JSON.stringify({ s: p.source, d: p.destination, dt: p.date, c: p.classType ?? "" });

// Train Search API
export async function fetchTrains(
  params: SearchTrainsParams,
  init?: RequestInit
): Promise<SearchTrainsResult> {
  const q = new URLSearchParams({
    source: params.source,
    destination: params.destination,
    date: params.date,
  });
  // Only add class_type if provided and not "All Class"
  if (params.class_type && params.class_type !== "All Class") {
    q.set("class_type", params.class_type);
  }

  const headers: HeadersInit = {
    accept: "application/json",
    Authorization: `Token ${params.authToken}`,
  };
  
  // CSRF token optional for GET (usually not needed)
  if (params.csrf) {
    headers["X-CSRFTOKEN"] = params.csrf;
  }

  const res = await fetch(`${API.SEARCH_TRAINS}?${q.toString()}`, {
    method: "GET",
    headers,
    credentials: "omit",  // Omit cookies to avoid CORS issues
    cache: "no-store",
    mode: "cors",
    ...init,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Train search failed (${res.status}): ${text || res.statusText}`);
  }
  return res.json();
}

// Bus Search API 
export async function fetchBuses(
  params: SearchBusesParams,
  init?: RequestInit
): Promise<SearchBusesResult> {
  const q = new URLSearchParams({
    source: params.source,
    destination: params.destination,
    date: params.date,
  });

  const headers: HeadersInit = {
    accept: "application/json",
    Authorization: `Token ${params.authToken}`,
  };
  
  // CSRF token optional for GET (usually not needed)
  if (params.csrf) {
    headers["X-CSRFTOKEN"] = params.csrf;
  }

  const res = await fetch(`${API.SEARCH_BUSES}?${q.toString()}`, {
    method: "GET",
    headers,
    credentials: "omit",  // Omit cookies to avoid CORS issues
    cache: "no-store",
    mode: "cors",
    ...init,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Bus search failed (${res.status}): ${text || res.statusText}`);
  }
  return res.json();
}

// Flight Search API
export async function searchFlights(params: SearchFlightsParams): Promise<FlightSearchResponse> {
  const { source, destination, date, signal, token, csrfToken } = params;
  const key = buildKey(params);
  if (_flightCache.has(key)) return _flightCache.get(key)!;

  const url = new URL(API.SEARCH_FLIGHTS);
  url.searchParams.set("source", source);
  url.searchParams.set("destination", destination);
  url.searchParams.set("date", date);
  // Omit classType parameter for now as per user request

  const headers: Record<string, string> = {
    accept: "application/json",
  };
  
  // Add Authorization header if token is provided
  if (token) {
    headers["Authorization"] = `Token ${token}`;
  }
  
  // CSRF token in header if provided (not in URL params)
  if (csrfToken) {
    headers["X-CSRFTOKEN"] = csrfToken;
  }

  const res = await fetch(url.toString(), {
    method: "GET",
    headers,
    credentials: "omit",  // Omit cookies to avoid CORS issues
    cache: "no-store",
    mode: "cors",
    signal,
  });

  if (!res.ok) {
    // propagate a nice error
    const text = await res.text().catch(() => "");
    throw new Error(`Flight search failed (${res.status}): ${text || res.statusText}`);
  }

  const rawData = await res.json();
  
  // Handle both array response and object response
  let data: FlightSearchResponse;
  if (Array.isArray(rawData)) {
    // Backend returned array directly
    data = {
      results: rawData,
      count: rawData.length,
      mode: 'flight'
    };
  } else {
    // Backend returned object with results
    data = rawData;
  }
  
  _flightCache.set(key, data);
  return data;
}

// Fetch Flight Service Details
export async function getFlightServiceDetails(
  serviceId: string,
  token: string,
  csrfToken?: string
): Promise<FlightServiceDetails> {
  const headers: HeadersInit = {
    "accept": "application/json",
    "Authorization": `Token ${token}`,
  };
  
  if (csrfToken) {
    headers["X-CSRFTOKEN"] = csrfToken;
  }

  const url = API.FLIGHT_SERVICE_DETAILS(serviceId);
  console.log('=== FLIGHT SERVICE DETAILS API CALL ===');
  console.log('[API] URL:', url);
  console.log('[API] Service ID:', serviceId);
  console.log('[API] Token length:', token?.length);
  console.log('[API] Token preview:', token ? `${token.substring(0, 10)}...` : 'none');
  console.log('[API] Full token:', token);
  console.log('[API] Headers:', JSON.stringify(headers, null, 2));
  console.log('[API] Authorization header:', headers['Authorization']);
  
  // Test if token matches the working curl command
  const expectedToken = '4oB5ZiStupb68RQucCPs48xWUgqJiZl8QDtVeen2';
  console.log('[API] Token matches expected:', token === expectedToken);
  console.log('=======================================');

  const res = await fetch(url, {
    method: "GET",
    headers,
    credentials: "omit",  // Omit cookies to avoid CORS preflight issues
    cache: "no-store",
    mode: "cors",
  });

  console.log('[API] Response status:', res.status);
  console.log('[API] Response URL:', res.url);

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    console.error('[API] Error response:', text);
    throw new Error(`Failed to fetch flight service details (${res.status}): ${text || res.statusText}`);
  }

  const data = await res.json();
  console.log('[API] Flight service data received');
  return data;
}

// Interface for co-traveller from backend
export interface CoTravellerResponse {
  traveller_id: string;
  customer_name: string;
  first_name: string;
  last_name: string;
  gender: string;
  marital_status: string;
  date_of_birth: string;
  email?: string;
  phone_number?: string;
  address?: string;
}

// Fetch co-travellers from backend
export async function getCoTravellers(token: string): Promise<CoTravellerResponse[]> {
  const headers: HeadersInit = {
    "accept": "application/json",
    "Authorization": `Token ${token}`,
  };

  const url = API.CO_TRAVELLERS;
  console.log('[API] Fetching co-travellers from:', url);

  try {
    const res = await fetch(url, {
      method: "GET",
      headers,
      credentials: "omit",
      cache: "no-store",
      mode: "cors",
    });

    console.log('[API] Co-travellers response status:', res.status);

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      console.error('[API] Error fetching co-travellers:', text);
      throw new Error(`Failed to fetch co-travellers (${res.status}): ${text || res.statusText}`);
    }

    const data = await res.json();
    console.log('[API] Co-travellers data received:', data);
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('[API] Exception while fetching co-travellers:', error);
    throw error;
  }
}

export default API;

