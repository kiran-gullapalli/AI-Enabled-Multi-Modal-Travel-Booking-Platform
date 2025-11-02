import os
import json
import random
import uuid
from datetime import datetime, timedelta
import subprocess
import json
import requests
# ==========================
# Configuration
# ==========================
API_URL = "http://127.0.0.1:8000/services/bus-services/"
AUTH_TOKEN = "GZdM2YqwuQF7vm1oTEvyCGowopE1lNgLmG61fIAB"  # 🔒 Replace with your actual token
NUM_SERVICES = 1                     # Number of random services to create
START_DATE = datetime(2025, 11, 23)  # Starting date for random schedules

# ==========================
# Static Bus Station Data
# ==========================
BUS_STATIONS = json.load(open("BusStopsList.json"))

import random
import json
import subprocess
from datetime import timedelta

class BusServiceLoader:
    def __init__(self, api_url, token):
        self.api_url = api_url
        self.token = token

    def random_city_pair(self):
        """Pick two distinct cities."""
        return random.sample(BUS_STATIONS, 2)

    def random_vehicle(self):
        return {
            "registration_no": f"{random.choice(['DL', 'MH', 'KA', 'TS'])}{random.randint(1,99):02d}AB{random.randint(1000,9999)}",
            "model": random.choice(["Volvo AC Sleeper", "Scania Comfort", "Ashok Leyland Semi-Sleeper"]),
            "capacity": random.choice([30, 40, 45]),
            "amenities": {
                "wifi": random.choice([True, False]),
                "charging_ports": True,
                "water_bottle": True
            },
            "status": "Active"
        }

    def random_policy(self):
        return {
            "cancellation_window": random.choice([6, 12]),
            "cancellation_fee": "150.00",
            "reschedule_allowed": True,
            "reschedule_fee": "100.00",
            "no_show_penalty": "200.00",
            "terms_conditions": "Full refund for cancellation up to window hours before departure.",
            "no_cancellation_fee_markup": "0.00",
            "no_reschedule_fee_markup": "0.00"
        }

    def add_point_times(self, points, base_time, spacing_minutes, mode="depart"):
        """Add boarding/dropoff times to points."""
        result = []
        for i, p in enumerate(points):
            offset = (i + 1) * spacing_minutes
            if mode == "depart":
                time = base_time + timedelta(minutes=offset)
            else:
                time = base_time - timedelta(minutes=(len(points) - i) * spacing_minutes)
            result.append({
                "name": p["name"],
                "code": p["code"],
                "time": time.strftime("%Y-%m-%dT%H:%M:%SZ")
            })
        return result

    def random_intermediate_stops(self, source_city, dest_city):
        """Pick 1–3 intermediate stops different from source & destination."""
        available = [s for s in BUS_STATIONS if s not in (source_city, dest_city)]
        count = random.randint(1, min(3, len(available)))
        return random.sample(available, count)

    def create_service_payload(self, date):
        source_city, dest_city = self.random_city_pair()
        intermediate_stops = self.random_intermediate_stops(source_city, dest_city)

        # Route order: [source → intermediate stops → destination]
        all_stops =  [source_city]+intermediate_stops+[dest_city]

        # Random times
        dep_time = date.replace(hour=random.randint(5, 22), minute=0, second=0)
        total_travel_hrs = random.randint(6, 14)
        arr_time = dep_time + timedelta(hours=total_travel_hrs)

        # Calculate spacing between stops
        stop_gap = total_travel_hrs / (len(all_stops) - 1)
        stop_list = []
        base_price = random.randint(500, 1200)

        for i, stop in enumerate(all_stops):
            stop_time = dep_time + timedelta(hours=i * stop_gap)
            spacing = random.randint(5, 10)
            # Each stop gets its own pickup/dropoff points
            pickup_points = self.add_point_times(stop["points"], stop_time, spacing, "depart")
            stop_list.append({
                "station": {
                    "name": stop["name"],
                    "code": stop["code"],
                    "city": stop["city"],
                    "state": stop["state"],
                    "BusStations": pickup_points
                },
                "stop_order": i + 1
            })

        # Source and destination details (first & last stops)
        source = stop_list[0]["station"]
        destination = stop_list[-1]["station"]
        all_stops = stop_list[1:-1]  # Intermediate stops only
        vehicle = self.random_vehicle()
        policy = self.random_policy()

        return {
            "route": {
                "source": source,
                "destination": destination,
                "stops": all_stops,
                "distance_km": random.randint(100, 1200),
                "estimated_duration": f"{total_travel_hrs:02d}:00:00"
            },
            "bus_number": random.randint(1000, 9999),
            "bus_travels_name": random.choice([
                "RedBus Travels", "BlueLine Coaches",
                "ExpressWay Buses", "CityLink Travels"
            ]),
            "vehicle": vehicle,
            "policy": policy,
            "departure_time": dep_time.strftime("%Y-%m-%dT%H:%M:%SZ"),
            "arrival_time": arr_time.strftime("%Y-%m-%dT%H:%M:%SZ"),
            "status": "Scheduled",
            "num_rows_sleeper": 5,
            "num_columns_sleeper": 2,
            "num_rows_non_sleeper": 6,
            "num_columns_non_sleeper": 4,
            "base_price": f"{base_price}.00",
            "sleeper_price": f"{random.randint(800, 1600)}.00",
            "non_sleeper_price": f"{random.randint(400, 1000)}.00",
            "dynamic_pricing_enabled": random.choice([True, False]),
            "dynamic_factor": round(random.uniform(1.0, 1.3), 2)
        }

    def post_service(self, payload):
        json_data = json.dumps(payload)
        print(f"📡 {payload['route']['source']['city']} ➜ {payload['route']['destination']['city']} "
              f"({len(payload['route']['stops'])} stops)")
        subprocess.run([
            "curl", "-X", "POST", self.api_url,
            "-H", "Content-Type: application/json",
            "-H", f"Authorization: Bearer {self.token}",
            "-d", json_data
        ])

    def load_random_services(self, num_services, start_date):
        for i in range(num_services):
            date = start_date + timedelta(days=i)
            payload = self.create_service_payload(date)
            self.post_service(payload)

