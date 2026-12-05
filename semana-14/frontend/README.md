# Semana 14 — Frontend (React + Vite)

Cliente de la tienda CineLab con ingreso, carrito y pedidos. Consume la API de
[`../backend`](../backend).

```powershell
npm install
copy .env.example .env.local
npm run dev
```

Las instrucciones completas, dónde vive el carrito y por qué, y la tabla
servidor/cliente están en el [README de semana-14](../README.md).

## Archivos nuevos de la semana 14

```text
src/
├── context/
│   ├── authContext.js / AuthProvider.jsx    usuario y token (estado + localStorage)
│   └── cartContext.js / CartProvider.jsx    carrito compartido (estado + localStorage)
├── hooks/
│   ├── useAuth.js                           lee la sesión desde cualquier componente
│   └── useCart.js                           lee y cambia el carrito
├── services/
│   ├── apiClient.js                         Axios; setAuthToken pone el token
│   ├── authService.js                       login
│   └── orderService.js                      list, get, create
├── components/ProtectedRoute/               pantallas que piden ingreso
└── pages/
    ├── LoginPage/                           formulario controlado y mensaje de error
    ├── ProductDetailPage/                   detalle con cantidad
    ├── CartPage/                            líneas, cantidades, total provisional y confirmar
    └── OrdersPage/                          mis pedidos
```

Ningún componente importa Axios: todos usan los servicios.
