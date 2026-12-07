from rest_framework import mixins, status, viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import Order
from .serializers import OrderCreateSerializer, OrderSerializer


class OrderViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.CreateModelMixin,
    viewsets.GenericViewSet,
):
    """GET /api/orders/ (my orders), GET /api/orders/{id}/ and POST /api/orders/.

    IsAuthenticated protects the API itself: hiding the screen in React
    does not stop anyone from calling these URLs.
    """

    permission_classes = [IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        # The API docs (drf-spectacular) read this without a real user.
        if getattr(self, "swagger_fake_view", False):
            return Order.objects.none()
        # Only the orders of the user who sends the token. Another user's
        # order is not in this list, so asking for it answers 404.
        return (
            Order.objects.filter(user=self.request.user)
            .prefetch_related("items__product")
            .order_by("-created_at")
        )

    def get_serializer_class(self):
        if self.action == "create":
            return OrderCreateSerializer
        return OrderSerializer

    def create(self, request):
        serializer = OrderCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = serializer.save(user=request.user)
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)
