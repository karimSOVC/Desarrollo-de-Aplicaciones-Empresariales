from django.contrib import admin

from .models import Category, Product


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ["name", "description", "product_count"]
    search_fields = ["name"]

    @admin.display(description="productos")
    def product_count(self, category):
        return category.products.count()


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["name", "category", "price", "stock", "has_image"]
    list_filter = ["category"]
    search_fields = ["name", "description"]
    list_editable = ["price", "stock"]
    list_select_related = ["category"]

    @admin.display(description="imagen", boolean=True)
    def has_image(self, product):
        return bool(product.image)
