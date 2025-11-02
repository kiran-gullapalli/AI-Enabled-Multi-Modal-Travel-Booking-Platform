from rest_framework import status, generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema
from .serializers import AgentQuerySerializer, BookingResponseSerializer
from .utils import BookingAgent

class AgentQueryView(generics.GenericAPIView):
    serializer_class = AgentQuerySerializer
    permission_classes = [IsAuthenticated]

    @extend_schema(
        summary="Submit a Natural Language Query to the AI Agent",
        description="Accepts a natural language query and returns booking options by executing a plan.",
        request=AgentQuerySerializer,
        responses={200: BookingResponseSerializer}
    )
    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        query = serializer.validated_data['query']
        try:
            agent = BookingAgent(auth_token=request.auth)
            results = agent.execute(query)
            if 'error' in results:
                return Response({'error': results['error']}, status=status.HTTP_400_BAD_REQUEST)
            response_data = {'results': results}
            return Response(response_data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({'error': 'An unexpected server error occurred.'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)