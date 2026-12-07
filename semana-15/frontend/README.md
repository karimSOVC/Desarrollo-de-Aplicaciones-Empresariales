# Semana 15 — Frontend (React + Vite)

Cliente de la tienda CineLab con ingreso por JWT, carrito y pedidos. Consume
la API de [`../backend`](../backend).

```powershell
npm install
copy .env.example .env.local
npm run dev
```

`.env.local` solo lleva `VITE_API_URL`: las variables `VITE_` llegan al
navegador, así que nunca llevan secretos.

## Cambios de la semana 15

```text
src/
├── services/
│   ├── apiClient.js      tokens (acceso en memoria, refresco en localStorage),
│   │                     interceptor de petición (Bearer) y de respuesta (401 → refresco)
│   └── authService.js    POST /token/
├── context/
│   └── AuthProvider.jsx  solo la identidad; al vencer la sesión lleva a /ingresar
└── pages/LoginPage/      ingreso contra /api/token/
```

Las instrucciones completas y la auditoría están en el
[README de semana-15](../README.md).
