from django.urls import path
from .views import banker_api

urlpatterns = [
    path('banker/', banker_api),
]