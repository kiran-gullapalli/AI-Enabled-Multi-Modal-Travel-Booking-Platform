# payments/serializers.py
from rest_framework import serializers
from .models import Transaction, Refund, Settlement, LoyaltyWallet

class TransactionSerializer(serializers.ModelSerializer):
    booking_id = serializers.UUIDField(source='booking.booking_id', read_only=True)
    customer_username = serializers.CharField(source='customer_user.username', read_only=True)
    provider_username = serializers.CharField(source='provider_user.username', read_only=True)

    class Meta:
        model = Transaction
        fields = ['txn_id', 'booking_id', 'customer_username', 'provider_username', 'amount', 'currency', 'method', 'status', 'transaction_date']


class RefundSerializer(serializers.ModelSerializer):
    transaction_id = serializers.UUIDField(source='transaction.txn_id', read_only=True)
    customer_username = serializers.CharField(source='transaction.customer_user.username', read_only=True)

    class Meta:
        model = Refund
        fields = ['refund_id', 'transaction_id', 'customer_username', 'amount', 'reason', 'status', 'initiated_at', 'completed_at']


class SettlementSerializer(serializers.ModelSerializer):
    provider_username = serializers.CharField(source='provider_user.username', read_only=True)

    class Meta:
        model = Settlement
        fields = ['settlement_id', 'provider_username', 'period_start', 'period_end', 'amount', 'currency', 'status', 'processed_at']


class LoyaltyWalletSerializer(serializers.ModelSerializer):
    user_username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = LoyaltyWallet
        fields = ['wallet_id', 'user_username', 'balance_points', 'conversion_rate', 'last_updated']
