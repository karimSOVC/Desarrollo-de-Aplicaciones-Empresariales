from rest_framework.routers import SimpleRouter

from .views import CategoryViewSet, ProductViewSet

# SimpleRouter: the /api/ root page stays the one of the quiz router.
router = SimpleRouter()
router.register("categories", CategoryViewSet, basename="category")
router.register("products", ProductViewSet, basename="product")

urlpatterns = router.urls
