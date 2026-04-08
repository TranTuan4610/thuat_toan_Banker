
from django.contrib import admin
from django.urls import path
from home import views

urlpatterns = [
    # Admin page
    path('admin/', admin.site.urls),

    # Homepage (UI)
    path('', views.get_home, name='home'),

    # Banker API
    path('api/banker/', views.banker_api, name='banker_api'),
]