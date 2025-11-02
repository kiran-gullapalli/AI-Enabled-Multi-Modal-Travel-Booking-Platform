# payments/views.py
from django.db import transaction as db_transaction
from django.utils import timezone
from rest_framework import viewsets, status
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.decorators import action
from rest_framework.response import Response

from drf_yasg.utils import swagger_auto_schema
from drf_yasg import openapi
import decimal

from .models import Transaction, Refund, Settlement, LoyaltyWallet
from .serializers import TransactionSerializer, RefundSerializer, SettlementSerializer, LoyaltyWalletSerializer
from bookings.models import Booking, Ticket, BookingStatus


class PaymentViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]

    @swagger_auto_schema(
        operation_summary="Confirm payment for a booking",
        operation_description=(
            "Confirm payment for a booking (booking must be in 'Pending' state). "
            "Creates a Transaction record, marks the Booking as Paid+Confirmed, issues a Ticket, "
            "and awards loyalty points to the customer."
        ),
        request_body=openapi.Schema(
            type=openapi.TYPE_OBJECT,
            required=['booking_id'],
            properties={
                'booking_id': openapi.Schema(type=openapi.TYPE_STRING, format=openapi.FORMAT_UUID, description='UUID of the booking to pay for'),
                'method': openapi.Schema(type=openapi.TYPE_STRING, description='Payment method (e.g. Card, UPI, Simulated Card)', default='Simulated Card')
            }
        ),
        responses={
            200: openapi.Response(
                description="Payment successful",
                schema=openapi.Schema(
                    type=openapi.TYPE_OBJECT,
                    properties={
                        'message': openapi.Schema(type=openapi.TYPE_STRING),
                        'transaction': openapi.Schema(type=openapi.TYPE_OBJECT),
                        'ticket_no': openapi.Schema(type=openapi.TYPE_STRING),
                        'points_earned': openapi.Schema(type=openapi.TYPE_NUMBER, format='float')
                    }
                )
            ),
            400: "Bad Request",
            404: "Booking not found"
        },
        examples={
            "application/json": {
                "message": "Payment successful",
                "transaction": {"txn_id": "uuid", "amount": 1200.00, "status": "Success"},
                "ticket_no": "NEXA-ABC12345",
                "points_earned": 60.0
            }
        }
    )
    @action(detail=False, methods=['post'], url_path='confirm')
    @db_transaction.atomic
    def confirm(self, request):
        """
        Confirm payment for a booking_id.
        Body: { "booking_id": "<uuid>", "method": "Card" }
        """
        booking_id = request.data.get('booking_id')
        method = request.data.get('method', 'Simulated Card')

        if not booking_id:
            return Response({"detail": "booking_id required."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            booking = Booking.objects.select_for_update().get(booking_id=booking_id, customer=request.user)
        except Booking.DoesNotExist:
            return Response({"detail": "Booking not found."}, status=status.HTTP_404_NOT_FOUND)

        if booking.payment_status == 'Paid':
            return Response({"detail": "Booking already paid."}, status=status.HTTP_400_BAD_REQUEST)

        # create transaction
        txn = Transaction.objects.create(
            booking=booking,
            customer_user=request.user,
            provider_user=None,  # set provider_user if you can map booking.service_id -> provider user
            amount=booking.total_amount,
            method=method,
            status='Success'
        )

        # mark booking confirmed
        booking.status = 'Confirmed'
        booking.payment_status = 'Paid'
        booking.save(update_fields=['status', 'payment_status', 'updated_at'])

        # create ticket
        ticket = Ticket.objects.create(
            booking=booking,
            ticket_no=f"NEXA-{booking.booking_id.hex[:8].upper()}",
            is_valid=True
        )

        # loyalty award
        wallet, _ = LoyaltyWallet.objects.get_or_create(user=request.user)
        earned_points = float(booking.total_amount) * wallet.conversion_rate * 0.05
        wallet.balance_points += decimal.Decimal(earned_points)
        wallet.save()

        # booking status log
        BookingStatus.objects.create(booking=booking, status='Confirmed', remarks=f'Payment confirmed: txn {txn.txn_id}')

        return Response({
            "message": "Payment successful",
            "transaction": TransactionSerializer(txn).data,
            "ticket_no": ticket.ticket_no,
            "points_earned": earned_points
        }, status=status.HTTP_200_OK)

    @swagger_auto_schema(
        operation_summary="Get my loyalty wallet",
        operation_description="Retrieve current user's loyalty wallet (balance and conversion rate).",
        responses={200: LoyaltyWalletSerializer}
    )
    @action(detail=False, methods=['get'], url_path='wallet')
    def wallet(self, request):
        wallet, _ = LoyaltyWallet.objects.get_or_create(user=request.user)
        return Response(LoyaltyWalletSerializer(wallet).data)


class RefundViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]

    @swagger_auto_schema(
        operation_summary="Process a refund (Admin)",
        operation_description=(
            "Approve or reject a pending refund. Only admin (or payment-role) should call this.\n\n"
            "If approved, this will mark the refund Completed, update the Transaction to 'Refunded', "
            "mark the booking as Cancelled/Refunded, and attempt to reverse loyalty points."
        ),
        request_body=openapi.Schema(
            type=openapi.TYPE_OBJECT,
            required=['refund_id'],
            properties={
                'refund_id': openapi.Schema(type=openapi.TYPE_STRING, format=openapi.FORMAT_UUID, description='UUID of refund to process'),
                'action': openapi.Schema(type=openapi.TYPE_STRING, enum=['approve','reject'], description='approve or reject', default='approve')
            }
        ),
        responses={
            200: openapi.Response(description="Refund processed", schema=openapi.Schema(type=openapi.TYPE_OBJECT)),
            400: "Bad Request",
            404: "Refund not found"
        },
        examples={
            "application/json": {
                "detail": "Refund processed.",
                "refund": {"refund_id": "uuid", "amount": 1200.0, "status": "Completed"}
            }
        }
    )
    @action(detail=False, methods=['post'], url_path='process', permission_classes=[IsAdminUser])
    @db_transaction.atomic
    def process(self, request):
        refund_id = request.data.get('refund_id')
        action_ = request.data.get('action', 'approve')

        if not refund_id:
            return Response({"detail": "refund_id required."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            refund = Refund.objects.select_for_update().get(refund_id=refund_id)
        except Refund.DoesNotExist:
            return Response({"detail": "Refund not found."}, status=status.HTTP_404_NOT_FOUND)

        if action_ == 'reject':
            refund.status = 'Failed'
            refund.completed_at = timezone.now()
            refund.save()
            return Response({"detail": "Refund rejected."}, status=status.HTTP_200_OK)

        # Approve: simulate external gateway refund success
        refund.status = 'Completed'
        refund.completed_at = timezone.now()
        refund.save()

        txn = refund.transaction
        txn.status = 'Refunded'
        txn.save()

        booking = txn.booking
        booking.payment_status = 'Refunded'
        booking.status = 'Cancelled'
        booking.save()

        # reverse loyalty (simple proportional reverse)
        wallet = LoyaltyWallet.objects.filter(user=booking.customer).first()
        if wallet:
            to_remove = float(refund.amount) * wallet.conversion_rate * 0.05
            wallet.balance_points = max(0, float(wallet.balance_points) - to_remove)
            wallet.save()

        BookingStatus.objects.create(booking=booking, status='Refunded', remarks=f'Refund completed: {refund.refund_id}')

        return Response({"detail": "Refund processed.", "refund": RefundSerializer(refund).data}, status=status.HTTP_200_OK)

    @swagger_auto_schema(
        operation_summary="Get my refunds",
        operation_description="Return list of refunds for the authenticated user.",
        responses={200: RefundSerializer(many=True)}
    )
    @action(detail=False, methods=['get'], url_path='my', permission_classes=[IsAuthenticated])
    def my_refunds(self, request):
        qs = Refund.objects.filter(transaction__customer_user=request.user)
        return Response(RefundSerializer(qs, many=True).data)


class SettlementViewSet(viewsets.ViewSet):
    permission_classes = [IsAdminUser]

    @swagger_auto_schema(
        operation_summary="Create settlement for provider (Admin)",
        operation_description=(
            "Create a settlement record for a provider for a given period.\n"
            "Calculates total successful transactions for the provider in period, applies platform fee (10%), "
            "and creates a Settlement with 'Pending' status for payout handling."
        ),
        request_body=openapi.Schema(
            type=openapi.TYPE_OBJECT,
            required=['provider_user_id', 'period_start', 'period_end'],
            properties={
                'provider_user_id': openapi.Schema(type=openapi.TYPE_STRING, format=openapi.FORMAT_UUID, description='UUID of provider user'),
                'period_start': openapi.Schema(type=openapi.TYPE_STRING, format=openapi.FORMAT_DATETIME, description='ISO datetime start of period'),
                'period_end': openapi.Schema(type=openapi.TYPE_STRING, format=openapi.FORMAT_DATETIME, description='ISO datetime end of period')
            }
        ),
        responses={
            201: SettlementSerializer,
            400: "Bad Request"
        },
        examples={
            "application/json": {
                "message": "Settlement created.",
                "settlement": {
                    "settlement_id": "uuid",
                    "provider_username": "provider1",
                    "period_start": "2025-10-01T00:00:00Z",
                    "period_end": "2025-10-01T23:59:59Z",
                    "amount": 90000.00,
                    "currency": "INR",
                    "status": "Pending"
                }
            }
        }
    )
    @action(detail=False, methods=['post'], url_path='process')
    @db_transaction.atomic
    def process(self, request):
        provider_id = request.data.get('provider_user_id')
        period_start = request.data.get('period_start')
        period_end = request.data.get('period_end')

        if not (provider_id and period_start and period_end):
            return Response({"detail": "provider_user_id, period_start, period_end required."}, status=status.HTTP_400_BAD_REQUEST)

        start = timezone.datetime.fromisoformat(period_start)
        end = timezone.datetime.fromisoformat(period_end)

        txns = Transaction.objects.filter(provider_user_id=provider_id, status='Success', transaction_date__gte=start, transaction_date__lte=end)
        total = sum([float(t.amount) for t in txns]) if txns else 0.0

        platform_fee = total * 0.10
        payout = total - platform_fee

        settlement = Settlement.objects.create(
            provider_user_id=provider_id,
            period_start=start,
            period_end=end,
            amount=payout,
            currency='INR',
            status='Pending'
        )

        return Response({"message": "Settlement created.", "settlement": SettlementSerializer(settlement).data}, status=status.HTTP_201_CREATED)
