# bookings/views.py
from datetime import datetime
from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import viewsets, status,exceptions
from django.db.models import F,Value,JSONField,IntegerField,OuterRef,Subquery
from decimal import Decimal
from django.contrib.contenttypes.models import ContentType
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.decorators import action, api_view, permission_classes
from .permissions import IsAdmin, IsServiceProvider, IsCustomer
from rest_framework.response import Response
from django.utils.dateparse import parse_date
from django.db.models import Q,Min
from rest_framework.views import APIView
from drf_yasg.utils import swagger_auto_schema
from drf_yasg import openapi
from .serializers import BusServiceSeatAvailabilitySerializer,TrainSearchResultSerializer,FlightSearchResultSerializer,FlightServiceSeatAvailabilitySerializer
from .models import Booking, BookingPassenger, Ticket, BookingStatus
from .serializers import (
    BookingSerializer,
    BookingPassengerSerializer,
    TicketSerializer,
    BookingStatusSerializer,
    BookingCreateSerializer,
    BookingPassengerCreateSerializer, BookingCreateResponseSerializer
)

from services.models import (
    BusService,
    BusSeat,
    TrainService,
    TrainSeat,
    FlightService,
    FlightSeat,
    Station,RouteStop,Route
)
from services.serializers import TrainServiceSerializer
from payments.models import Transaction, Refund, LoyaltyWallet
from user_management.models import ServiceProvider

SERVICE_MAP = {
    "Bus": (BusService, BusSeat, "seat_type", "bus_service"),
    "Train": (TrainService, TrainSeat, "class_type", "train_service"),
    "Flight": (FlightService, FlightSeat, "seat_class", "flight_service"),
}


SERVICE_MODEL_MAP = {
    'bus': BusService,
    'train': TrainService,
    'flight': FlightService,
}

