from django.db import transaction
from rest_framework import serializers

from catalog.models import Product

from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    product_id = serializers.IntegerField(source="product.id", read_only=True)
    product_name = serializers.CharField(source="product.name", read_only=True)
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = OrderItem
        fields = ["product_id", "product_name", "quantity", "unit_price", "subtotal"]


class OrderSerializer(serializers.ModelSerializer):
    """How an order is read: with its lines, its total and its status."""

    username = serializers.CharField(source="user.username", read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = ["id", "username", "created_at", "status", "status_display", "total", "items"]


class OrderLineSerializer(serializers.Serializer):
    """One line sent by the cart: which product and how many."""

    product_id = serializers.PrimaryKeyRelatedField(queryset=Product.objects.all())
    quantity = serializers.IntegerField(min_value=1)


class OrderCreateSerializer(serializers.Serializer):
    """What the client sends to create an order: only the lines.

    The price, the total and the status are decided by the server.
    """

    items = OrderLineSerializer(many=True)

    def validate_items(self, items):
        if not items:
            raise serializers.ValidationError("El carrito está vacío.")
        ids = [line["product_id"].id for line in items]
        if len(ids) != len(set(ids)):
            raise serializers.ValidationError("Un producto aparece dos veces en el pedido.")
        return items

    def create(self, validated_data):
        user = validated_data["user"]
        lines = validated_data["items"]

        # Everything inside one transaction: if one line fails, nothing is saved.
        with transaction.atomic():
            ids = [line["product_id"].id for line in lines]
            # select_for_update locks these rows until the transaction ends,
            # so two orders at the same time cannot sell the same last unit.
            products = Product.objects.select_for_update().filter(id__in=ids)
            products_by_id = {product.id: product for product in products}

            errors = []
            for line in lines:
                product = products_by_id[line["product_id"].id]
                if line["quantity"] > product.stock:
                    if product.stock == 0:
                        errors.append(f"«{product.name}» está agotado.")
                    else:
                        errors.append(
                            f"Solo quedan {product.stock} unidades de «{product.name}»."
                        )
            if errors:
                raise serializers.ValidationError({"items": errors})

            order = Order.objects.create(user=user)
            total = 0
            for line in lines:
                product = products_by_id[line["product_id"].id]
                OrderItem.objects.create(
                    order=order,
                    product=product,
                    quantity=line["quantity"],
                    unit_price=product.price,
                )
                product.stock = product.stock - line["quantity"]
                product.save(update_fields=["stock"])
                total = total + product.price * line["quantity"]

            order.total = total
            order.save(update_fields=["total"])
        return order
