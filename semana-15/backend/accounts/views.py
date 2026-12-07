from rest_framework.throttling import ScopedRateThrottle
from rest_framework_simplejwt.views import TokenObtainPairView

from .serializers import StoreTokenSerializer


class StoreTokenView(TokenObtainPairView):
    """POST /api/token/ with username and password.

    Success: 200 with access, refresh and the user. Wrong credentials: 401.
    Missing fields: 400 with the message of each field.
    More than 10 attempts in a minute: 429.
    """

    serializer_class = StoreTokenSerializer
    authentication_classes = []  # an old token in the header must not block the login
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "login"
