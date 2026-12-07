from django.contrib import admin

from .models import Order, OrderItem


class OrderItemInline(admin.TabularInline):
    """The lines of the order, shown as a block inside the order form."""

    model = OrderItem
    extra = 0
    fields = ["product", "quantity", "unit_price", "subtotal"]
    readonly_fields = ["subtotal"]
    autocomplete_fields = ["product"]

    @admin.display(description="subtotal")
    def subtotal(self, item):
        if item.unit_price is None or item.quantity is None:
            return "-"
        return item.subtotal


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ["id", "user", "created_at", "status", "total", "line_count"]
    list_filter = ["status", "created_at"]
    search_fields = ["user__username"]
    readonly_fields = ["created_at"]
    inlines = [OrderItemInline]

    @admin.display(description="líneas")
    def line_count(self, order):
        return order.items.count()
