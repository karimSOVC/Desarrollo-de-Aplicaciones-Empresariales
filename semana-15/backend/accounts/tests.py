from django.contrib.auth.models import User
from django.core.cache import cache
from rest_framework.test import APITestCase


class JwtTests(APITestCase):
    def setUp(self):
        cache.clear()  # the attempt counter starts at zero in each test
        User.objects.create_user("cliente", password="clave-de-prueba", first_name="Cliente")

    def get_tokens(self):
        return self.client.post(
            "/api/token/", {"username": "cliente", "password": "clave-de-prueba"}
        )

    def test_token_returns_access_refresh_and_user(self):
        response = self.get_tokens()
        self.assertEqual(response.status_code, 200)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)
        self.assertEqual(response.data["user"]["username"], "cliente")
        self.assertNotIn("password", response.data["user"])

    def test_wrong_password_returns_401(self):
        response = self.client.post("/api/token/", {"username": "cliente", "password": "otra"})
        self.assertEqual(response.status_code, 401)

    def test_missing_fields_return_400(self):
        response = self.client.post("/api/token/", {})
        self.assertEqual(response.status_code, 400)
        self.assertIn("username", response.data)
        self.assertIn("password", response.data)

    def test_refresh_gives_a_new_access(self):
        refresh = self.get_tokens().data["refresh"]
        response = self.client.post("/api/token/refresh/", {"refresh": refresh})
        self.assertEqual(response.status_code, 200)
        self.assertIn("access", response.data)

    def test_bad_refresh_returns_401(self):
        response = self.client.post("/api/token/refresh/", {"refresh": "no-es-un-token"})
        self.assertEqual(response.status_code, 401)

    def test_orders_without_and_with_bearer(self):
        self.assertEqual(self.client.get("/api/orders/").status_code, 401)
        access = self.get_tokens().data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
        self.assertEqual(self.client.get("/api/orders/").status_code, 200)

    def test_too_many_attempts_return_429(self):
        for _ in range(10):
            self.client.post("/api/token/", {"username": "cliente", "password": "otra"})
        response = self.client.post("/api/token/", {"username": "cliente", "password": "otra"})
        self.assertEqual(response.status_code, 429)
