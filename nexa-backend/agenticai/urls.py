from django.urls import path
from .views import AgentQueryView

urlpatterns = [
    path('query/', AgentQueryView.as_view(), name='agenticai_query_create'),
]