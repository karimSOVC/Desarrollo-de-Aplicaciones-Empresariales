from django.contrib.auth.models import User
from rest_framework.test import APITestCase

from catalog.models import Category, Product

from .models import Order


class OrderApiTests(APITestCase):
    def setUp(self):
        snacks = Category.objects.create(name="Snacks")
        self.popcorn = Product.objects.create(category=snacks, name="Canchita", price="12.50", stock=10)
        self.cap = Product.objects.create(category=snacks, name="Gorra", price="35.00", stock=1)
        self.ana = User.objects.create_user("ana", password="x")
        self.luis = User.objects.create_user("luis", password="x")

    def order(self, user, product, quantity):
        self.client.force_authenticate(user)
        body = {"items": [{"product_id": product.id, "quantity": quantity}]}
        return self.client.post("/api/orders/", body, format="json")

    def test_orders_need_identity(self):
        self.assertEqual(self.client.get("/api/orders/").status_code, 401)
        body = {"items": [{"product_id": self.popcorn.id, "quantity": 1}]}
        self.assertEqual(self.client.post("/api/orders/", body, format="json").status_code, 401)

    def test_server_calculates_total_and_takes_stock(self):
        response = self.order(self.ana, self.popcorn, 3)
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["total"], "37.50")
        self.assertEqual(response.data["status"], "pending")
        self.assertEqual(response.data["items"][0]["unit_price"], "12.50")
        self.popcorn.refresh_from_db()
        self.assertEqual(self.popcorn.stock, 7)

    def test_last_unit_can_be_sold_only_once(self):
        self.assertEqual(self.order(self.ana, self.cap, 1).status_code, 201)
        second = self.order(self.luis, self.cap, 1)
        self.assertEqual(second.status_code, 400)
        self.assertEqual(second.data["items"], ["«Gorra» está agotado."])
        self.cap.refresh_from_db()
        self.assertEqual(self.cap.stock, 0)
        self.assertEqual(Order.objects.count(), 1)

    def test_failed_line_saves_nothing(self):
        self.client.force_authenticate(self.ana)
        body = {"items": [
            {"product_id": self.popcorn.id, "quantity": 2},
            {"product_id": self.cap.id, "quantity": 5},
        ]}
        response = self.client.post("/api/orders/", body, format="json")
        self.assertEqual(response.status_code, 400)
        self.popcorn.refresh_from_db()
        self.assertEqual(self.popcorn.stock, 10)
        self.assertEqual(Order.objects.count(), 0)

    def test_each_user_sees_only_own_orders(self):
        self.order(self.ana, self.popcorn, 1)
        self.order(self.luis, self.popcorn, 2)
        self.client.force_authenticate(self.ana)
        response = self.client.get("/api/orders/")
        self.assertEqual([o["username"] for o in response.data], ["ana"])

    def test_empty_cart_is_rejected(self):
        self.client.force_authenticate(self.ana)
        response = self.client.post("/api/orders/", {"items": []}, format="json")
        self.assertEqual(response.status_code, 400)
