from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models

from catalog.models import Product


class Order(models.Model):
    PENDING = "pending"
    PAID = "paid"
    CANCELLED = "cancelled"
    STATUS_CHOICES = [
        (PENDING, "Pendiente de pago"),
        (PAID, "Pagado"),
        (CANCELLED, "Cancelado"),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="orders",
        verbose_name="usuario",
    )
    created_at = models.DateTimeField("fecha", auto_now_add=True)
    status = models.CharField("estado", max_length=20, choices=STATUS_CHOICES, default=PENDING)
    # The server calculates the total; the client never sends it.
    total = models.DecimalField("total", max_digits=10, decimal_places=2, default=0)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "pedido"
        verbose_name_plural = "pedidos"

    def __str__(self):
        return f"Pedido {self.id} de {self.user}"


class OrderItem(models.Model):
    order = models.ForeignKey(
        Order, on_delete=models.CASCADE, related_name="items", verbose_name="pedido"
    )
    product = models.ForeignKey(
        Product, on_delete=models.PROTECT, related_name="order_items", verbose_name="producto"
    )
    quantity = models.PositiveIntegerField("cantidad", validators=[MinValueValidator(1)])
    # Price at the moment of the purchase: it does not change if the product price changes later.
    unit_price = models.DecimalField("precio unitario", max_digits=8, decimal_places=2)

    class Meta:
        verbose_name = "línea del pedido"
        verbose_name_plural = "líneas del pedido"

    def __str__(self):
        return f"{self.quantity} x {self.product}"

    @property
    def subtotal(self):
        return self.unit_price * self.quantity