class FlightSeeder:
    def __init__(self, api_url: str, auth_token: str, num_flights: int = 10, start_date: str = None):
        self.api_url = api_url
        self.auth_token = auth_token
        self.num_flights = num_flights
        self.start_date = datetime.fromisoformat(start_date) if start_date else datetime.utcnow()
        
        # Basic airport dataset
        self.airports = json.load(open("Airportslist.json"))

    def _generate_flight_times(self):
        departure = self.start_date + timedelta(hours=random.randint(6, 72))
        duration_hours = random.randint(1, 3)
        duration_minutes = random.choice([0, 15, 30, 45])
        arrival = departure + timedelta(hours=duration_hours, minutes=duration_minutes)
        return departure, arrival, f"{duration_hours:02}:{duration_minutes:02}:00"

    def _generate_flight_number(self):
        return f"AI{random.randint(100, 999)}"

    def _generate_vehicle(self):
        aircraft_models = ["Airbus A320", "Boeing 737", "Airbus A321neo", "Boeing 787"]
        return {
            "registration_no": f"VT-{random.choice(['ALQ','BXN','CKD','DLZ','EPH'])}",
            "model": random.choice(aircraft_models),
            "capacity": random.choice([150, 180, 200]),
            "status": "Active"
        }

    def _generate_policy(self):
        return {
            "cancellation_window": 24,
            "cancellation_fee": "1500.00",
            "reschedule_allowed": True,
            "reschedule_fee": "1000.00",
            "no_show_penalty": "2000.00",
            "terms_conditions": "Standard airline terms apply.",
            "no_cancellation_fee_markup": "0.00",
            "no_reschedule_fee_markup": "0.00"
        }

    def _generate_prices(self):
        base = random.randint(3500, 7000)
        return {
            "base_price": str(base),
            "business_price": str(int(base * 2.5)),
            "premium_price": str(int(base * 1.8)),
            "economy_price": str(base)
        }

    def _create_payload(self):
        source, destination = random.sample(self.airports, 2)
        departure, arrival, duration = self._generate_flight_times()
        prices = self._generate_prices()

        return {
            "route": {
                "source": source,
                "destination": destination,
                "distance_km": random.randint(300, 2000),
                "estimated_duration": duration,
                "stops": []
            },
            "vehicle": self._generate_vehicle(),
            "policy": self._generate_policy(),
            "flight_number": self._generate_flight_number(),
            "airline_name": random.choice(["Air India", "IndiGo", "Vistara", "SpiceJet", "Akasa Air"]),
            "aircraft_model": random.choice(["Airbus A320", "Boeing 737", "A321neo"]),
            "num_rows_business": 5,
            "num_columns_business": 4,
            "num_rows_premium": 10,
            "num_columns_premium": 6,
            "num_rows_economy": 20,
            "num_columns_economy": 6,
            **prices,
            "dynamic_pricing_enabled": random.choice([True, False]),
            "dynamic_factor": round(random.uniform(1.0, 1.5), 2),
            "departure_time": departure.isoformat() + "Z",
            "arrival_time": arrival.isoformat() + "Z",
            "status": "Scheduled"
        }

    def upload(self):
        for i in range(self.num_flights):
            payload = self._create_payload()
            json_data = json.dumps(payload)
            print(f"🛫 Creating flight {i+1}/{self.num_flights}: {payload['flight_number']}")

            # Build curl command
            cmd = [
                "curl",
                "-X", "POST",
                self.api_url,
                "-H", f"Authorization: Bearer {self.auth_token}",
                "-H", "Content-Type: application/json",
                "-d", json_data
            ]

            # Execute curl
            result = subprocess.run(cmd, capture_output=True, text=True)
            if result.returncode == 0:
                print(f"✅ Response: {result.stdout}")
            else:
                print(f"❌ Curl failed: {result.stderr}")

