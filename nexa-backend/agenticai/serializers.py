from rest_framework import serializers

class AgentQuerySerializer(serializers.Serializer):
    query = serializers.CharField()

class BookingResponseSerializer(serializers.Serializer):
    results = serializers.JSONField()