class BookingViewSet(viewsets.ModelViewSet):
    """
    Booking endpoints for creating and managing bookings.
    Handles Bus, Train, and Flight bookings through a unified interface.
    """
    queryset = Booking.objects.all().select_related(
        'content_type', 'ticket'
    ).prefetch_related(
        'passengers', 'status_logs'
    ).order_by("-created_at")
    permission_classes = [IsAuthenticated, IsCustomer]

    def get_serializer_class(self):
        """
        Return the appropriate serializer class based on the action.
        """
        if self.action == 'create':
            return BookingCreateSerializer
        return BookingSerializer

    def get_queryset(self):
        user = self.request.user
        
        # if user.isAdmin:
        #     return self.queryset
        return self.queryset.filter(customer=user)

    @swagger_auto_schema(
        operation_summary="Create a new booking (Pending Payment)",
        responses={
            status.HTTP_201_CREATED: BookingCreateResponseSerializer, 
            status.HTTP_400_BAD_REQUEST: openapi.Response("Validation Error / Bad Request"),
            status.HTTP_404_NOT_FOUND: openapi.Response("Service not found"),
            status.HTTP_409_CONFLICT: openapi.Response("Conflict (e.g., seats not available)"),
        }
    )
    @transaction.atomic
    def create(self, request, *args, **kwargs):
        """
        Create a new booking (Pending Payment).

        This endpoint locks the required seats/segments, calculates the price,
        and creates the Booking and BookingPassenger records.
        """
        user = request.user
        
        # 1. Validate input
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        validated_data = serializer.validated_data

        # 2. Get and validate common data
        service_model_name = validated_data.get("service_model")
        service_id = validated_data.get("service_id")
        passengers_data = validated_data.get("passengers", [])
        class_type = validated_data.get('class_type')
        num_passengers = len(passengers_data)
        no_cancellation_free_markup = validated_data.get('no_cancellation_free_markup', False)
        no_reschedule_free_markup = validated_data.get('no_reschedule_free_markup', False)
        email = validated_data.get('email')
        phone_number = validated_data.get('phone_number')
        # Train-specific data
        from_station_id = validated_data.get('from_station_id')
        to_station_id = validated_data.get('to_station_id')
        from_station = None
        to_station = None

        # 3. Get Service Model and ContentType
        ServiceModel = SERVICE_MODEL_MAP[service_model_name]
        try:
            content_type = ContentType.objects.get_for_model(ServiceModel)
            if service_model_name == 'train':
                if not from_station_id or not to_station_id:
                    raise exceptions.ValidationError("from_station_id and to_station_id are required for train bookings.")
                from_station = Station.objects.get(station_id=from_station_id)
                to_station = Station.objects.get(station_id=to_station_id)

        except ContentType.DoesNotExist:
            return Response({"detail": "Service model configuration error."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        except Station.DoesNotExist:
             return Response({"detail": "Invalid from_station_id or to_station_id."}, status=status.HTTP_404_NOT_FOUND)

        # 4. Lock service and create Booking object FIRST
        try:
            # Lock the service row
            service = ServiceModel.objects.select_for_update().get(service_id=service_id)
            
            # --- REFACTORED LOGIC ---
            # 5. Create Booking object FIRST
            # We create it with a temporary total, then update it after
            # the helper function calculates the real price.
            booking = Booking.objects.create(
                customer=user,
                provider=service.provider_user_id, # Assuming service has a provider
                content_type=content_type,
                object_id=service.service_id,
                total_amount=Decimal('0.0'), # Will be updated
                status="Pending",
                payment_status="Pending",
                no_cancellation_free_markup=no_cancellation_free_markup,
                no_reschedule_free_markup=no_reschedule_free_markup,
                source_id_id = from_station_id,
                destination_id_id=to_station_id, 
                class_type=class_type,
                email=email,
                phone_number=phone_number,

            )

            # 6. Delegate to helper, passing the new booking
            booking_details = {}

            if service_model_name == 'bus':
                booking_details = self._handle_bus_booking(
                    booking, service, passengers_data, class_type,
                    no_cancellation_free_markup, no_reschedule_free_markup
                )
                service.booked_seats = F('booked_seats') + num_passengers
                service.save(update_fields=["booked_seats", "updated_at"])
            
            elif service_model_name == 'flight':
                booking_details = self._handle_flight_booking(
                    booking, service, passengers_data, class_type
                )
                service.booked_seats = F('booked_seats') + num_passengers
                service.save(update_fields=["booked_seats", "updated_at"])

            elif service_model_name == 'train':
                booking_details = self._handle_train_booking(
                    booking, service, passengers_data, class_type, 
                    from_station_id, to_station_id
                )
                # Note: Train helper updates segment counts internally

            # 7. Update Booking with final amount
            booking.total_amount = booking_details['total_amount']
            booking.save(update_fields=['total_amount', 'updated_at'])
            # --- END REFACTORED LOGIC ---

        except ServiceModel.DoesNotExist:
            return Response({"detail": f"{service_model_name.capitalize()} service not found."}, status=status.HTTP_404_NOT_FOUND)
        except (ValueError, exceptions.ValidationError) as e:
            # transaction.atomic() will roll back the booking creation
            return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        except exceptions.PermissionDenied as e:
            # transaction.atomic() will roll back
            return Response({"detail": str(e)}, status=status.HTTP_409_CONFLICT)
        except Exception as e:
            # transaction.atomic() will roll back
            return Response({"detail": f"An unexpected error occurred: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        # 8. Log status and return response
        BookingStatus.objects.create(
            booking=booking, 
            status="Pending", 
            remarks="Booking created; awaiting payment."
        )

        # 9. Prepare the response
        response_data = {
            "booking": BookingSerializer(booking).data, # Use BookingSerializer here
            "assigned_seats": booking_details['assigned_seats'],
            "payment_next": "/api/payments/confirm/ (POST booking_id)",
        }
        
        return Response(
            response_data,
            status=status.HTTP_201_CREATED,
        )

    # --- Helper Functions (Now accept 'booking' object) ---

    def _handle_bus_booking(self, booking: Booking, service: BusService, passengers_data: list, class_type: str, no_cancellation_free_markup: bool, no_reschedule_free_markup: bool):
        """
        Handles seat locking, passenger creation, and price calculation for a BusService.
        """
        total_amount = Decimal('0.0')
        passenger_db_data = []  # Data for bulk_create
        assigned_seats = []
        seats_to_update = []  # BusSeat objects

        passenger_map = {p['seat_no']: p for p in passengers_data if p.get('seat_no')}
        passengers_auto_assign = [p for p in passengers_data if not p.get('seat_no')]
        
        price_markup_multiplier = Decimal('1.0')
        if no_cancellation_free_markup:
            price_markup_multiplier += service.policy.no_cancellation_fee_markup
        if no_reschedule_free_markup:
            price_markup_multiplier += service.policy.no_reschedule_fee_markup

        # 1. Process requested seats
        if passenger_map:
            requested_seats = list(
                BusSeat.objects.select_for_update().filter(
                    bus_service=service, 
                    seat_number__in=passenger_map.keys()
                )
            )
            if len(requested_seats) != len(passenger_map):
                raise ValueError("One or more requested seats not found.")

            for seat in requested_seats:
                if seat.is_booked:
                    raise exceptions.PermissionDenied(f"Requested seat {seat.seat_number} is already booked.")
                seat.is_booked = True
                seats_to_update.append(seat)
                total_amount += seat.price
                p_data = passenger_map[seat.seat_number]
                passenger_db_data.append({
                    "name": p_data.get('name'), "age": p_data.get('age'),
                    "gender": p_data.get('gender'), "seat_no": seat.seat_number,
                    "document_id": p_data.get('document_id'),
                })
                assigned_seats.append(seat.seat_number)

        # 2. Process auto-assigned seats
        if passengers_auto_assign:
            filter_q = Q(bus_service=service, is_booked=False)
            if class_type:
                filter_q &= Q(seat_type=class_type)
            else:
                raise ValueError("class_type is required for auto-assigning bus seats.")
            
            available_seats = list(
                BusSeat.objects.select_for_update()
                .filter(filter_q)
                .exclude(seat_number__in=passenger_map.keys())
                .order_by('seat_number')
                [:len(passengers_auto_assign)]
            )
            if len(available_seats) < len(passengers_auto_assign):
                raise exceptions.PermissionDenied(f"Not enough available seats of type {class_type}.")

            for i, p_data in enumerate(passengers_auto_assign):
                seat = available_seats[i]
                seat.is_booked = True
                seats_to_update.append(seat)
                total_amount += seat.price
                passenger_db_data.append({
                    "name": p_data.get('name'), "age": p_data.get('age'),
                    "gender": p_data.get('gender'), "seat_no": seat.seat_number,
                    "document_id": p_data.get('document_id'),
                })
                assigned_seats.append(seat.seat_number)

        # --- MODIFIED LOGIC ---
        # 3. Create Passenger objects in bulk, now with the booking
        passengers_to_create = [
            BookingPassenger(booking=booking, **p_data) 
            for p_data in passenger_db_data
        ]
        created_passengers = BookingPassenger.objects.bulk_create(passengers_to_create)

        # 4. Map created passengers back to their seats
        passenger_map_by_seat = {p.seat_no: p for p in created_passengers}
        
        for seat in seats_to_update:
            passenger = passenger_map_by_seat.get(seat.seat_number)
            if passenger:
                seat.booking_passenger = passenger
            else:
                raise ValueError(f"Failed to find created passenger for seat {seat.seat_number}")
        # --- END MODIFIED LOGIC ---

        # 5. Save all seat updates at once
        BusSeat.objects.bulk_update(seats_to_update, ['is_booked', 'booking_passenger'])

        return {
            'total_amount': total_amount * price_markup_multiplier,
            'assigned_seats': assigned_seats
            # No need to return passengers, they are linked to the booking
        }

    def _handle_flight_booking(self, booking: Booking, service: FlightService, passengers_data: list, class_type: str):
        """
        Handles seat locking, passenger creation, and price calculation for a FlightService.
        """
        total_amount = Decimal('0.0')
        passenger_db_data = []
        assigned_seats = []
        seats_to_update = []

        passenger_map = {p['seat_no']: p for p in passengers_data if p.get('seat_no')}
        passengers_auto_assign = [p for p in passengers_data if not p.get('seat_no')]

        # 1. Process requested seats
        if passenger_map:
            requested_seats = list(
                FlightSeat.objects.select_for_update().filter(
                    flight_service=service, 
                    seat_number__in=passenger_map.keys()
                )
            )
            if len(requested_seats) != len(passenger_map):
                raise ValueError("One or more requested seats not found.")

            for seat in requested_seats:
                if seat.is_booked:
                    raise exceptions.PermissionDenied(f"Requested seat {seat.seat_number} is already booked.")
                seat.is_booked = True
                seats_to_update.append(seat)
                total_amount += seat.price
                p_data = passenger_map[seat.seat_number]
                passenger_db_data.append({
                    "name": p_data.get('name'), "age": p_data.get('age'),
                    "gender": p_data.get('gender'), "seat_no": seat.seat_number,
                    "document_id": p_data.get('document_id'),
                })
                assigned_seats.append(seat.seat_number)

        # 2. Process auto-assigned seats
        if passengers_auto_assign:
            if not class_type:
                raise ValueError("class_type is required for auto-assigning flight seats.")
                
            available_seats = list(
                FlightSeat.objects.select_for_update()
                .filter(flight_service=service, is_booked=False, seat_class=class_type)
                .exclude(seat_number__in=passenger_map.keys())
                .order_by('seat_number')
                [:len(passengers_auto_assign)]
            )
            if len(available_seats) < len(passengers_auto_assign):
                raise exceptions.PermissionDenied(f"Not enough available seats for class {class_type}.")

            for i, p_data in enumerate(passengers_auto_assign):
                seat = available_seats[i]
                seat.is_booked = True
                seats_to_update.append(seat)
                total_amount += seat.price
                passenger_db_data.append({
                    "name": p_data.get('name'), "age": p_data.get('age'),
                    "gender": p_data.get('gender'), "seat_no": seat.seat_number,
                    "document_id": p_data.get('document_id'),
                })
                assigned_seats.append(seat.seat_number)

        # --- ADDED PASSENGER LOGIC ---
        # 3. Create Passenger objects
        passengers_to_create = [
            BookingPassenger(booking=booking, **p_data) 
            for p_data in passenger_db_data
        ]
        created_passengers = BookingPassenger.objects.bulk_create(passengers_to_create)

        # 4. Map passengers to seats
        passenger_map_by_seat = {p.seat_no: p for p in created_passengers}
        for seat in seats_to_update:
            passenger = passenger_map_by_seat.get(seat.seat_number)
            if passenger:
                # Assuming FlightSeat has this field, just like BusSeat
                seat.booking_passenger = passenger 
            else:
                raise ValueError(f"Failed to find created passenger for seat {seat.seat_number}")
        # --- END ADDED LOGIC ---

        # 5. Bulk update seats
        FlightSeat.objects.bulk_update(seats_to_update, ['is_booked', 'booking_passenger'])

        return {
            'total_amount': total_amount, # No markup for flights in this logic
            'assigned_seats': assigned_seats
        }

    def _handle_train_booking(self, booking: Booking, service: TrainService, passengers_data: list, class_type: str, from_station_id: str, to_station_id: str):
        """
        Handles segment-based locking and price calculation for a TrainService.
        """
        num_passengers = len(passengers_data)
        
        # Stations are already validated in create()
        from_station = booking.from_station
        to_station = booking.to_station

        # 1. Get segment indices
        all_stops = service.get_full_stop_list()
        start_order = next((order for order, station in all_stops if station.station_id == from_station.station_id), None)
        end_order = next((order for order, station in all_stops if station.station_id == to_station.station_id), None)

        if start_order is None or end_order is None or start_order >= end_order:
            raise ValueError("Invalid station route. 'from_station' must be before 'to_station'.")
            
        segment_indices_to_book = list(range(start_order, end_order))
        num_segments_total = service.segments.count()
        if num_segments_total == 0:
            raise exceptions.ValidationError("This train service has not been configured correctly (no segments found).")

        # 2. Calculate Price
        price_per_passenger = service.get_price_for_journey(from_station, to_station, class_type)
        if price_per_passenger is None:
            raise ValueError("Could not calculate price for this journey.")
        total_amount = price_per_passenger * num_passengers

        # 3. Check aggregate availability
        class_field_map = {'Sleeper': 'sleeper', 'SecondAC': 'second_ac', 'ThirdAC': 'third_ac'}
        if class_type not in class_field_map:
            raise ValueError(f"Invalid class_type for train: {class_type}")
            
        field_name = f'available_count_{class_field_map[class_type]}'
        segments = service.segments.select_for_update().filter(segment_index__in=segment_indices_to_book)
        min_available = segments.aggregate(min_seats=Min(field_name))['min_seats']

        if min_available is None or min_available < num_passengers:
            raise exceptions.PermissionDenied("Not enough seats available for this journey.")

        # 4. Find and Lock specific seats
        passenger_db_data = []
        assigned_seats = []
        seats_to_update = []
        
        booking_mask_list = ['0'] * num_segments_total
        for i in segment_indices_to_book:
            booking_mask_list[i] = '1'
        booking_mask_int = int("".join(booking_mask_list), 2)

        passenger_map = {p['seat_no']: p for p in passengers_data if p.get('seat_no')}
        passengers_auto_assign = [p for p in passengers_data if not p.get('seat_no')]

        # 4a. Process requested seats
        if passenger_map:
            requested_seats = list(
                TrainSeat.objects.select_for_update().filter(
                    train_service=service, 
                    class_type=class_type,
                    seat_number__in=passenger_map.keys()
                )
            )
            if len(requested_seats) != len(passenger_map):
                raise ValueError("One or more requested train seats not found.")
            
            for seat in requested_seats:
                mask_str = seat.availability_mask or ('0' * num_segments_total)
                if len(mask_str) != num_segments_total: mask_str = '0' * num_segments_total
                current_mask_int = int(mask_str, 2)

                if (current_mask_int & booking_mask_int) != 0:
                    raise exceptions.PermissionDenied(f"Requested seat {seat.seat_number} is not available for this journey.")
                
                new_mask_int = current_mask_int | booking_mask_int
                seat.availability_mask = f"{new_mask_int:0{num_segments_total}b}"
                seats_to_update.append(seat)
                p_data = passenger_map[seat.seat_number]
                passenger_db_data.append({
                    "name": p_data.get('name'), "age": p_data.get('age'),
                    "gender": p_data.get('gender'), "seat_no": seat.seat_number,
                    "document_id": p_data.get('document_id'),
                })
                assigned_seats.append(seat.seat_number)

        # 4b. Process auto-assigned seats
        if passengers_auto_assign:
            needed = len(passengers_auto_assign)
            potential_seats = TrainSeat.objects.select_for_update().filter(
                train_service=service, class_type=class_type
            ).exclude(seat_number__in=passenger_map.keys())

            available_seats = []
            for seat in potential_seats:
                mask_str = seat.availability_mask or ('0' * num_segments_total)
                if len(mask_str) != num_segments_total: mask_str = '0' * num_segments_total
                current_mask_int = int(mask_str, 2)
                
                if (current_mask_int & booking_mask_int) == 0:
                    available_seats.append(seat)
                    if len(available_seats) == needed: break
            
            if len(available_seats) < needed:
                raise exceptions.PermissionDenied("Could not find enough contiguous seats.")

            for i, p_data in enumerate(passengers_auto_assign):
                seat = available_seats[i]
                mask_str = seat.availability_mask or ('0' * num_segments_total)
                if len(mask_str) != num_segments_total: mask_str = '0' * num_segments_total
                current_mask_int = int(mask_str, 2)
                new_mask_int = current_mask_int | booking_mask_int
                seat.availability_mask = f"{new_mask_int:0{num_segments_total}b}"
                seats_to_update.append(seat)
                passenger_db_data.append({
                    "name": p_data.get('name'), "age": p_data.get('age'),
                    "gender": p_data.get('gender'), "seat_no": seat.seat_number,
                    "document_id": p_data.get('document_id'),
                })
                assigned_seats.append(seat.seat_number)

        # --- ADDED PASSENGER LOGIC ---
        # 4c. Create Passengers
        passengers_to_create = [
            BookingPassenger(booking=booking, **p_data) 
            for p_data in passenger_db_data
        ]
        created_passengers = BookingPassenger.objects.bulk_create(passengers_to_create)

        # 4d. Map passengers to seats
        # passenger_map_by_seat = {p.seat_no: p for p in created_passengers}
        # for seat in seats_to_update:
        #     passenger = passenger_map_by_seat.get(seat.seat_number)
        #     if passenger:
        #         # Assuming TrainSeat has this field, just like BusSeat
        #         seat.booking_passenger = passenger
        #     else:
        #         raise ValueError(f"Failed to find created passenger for seat {seat.seat_number}")
        # --- END ADDED LOGIC ---

        # 5. Commit updates to seats and segments
        TrainSeat.objects.bulk_update(seats_to_update, ['availability_mask', 'booking_passenger'])
        segments.update(**{field_name: F(field_name) - num_passengers})

        return {
            'total_amount': total_amount,
            'assigned_seats': assigned_seats
        }

    # --- Cancellation and Ticket Methods ---

    @action(detail=True, methods=["post"], url_path="cancel")
    @transaction.atomic
    def cancel(self, request, pk=None):
        """
        Cancel a booking. This releases the seats/segments.
        """
        booking = self.get_object()
        if booking.status == "Cancelled":
            return Response({"detail": "Booking is already cancelled."}, status=status.HTTP_400_BAD_REQUEST)

        # 1. Update booking status
        original_payment_status = booking.payment_status
        booking.status = "Cancelled"
        booking.payment_status = "Refunded" if original_payment_status == "Paid" else original_payment_status
        booking.save(update_fields=["status", "payment_status", "updated_at"])

        # 2. Get service and passengers
        service = booking.service_object
        if not service:
            BookingStatus.objects.create(booking=booking, status="Cancelled", remarks="Cancelled; Service not found.")
            return Response({"message": "Booking cancelled, but the original service was not found."}, status=status.HTTP_200_OK)

        model_class = booking.content_type.model_class()
        passenger_seat_nums = list(booking.passengers.values_list("seat_no", flat=True))
        num_passengers = len(passenger_seat_nums)

        # 3. Release seats based on service type
        try:
            if model_class == BusService:
                BusSeat.objects.filter(
                    bus_service=service, seat_number__in=passenger_seat_nums
                ).update(is_booked=False, booking_passenger=None) # <-- Unlink passenger
                service.booked_seats = F('booked_seats') - num_passengers
                service.save(update_fields=["booked_seats", "updated_at"])

            elif model_class == FlightService:
                FlightSeat.objects.filter(
                    flight_service=service, seat_number__in=passenger_seat_nums
                ).update(is_booked=False, booking_passenger=None) # <-- Unlink passenger
                service.booked_seats = F('booked_seats') - num_passengers
                service.save(update_fields=["booked_seats", "updated_at"])
            
            elif model_class == TrainService:
                # --- FIXED: Implemented Train Cancellation Logic ---
                if not booking.from_station or not booking.to_station or not booking.class_type:
                    raise ValueError("Cannot cancel train booking: missing from_station, to_station, or class_type on booking.")
                
                # 1. Get segment indices to free
                all_stops = service.get_full_stop_list()
                start_order = next((order for order, station in all_stops if station.station_id == booking.from_station.station_id), None)
                end_order = next((order for order, station in all_stops if station.station_id == booking.to_station.station_id), None)
                
                if start_order is None or end_order is None or start_order >= end_order:
                     raise ValueError("Invalid station route on booking.")
                
                segment_indices_to_free = list(range(start_order, end_order))
                num_segments_total = service.segments.count()

                # 2. Create masks
                booking_mask_list = ['0'] * num_segments_total
                for i in segment_indices_to_free:
                    booking_mask_list[i] = '1'
                booking_mask_int = int("".join(booking_mask_list), 2)
                # This creates a mask like 111...11000111...
                free_mask_int = ~booking_mask_int 

                # 3. Get field name
                class_field_map = {'Sleeper': 'sleeper', 'SecondAC': 'second_ac', 'ThirdAC': 'third_ac'}
                field_name = f'available_count_{class_field_map[booking.class_type]}'

                # 4. Lock and update seats
                seats_to_update = list(
                    TrainSeat.objects.select_for_update().filter(
                        train_service=service, seat_number__in=passenger_seat_nums
                    )
                )

                for seat in seats_to_update:
                    mask_str = seat.availability_mask or ('0' * num_segments_total)
                    if len(mask_str) != num_segments_total: mask_str = '0' * num_segments_total
                    
                    current_mask_int = int(mask_str, 2)
                    # Bitwise AND with the NOT mask zeroes out the booked segments
                    new_mask_int = current_mask_int & free_mask_int
                    seat.availability_mask = f"{new_mask_int:0{num_segments_total}b}"
                    seat.booking_passenger = None # Unlink passenger

                TrainSeat.objects.bulk_update(seats_to_update, ['availability_mask', 'booking_passenger'])
                
                # 5. Lock and update segments
                segments = service.segments.select_for_update().filter(segment_index__in=segment_indices_to_free)
                segments.update(**{field_name: F(field_name) + num_passengers})
                # --- END FIXED LOGIC ---

        except Exception as e:
            BookingStatus.objects.create(
                booking=booking, status="Cancelled", 
                remarks=f"Error releasing seats: {str(e)}"
            )
            # Continue to refund logic even if seat release fails
            pass 

        # 4. Handle Refund (Skipping this logic)
        refund_id = None
        # ... (Your refund logic would go here) ...
        BookingStatus.objects.create(booking=booking, status="Cancelled", remarks="Cancellation processed.")

        booking_data = BookingSerializer(booking).data
        return Response(
            {
                "message": "Booking cancelled.",
                "booking": booking_data,
                "refund_id": refund_id
            },
            status=status.HTTP_200_OK
        )

    @action(detail=True, methods=["get"], url_path="ticket")
    def ticket(self, request, pk=None):
        """
        Retrieve the digital ticket for a confirmed booking.
        """
        booking = self.get_object()
        try:
            ticket = booking.ticket
        except Ticket.DoesNotExist:
            return Response({"detail": "Ticket not found for this booking. It may not be issued yet."}, status=status.HTTP_404_NOT_FOUND)
        
        return Response(TicketSerializer(ticket).data)
# # ---------- Helper ----------
def _parse_date(date_str):
    """Parse date string safely."""
    try:
        return parse_date(date_str)
    except Exception:
        return None


# ---------- Swagger parameters ----------
source_param = openapi.Parameter(
    "source", openapi.IN_QUERY, description="Source station name or code", type=openapi.TYPE_STRING, required=True
)
dest_param = openapi.Parameter(
    "destination", openapi.IN_QUERY, description="Destination station name or code", type=openapi.TYPE_STRING, required=True
)
date_param = openapi.Parameter(
    "date", openapi.IN_QUERY, description="Optional journey date (YYYY-MM-DD)", type=openapi.TYPE_STRING
)
class_param = openapi.Parameter(
    "class_type",
    openapi.IN_QUERY,
    description="Class type (Sleeper / SecondAC / ThirdAC)",
    type=openapi.TYPE_STRING,
)


# ---------- Search API ----------
@swagger_auto_schema(
    method="get",
    operation_summary="Search Train Services (bookings/search/trains/)",
    operation_description=(
        "Search available trains between two stations. "
        "Includes support for intermediate stops and class-based pricing."
    ),
    manual_parameters=[source_param, dest_param, date_param, class_param],
)
@api_view(["GET"])
@permission_classes([AllowAny])
def search_trains(request):
    source_name = request.query_params.get("source")
    destination_name = request.query_params.get("destination")
    date = request.query_params.get("date")
    class_type = request.query_params.get("class_type", "Sleeper") # Default to Sleeper

    # --- 1. Basic Input Validation ---
    if not source_name or not destination_name:
        return Response(
            {"detail": "Both 'source' and 'destination' are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    date_filter = _parse_date(date)
    if date and not date_filter:
        return Response(
            {"detail": "Invalid date format. Use YYYY-MM-DD."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    # --- 2. Find Potential Stations ---
    # Find all stations that could match the user's search terms
    source_stations = list(Station.objects.filter(Q(name__icontains=source_name) | Q(code__iexact=source_name)))
    dest_stations = list(Station.objects.filter(Q(name__icontains=destination_name) | Q(code__iexact=destination_name)))

    if not source_stations or not dest_stations:
        return Response({"detail": "Invalid source or destination station."}, status=status.HTTP_404_NOT_FOUND)

    source_station_ids = {s.station_id for s in source_stations}
    dest_station_ids = {s.station_id for s in dest_stations}

    # --- 3. Initial Query for Candidate Train Services ---
    # Find services where the route's source/stops contain a potential start station.
    # We will validate the full path (A -> B) in the loop.
    query_filters = Q(route__source__in=source_stations) | Q(route__stops__station__in=source_stations)
    if date_filter:
        query_filters &= Q(departure_time__date=date_filter)

    candidate_services = TrainService.objects.select_related(
        "route", "route__source", "route__destination", "vehicle"
    ).prefetch_related(
        "segments", "segments__from_station", "segments__to_station"
    ).filter(query_filters).distinct()

    # --- 4. Process Each Service to Find Valid Journeys and Availability ---
    results = []
    for svc in candidate_services:
        # Use the helper method from your model to get a complete, ordered list of stops
        # This list includes the main source and destination. This fixes the StopIteration error.
        full_stop_list = svc.get_full_stop_list() # Returns [(order, Station), ...]
        
        # Create a map of station_id to its order for easy lookup
        stop_order_map = {station.station_id: order for order, station in full_stop_list}

        # Find the specific start and end stations for this route from the user's query
        try:
            # Find the first station in our route that matches the user's source search
            start_station_id = next(sid for sid in stop_order_map if sid in source_station_ids)
            # Find the first station in our route that matches the user's destination search
            end_station_id = next(sid for sid in stop_order_map if sid in dest_station_ids)
            
            start_station_obj = next(s for _, s in full_stop_list if s.station_id == start_station_id)
            end_station_obj = next(s for _, s in full_stop_list if s.station_id == end_station_id)

        except StopIteration:
            # This service's route doesn't contain a valid path from a source to a destination
            continue

        start_order = stop_order_map.get(start_station_id)
        end_order = stop_order_map.get(end_station_id)

        # Ensure the journey is in the correct direction (start comes before end)
        if start_order is None or end_order is None or start_order >= end_order:
            continue

        # --- CORRECT AVAILABILITY LOGIC ---
        # This is the core fix. We check the minimum availability on all segments of the journey.
        journey_segment_indices = range(start_order, end_order)
        
        availability_field_map = {
            'Sleeper': 'available_count_sleeper',
            'SecondAC': 'available_count_second_ac',
            'ThirdAC': 'available_count_third_ac'
        }
        availability_field = availability_field_map.get(class_type)

        if not availability_field:
             # Skip if class_type is invalid
            continue

        # Find the minimum available seats (the bottleneck) for the required class
        # across all segments the user will travel on.
        min_availability = svc.segments.filter(
            segment_index__in=journey_segment_indices
        ).aggregate(
            min_seats=Min(availability_field)
        )['min_seats']
        
        # If any segment has 0 seats, the journey is not possible.
        available_seats = min_availability or 0
        
        # --- CORRECT PRICE CALCULATION ---
        # Call the pricing function with the actual Station OBJECTS, not strings.
        price = svc.get_price_for_journey(start_station_obj, end_station_obj, class_type)

        # --- Serialize and build the final response object ---
        serializer = TrainSearchResultSerializer(
            svc,
            context={
                "from_station": start_station_obj.station_id, # Pass correct context
                "to_station": end_station_obj.station_id,
                "class_type": class_type,
            },
        )
        data = serializer.data
        data.update({
            "class_type": class_type,
            "price": float(price or 0.0),
            "available_seats": available_seats,
            "bookable": available_seats > 0 and price is not None
        })
        results.append(data)

    return Response({"mode": "train", "count": len(results), "results": results}, status=status.HTTP_200_OK)
@permission_classes([AllowAny])
class BusSeatAvailabilityView(APIView):
    """
    Search available seats in a bus service between any two stops using station codes.
    """

    @swagger_auto_schema(
        operation_summary="Search Bus Seat Availability (by Stop Code or Name)",
        operation_description="Find available bus services between any two stops on a route.",
        manual_parameters=[
            openapi.Parameter(
                'source', openapi.IN_QUERY,
                description="Source stop (station code, name, city, or state)",
                type=openapi.TYPE_STRING, required=True
            ),
            openapi.Parameter(
                'destination', openapi.IN_QUERY,
                description="Destination stop (station code, name, city, or state)",
                type=openapi.TYPE_STRING, required=True
            ),
            openapi.Parameter(
                'date', openapi.IN_QUERY,
                description="Date of travel (YYYY-MM-DD)",
                type=openapi.TYPE_STRING,
                format=openapi.FORMAT_DATE, required=False
            ),
        ],
        responses={200: BusServiceSeatAvailabilitySerializer(many=True)}
    )
    def get(self, request):
        source = request.query_params.get('source')
        destination = request.query_params.get('destination')
        date = request.query_params.get('date')

        if not source or not destination:
            return Response({"error": "Both source and destination are required."},
                            status=status.HTTP_400_BAD_REQUEST)

        # --- Flexible filter function for source/destination matching ---
        def build_station_filter(value: str):
            value = value.strip()
            return (
                Q(station__code__iexact=value)
                | Q(station__name__icontains=value)
                | Q(station__city__icontains=value)
                | Q(station__state__icontains=value)
            )

        source_filter = build_station_filter(source)
        destination_filter = build_station_filter(destination)

        # --- Find all stops matching either query ---
        source_stops = RouteStop.objects.filter(source_filter).select_related('station', 'route')
        destination_stops = RouteStop.objects.filter(destination_filter).select_related('station', 'route')
        source_id = set(source_stops.values_list('station_id', flat=True))
        destination_id = set(destination_stops.values_list('station_id', flat=True))
        if not source_stops.exists() or not destination_stops.exists():
            return Response({"error": "No matching stops found."}, status=404)

        # --- Match source/destination within same route ---
        valid_routes = set()
        for s_stop in source_stops:
            for d_stop in destination_stops:
                if s_stop.route_id == d_stop.route_id and s_stop.stop_order < d_stop.stop_order:
                    valid_routes.add(s_stop.route_id)

        final_source_id = set()
        final_destination_id = set()
        for route in valid_routes:
            for id in source_id:
                for id2 in destination_id:
                    if RouteStop.objects.filter(route_id=route, station_id=id).exists() and RouteStop.objects.filter(route_id=route, station_id=id2).exists():
                        print(id,id2)
                        final_source_id.add(id)
                        final_destination_id.add(id2)

        if not valid_routes:
            return Response({"error": "No valid route found connecting these stops in correct direction."},
                            status=404)

        # --- Filter bus services on valid routes ---
        bus_services = BusService.objects.filter(
            route_id__in=valid_routes,
            status="Scheduled"
        )

        if date:
            bus_services = bus_services.filter(departure_time__date=date)

        # --- Annotate with provider details ---
        provider_query = ServiceProvider.objects.filter(user=OuterRef('provider_user_id'))
        bus_services = bus_services.annotate(
            rating=Subquery(provider_query.values('ratings_dict')[:1], output_field=JSONField()),
            no_of_reviews=Subquery(provider_query.values('total_reviews')[:1], output_field=IntegerField()),
            comments=Subquery(provider_query.values('comments')[:1], output_field=JSONField())
        )

        # --- Serialize ---
        serializer = BusServiceSeatAvailabilitySerializer(bus_services, many=True, context={'request': request})

        # Optional: remove seat data for lightweight response
        data = serializer.data
        for service in data:
            service.pop('available_seats', None)

        return Response({"source_id": final_source_id , "destination_id": final_destination_id , "data":data}, status=status.HTTP_200_OK)

    
     
class FlightSeatAvailabilityView(APIView):
    """
    Search available flight seats between two airports.
    """

    @swagger_auto_schema(
        operation_summary="Search Flight Seat Availability",
        operation_description="Search for available flights and seat availability between two airports.",
        manual_parameters=[
            openapi.Parameter('source', openapi.IN_QUERY, type=openapi.TYPE_STRING, required=True,
                              description="Source airport code (e.g., BLR)"),
            openapi.Parameter('destination', openapi.IN_QUERY, type=openapi.TYPE_STRING, required=True,
                              description="Destination airport code (e.g., DEL)"),
            openapi.Parameter('date', openapi.IN_QUERY, type=openapi.TYPE_STRING, required=False,
                              description="Optional flight departure date (YYYY-MM-DD)")
        ],
        responses={200: FlightServiceSeatAvailabilitySerializer(many=True)}
    )
    def get(self, request):
        source = request.query_params.get('source')
        destination = request.query_params.get('destination')
        date = request.query_params.get('date')

        if not source or not destination:
            return Response(
                {"error": "Both 'source' and 'destination' parameters are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # ✅ Find all routes containing both airports
        print(source,destination)
        source_routes = RouteStop.objects.filter(station__code=source).values_list('route_id', flat=True)
        destination_routes = RouteStop.objects.filter(station__code=destination).values_list('route_id', flat=True)
        valid_routes = Route.objects.filter(
                source__code=source,
                destination__code=destination
            ).values_list('route_id', flat=True)

        if not valid_routes:
            return Response({"error": "No route contains both airports."}, status=status.HTTP_404_NOT_FOUND)

        # ✅ Filter scheduled flight services for those routes
        flights = FlightService.objects.filter(route_id__in=valid_routes, status="Scheduled")

        if date:
            flights = flights.filter(departure_time__date=date)

        serializer = FlightServiceSeatAvailabilitySerializer(flights, many=True, context={'request': request})
        return Response(serializer.data, status=status.HTTP_200_OK)