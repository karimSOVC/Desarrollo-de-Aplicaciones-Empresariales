from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

urlpatterns = [
    path("admin/", admin.site.urls),
    # Store catalog (week 13): /api/categories/ and /api/products/
    path("api/", include("catalog.urls")),
    # Week 15: JWT (/api/token/ and /api/token/refresh/); week 14: orders
    path("api/", include("accounts.urls")),
    path("api/", include("orders.urls")),
    path("api/", include("quiz.urls")),
    path("api-auth/", include("rest_framework.urls")),
    # The contract: a machine-readable description of every API operation.
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path(
        "api/docs/", SpectacularSwaggerView.as_view(url_name="schema"),
        name="docs",
    ),
]

# During development Django itself serves the uploaded images.
urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