class TrainSeeder:
    def __init__(self, api_url: str, auth_token: str, num_trains: int = 10, start_date: str = None):
        self.api_url = api_url
        self.auth_token = auth_token
        self.num_trains = num_trains
        self.start_date = datetime.fromisoformat(start_date) if start_date else datetime.utcnow()
        
        # Sample station dataset matching the Station schema (ignoring BusStations)
        self.stations = json.load(open("TrainStationsList.json"))

    def _generate_train_times(self):
        """Generates departure, arrival, and duration for a train journey."""
        departure = self.start_date + timedelta(hours=random.randint(6, 168)) # Trains can be scheduled further out
        duration_hours = random.randint(5, 48) # Train journeys are longer
        duration_minutes = random.choice([0, 15, 30, 45])
        arrival = departure + timedelta(hours=duration_hours, minutes=duration_minutes)
        return departure, arrival, f"{duration_hours:02}:{duration_minutes:02}:00"

    def _generate_train_number(self):
        """Generates a random 5-digit train number."""
        return f"{random.randint(10000, 99999)}"

    def _generate_bogies_config_and_capacity(self):
        """Generates bogie configuration and calculates total capacity."""
        config = {}
        total_capacity = 0
        
        # Define seats per bogie
        seats_per = {
            'Sleeper': 72,
            'ThirdAC': 72,
            'SecondAC': 54
        }
        
        # Randomly add bogie types
        if random.choice([True, True, False]): # High chance of Sleeper
            count = random.randint(5, 10)
            config['Sleeper'] = {'count': count, 'seats_per_bogie': seats_per['Sleeper']}
            total_capacity += count * seats_per['Sleeper']

        if random.choice([True, False]): # Medium chance of ThirdAC
            count = random.randint(2, 5)
            config['ThirdAC'] = {'count': count, 'seats_per_bogie': seats_per['ThirdAC']}
            total_capacity += count * seats_per['ThirdAC']
            
        if random.choice([True, False, False]): # Lower chance of SecondAC
            count = random.randint(1, 3)
            config['SecondAC'] = {'count': count, 'seats_per_bogie': seats_per['SecondAC']}
            total_capacity += count * seats_per['SecondAC']

        # Ensure at least one bogie type exists
        if not config:
            count = random.randint(5, 10)
            config['Sleeper'] = {'count': count, 'seats_per_bogie': seats_per['Sleeper']}
            total_capacity += count * seats_per['Sleeper']
            
        return config, total_capacity

    def _generate_vehicle(self, total_capacity: int):
        """Generates vehicle details for the train (locomotive)."""
        loco_models = ["WAP-7", "WAG-9", "WDP-4D", "WAP-4"]
        return {
            "registration_no": f"{random.choice(loco_models)} {random.randint(30000, 39999)}",
            "model": random.choice(loco_models),
            "capacity": total_capacity, # Total train capacity
            "amenities": {}, # As per schema, just an object
            "status": "Active"
        }

    def _generate_policy(self):
        """Generates a sample cancellation policy for trains."""
        return {
            "cancellation_window": 4, # 4 hours before departure
            "cancellation_fee": "120.00",
            "reschedule_allowed": True,
            "reschedule_fee": "100.00",
            "no_show_penalty": "500.00",
            "terms_conditions": "Standard railway terms apply.",
            "no_cancellation_fee_markup": "0.00",
            "no_reschedule_fee_markup": "0.00"
        }

    def _generate_prices(self, bogie_config: dict):
        """Generates prices based on available bogie classes."""
        # Base price is for the lowest class, typically Sleeper
        base = random.randint(400, 1500)
        prices = {
            "base_price": str(base)
        }

        if 'Sleeper' in bogie_config:
            prices["sleeper_price"] = str(base)
        
        if 'ThirdAC' in bogie_config:
            prices["third_ac_price"] = str(int(base * 2.2))
            
        if 'SecondAC' in bogie_config:
            prices["second_ac_price"] = str(int(base * 3.5))

        return prices

    def _create_payload(self):
        """Creates the full JSON payload for the TrainServiceCreate API."""
        source, destination = random.sample(self.stations, 2)
        departure, arrival, duration = self._generate_train_times()
        print(duration)
        bogies_config, total_capacity = self._generate_bogies_config_and_capacity()
        prices = self._generate_prices(bogies_config)
        vehicle = self._generate_vehicle(total_capacity)
        policy = self._generate_policy()

        return {
            "route": {
                "source": source,
                "destination": destination,
                "distance_km": random.randint(200, 3000),
                "estimated_duration": duration,
                "stops": [] # Keeping stops simple, as in FlightSeeder
            },
            "vehicle": vehicle,
            "policy": policy,
            "train_name": random.choice(["Rajdhani Express", "Shatabdi Express", "Duronto Express", "Garib Rath", "Sampark Kranti"]),
            "train_number": self._generate_train_number(),
            "bogies_config": bogies_config,
            **prices,
            "dynamic_pricing_enabled": random.choice([True, False]),
            "dynamic_factor": round(random.uniform(1.0, 1.3), 2),
            "departure_time": departure.isoformat() + "Z",
            "arrival_time": arrival.isoformat() + "Z",
            "status": "Scheduled"
        }

    def upload(self):
        """Runs the seeder to create the specified number of trains."""
        for i in range(self.num_trains):
            payload = self._create_payload()
            json_data = json.dumps(payload, indent=2) # Pretty-print JSON for logging
            print(json_data)
            print(f"🚂 Creating train {i+1}/{self.num_trains}: {payload['train_name']} ({payload['train_number']})")
            # print(json_data) # Uncomment to see the full payload

            # Build curl command
            cmd = [
                "curl",
                "-X", "POST",
                self.api_url,
                "-H", f"Authorization: Bearer {self.auth_token}",
                "-H", "Content-Type: application/json",
                "-d", json_data
            ]

            # Execute curl
            try:
                result = subprocess.run(cmd, capture_output=True, text=True, check=True)
                print(f"✅ Response: {result.stdout}")
            except subprocess.CalledProcessError as e:
                print(f"❌ Curl failed (return code {e.returncode}):")
                print(f"   Stdout: {e.stdout}")
                print(f"   Stderr: {e.stderr}")
            except Exception as e:
                print(f"❌ An unexpected error occurred: {e}")
# Run Script
# ==========================
if __name__ == "__main__":
    loader = BusServiceLoader(API_URL, AUTH_TOKEN)
    loader.load_random_services(1, START_DATE)
    # seeder = FlightSeeder("http://127.0.0.1:8000/services/flight-services/", AUTH_TOKEN, num_flights=50, start_date=START_DATE.isoformat())
    # seeder.upload()
    # train_seeder = TrainSeeder("http://127.0.0.1:8000/services/train-services/", AUTH_TOKEN, num_trains=1, start_date=START_DATE.isoformat())
    # train_seeder.upload()