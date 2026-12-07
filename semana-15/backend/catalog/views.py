from django.db.models import Count
from rest_framework import viewsets

from .models import Category, Product
from .permissions import IsStaffOrReadOnly
from .serializers import CategorySerializer, ProductSerializer


class CategoryViewSet(viewsets.ModelViewSet):
    serializer_class = CategorySerializer
    permission_classes = [IsStaffOrReadOnly]
    pagination_class = None  # few categories: one request brings them all
    queryset = Category.objects.annotate(product_count=Count("products")).order_by("name")


class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    permission_classes = [IsStaffOrReadOnly]
    pagination_class = None  # the catalog screen shows every product at once

    def get_queryset(self):
        # select_related brings the category in the same query (no N+1).
        queryset = Product.objects.select_related("category").order_by("name")
        category = self.request.query_params.get("category")
        if category:
            queryset = queryset.filter(category_id=category)
        return queryset
