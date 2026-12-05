from rest_framework import serializers

from .models import Category, Product


class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Category
        fields = ["id", "name", "description", "product_count"]
        read_only_fields = ["id", "product_count"]


class NestedCategorySerializer(serializers.ModelSerializer):
    """The category as it travels inside each product."""

    class Meta:
        model = Category
        fields = ["id", "name", "description"]


class ProductSerializer(serializers.ModelSerializer):
    # Read: the whole category, so the list needs no second request.
    category = NestedCategorySerializer(read_only=True)
    # Write: only the id of the category.
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(), source="category", write_only=True,
    )

    class Meta:
        model = Product
        fields = [
            "id", "name", "description", "price", "stock", "image",
            "category", "category_id", "created_at",
        ]
        read_only_fields = ["id", "created_at"]
