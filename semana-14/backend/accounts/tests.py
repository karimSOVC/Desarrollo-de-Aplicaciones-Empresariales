from django.contrib.auth.models import User
from rest_framework.test import APITestCase


class LoginTests(APITestCase):
    def setUp(self):
        User.objects.create_user("cliente", password="clave-de-prueba", first_name="Cliente")

    def test_login_returns_token_and_user(self):
        response = self.client.post(
            "/api/auth/login/", {"username": "cliente", "password": "clave-de-prueba"}
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["user"]["username"], "cliente")
        self.assertEqual(len(response.data["token"]), 40)
        self.assertNotIn("password", response.data["user"])

    def test_wrong_password_returns_401(self):
        response = self.client.post(
            "/api/auth/login/", {"username": "cliente", "password": "otra"}
        )
        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.data["detail"], "Usuario o contraseña incorrectos.")

    def test_missing_fields_return_400(self):
        response = self.client.post("/api/auth/login/", {})
        self.assertEqual(response.status_code, 400)
        self.assertIn("username", response.data)
        self.assertIn("password", response.data)
