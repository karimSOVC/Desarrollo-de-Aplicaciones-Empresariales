from django.contrib.auth.models import User
from rest_framework.test import APITestCase

from .models import Category, Product


class CatalogApiTests(APITestCase):
    def setUp(self):
        self.snacks = Category.objects.create(name="Snacks", description="Para la función")
        self.merch = Category.objects.create(name="Merchandising")
        Product.objects.create(category=self.snacks, name="Canchita", price="12.50", stock=40)
        Product.objects.create(category=self.merch, name="Taza", price="25.00", stock=10)
        self.staff = User.objects.create_user("staff", password="x", is_staff=True)

    def test_product_list_brings_the_category_nested(self):
        response = self.client.get("/api/products/")
        self.assertEqual(response.status_code, 200)
        first = response.data[0]
        self.assertEqual(first["category"]["name"], "Snacks")
        self.assertEqual(first["category"]["description"], "Para la función")

    def test_filter_by_category(self):
        response = self.client.get(f"/api/products/?category={self.merch.id}")
        self.assertEqual([p["name"] for p in response.data], ["Taza"])

    def test_categories_count_their_products(self):
        response = self.client.get("/api/categories/")
        counts = {c["name"]: c["product_count"] for c in response.data}
        self.assertEqual(counts, {"Merchandising": 1, "Snacks": 1})

    def test_only_staff_can_create(self):
        body = {"name": "Nachos", "price": "15.00", "stock": 5, "category_id": self.snacks.id}
        self.assertEqual(self.client.post("/api/products/", body).status_code, 401)
        self.client.force_authenticate(self.staff)
        response = self.client.post("/api/products/", body)
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["category"]["name"], "Snacks")
