from pathlib import Path

from django.core.files import File
from django.core.management.base import BaseCommand

from catalog.models import Category, Product

IMAGES = Path(__file__).resolve().parents[2] / "seed_images"

CATEGORIES = {
    "Canchita": "Canchita preparada al momento en distintos sabores y tamaños.",
    "Snacks y bebidas": "Acompañamientos y bebidas para disfrutar la función.",
    "Merchandising": "Recuerdos y artículos de CineLab.",
}

# (name, category, description, price, stock, image file)
PRODUCTS = [
    ("Canchita salada grande", "Canchita", "Canchita recién hecha con mantequilla y un toque de sal.", "14.50", 60, "canchita_salada.jpg"),
    ("Canchita dulce", "Canchita", "Canchita acaramelada, crujiente y dulce.", "16.00", 45, "canchita_dulce.jpg"),
    ("Balde clásico", "Canchita", "Balde grande de canchita con caramelo y chocolate para compartir.", "22.90", 30, "balde_clasico.jpg"),
    ("Nachos con queso", "Snacks y bebidas", "Nachos crocantes con queso cheddar, aceitunas y jalapeños.", "18.50", 25, "nachos_queso.jpg"),
    ("Limonada grande", "Snacks y bebidas", "Bebida fría de 500 ml, ideal para una película larga.", "9.50", 80, "limonada.jpg"),
    ("Dúo de refrescos", "Snacks y bebidas", "Dos refrescos fríos de fruta para compartir.", "15.00", 40, "duo_refrescos.jpg"),
    ("Taza clásica blanca", "Merchandising", "Taza de cerámica de 350 ml.", "25.00", 15, "taza_blanca.jpg"),
    ("Taza clásica negra", "Merchandising", "Taza de cerámica de 350 ml en color negro.", "25.00", 12, "taza_negra.jpg"),
    ("Gorra azul", "Merchandising", "Gorra de tela con visera curva y ajuste trasero.", "35.00", 20, "gorra.jpg"),
]


class Command(BaseCommand):
    help = "Carga las 3 categorías y los 9 productos de la tienda de CineLab (solo los que falten)."

    def handle(self, *args, **options):
        categories = {}
        for name, description in CATEGORIES.items():
            categories[name], _ = Category.objects.get_or_create(
                name=name, defaults={"description": description},
            )
        created = 0
        for name, category, description, price, stock, image in PRODUCTS:
            if Product.objects.filter(name=name).exists():
                continue
            product = Product(category=categories[category], name=name,
                              description=description, price=price, stock=stock)
            with open(IMAGES / image, "rb") as file:
                product.image.save(image, File(file), save=False)
            product.save()
            created += 1
        self.stdout.write(f"Listo: {len(categories)} categorías, {created} productos nuevos.")
