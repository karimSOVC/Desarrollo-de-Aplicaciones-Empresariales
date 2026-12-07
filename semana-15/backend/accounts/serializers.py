from django.contrib.auth.models import User
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer


class UserSerializer(serializers.ModelSerializer):
    """The identity that the client keeps after logging in."""

    class Meta:
        model = User
        fields = ["id", "username", "first_name", "email", "is_staff"]


class StoreTokenSerializer(TokenObtainPairSerializer):
    """Credentials in, two tokens and the user out.

    simplejwt checks the password with Django's authentication system and
    returns "access" and "refresh". The user is added so that React does not
    need a second request to know who logged in.
    """

    def validate(self, attrs):
        data = super().validate(attrs)
        data["user"] = UserSerializer(self.user).data
        return data
