from django.contrib.auth.models import User
from rest_framework import serializers


class UserSerializer(serializers.ModelSerializer):
    """The identity that the client keeps after logging in."""

    class Meta:
        model = User
        fields = ["id", "username", "first_name", "email", "is_staff"]


class LoginSerializer(serializers.Serializer):
    """Credentials sent by the login form. They are only read, never returned."""

    username = serializers.CharField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)
