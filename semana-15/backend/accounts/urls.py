from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import StoreTokenView

urlpatterns = [
    # Week 15: JWT. /token/ gives the pair; /token/refresh/ gives a new access.
    path("token/", StoreTokenView.as_view(), name="token_obtain_pair"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
]
