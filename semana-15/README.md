# Semana 15 — Seguridad en una aplicación de comercio electrónico

La tienda CineLab de las semanas 13 y 14 ahora usa **JWT** con caducidad,
permisos distintos para cada recurso, variables de entorno y una
**auditoría de seguridad** con lo que se encontró, lo que se corrigió y lo que
queda pendiente.

| Carpeta | Lado | Qué hace | Dirección |
| --- | --- | --- | --- |
| [`backend`](backend) | Servidor | Django + DRF + simplejwt. Apps `catalog`, `accounts` (tokens) y `orders` | `http://127.0.0.1:8000/api/` |
| [`frontend`](frontend) | Cliente | React + Vite. Tienda, carrito, ingreso y mis pedidos | `http://localhost:5173/tienda` |

## 1. Levantar el backend

```powershell
cd semana-15/backend
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
copy .env.example .env
.\.venv\Scripts\python.exe -c "from django.core.management.utils import get_random_secret_key as k; print(k())"
```

Pegar la clave que se imprime en `DJANGO_SECRET_KEY` de `.env`, entre comillas
simples. Sin esa variable el servidor no arranca: ya no hay una clave de
respaldo escrita en el código.

```powershell
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py createsuperuser
.\.venv\Scripts\python.exe manage.py seed_catalog
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```

| Variable de `backend/.env` | Para qué |
| --- | --- |
| `DJANGO_SECRET_KEY` | Firma las sesiones y los JWT. Distinta en cada máquina |
| `DJANGO_DEBUG` | `True` solo en la máquina de clase. Si falta, vale `False` |
| `DJANGO_ALLOWED_HOSTS` | Direcciones que el servidor acepta, separadas por comas |
| `CORS_ALLOWED_ORIGINS` | Orígenes que pueden llamar a la API desde el navegador |

Usuarios de prueba (creados desde el administrador): `karim` (staff) y `jose`
(cliente, José). Las contraseñas no están en el repositorio.

## 2. Levantar el frontend

```powershell
cd semana-15/frontend
npm install
copy .env.example .env.local
npm run dev
```

`.env.local` solo lleva `VITE_API_URL`. Todo lo que empieza con `VITE_` se
empaqueta dentro del código que descarga el navegador, así que ahí nunca va un
secreto.

## Autenticación con JWT

| Método | Ruta | Respuesta |
| --- | --- | --- |
| POST | `/api/token/` | `{ access, refresh, user }` (200), 401 si la contraseña no coincide, 400 si faltan datos, 429 después de 10 intentos en un minuto |
| POST | `/api/token/refresh/` | `{ access }` nuevo (200) o 401 si el refresh ya no vale |

- El token de **acceso** dura **5 minutos** y viaja en
  `Authorization: Bearer <access>`.
- El token de **refresco** dura **1 día** y solo sirve para pedir otro acceso.
- `/api/token/` devuelve también el usuario, así React no necesita otra
  petición para saber quién ingresó.

## Permisos por recurso

| Recurso | Sin sesión | Cliente (jose) | Staff (karim) |
| --- | --- | --- | --- |
| `GET /api/products/`, `/api/categories/` | 200 | 200 | 200 |
| `POST / PATCH / DELETE /api/products/…` | 401 | **403** | 201 / 200 / 204 |
| `GET / POST /api/orders/` | **401** | 200 / 201 (solo los suyos) | 200 / 201 (solo los suyos) |
| `GET /api/orders/{id}/` de otro usuario | 401 | **404** | **404** |

El catálogo usa `IsStaffOrReadOnly`; los pedidos, `IsAuthenticated` y un
`get_queryset` que filtra por `request.user`. Las pantallas de React también
se ocultan, pero la protección real está en el servidor.

## El token en el cliente

Todo está en [`frontend/src/services/apiClient.js`](frontend/src/services/apiClient.js):

- **Acceso:** en una variable del módulo (memoria). No se guarda en
  `localStorage` y no se escribe en la consola.
- **Refresco:** en `localStorage` (`cinelab-refresh`), para que la sesión siga
  al recargar la página.
- **Interceptor de petición:** agrega `Authorization: Bearer …` a cada
  petición. Ningún componente toca el token.
- **Interceptor de respuesta:** si llega un 401, pide un acceso nuevo a
  `/api/token/refresh/` y repite la petición una vez. Si el refresco también
  falla, borra la sesión, muestra «Tu sesión venció» y lleva a `/ingresar`.

`AuthProvider` solo guarda la identidad (`cinelab-user`) y le pasa a
`apiClient` qué hacer cuando la sesión termina.

## Pruebas de ataque

- **Total manipulado:** se envió `"total": "1.00"` con una Canchita dulce de
  S/ 16.00. La API respondió 201 con `total: "16.00"`: el serializador del
  pedido solo lee `items` y calcula el total con los precios de la base de
  datos. No hizo falta corregir la vista.
- **Pedido ajeno:** con el token de karim se pidió `/api/orders/1/`, que es de
  jose: **404**. Con el token de jose: 200.

## Auditoría de seguridad

| # | Comprobación | Hallazgo | Corrección | Estado |
| --- | --- | --- | --- | --- |
| 1 | Claves en el código | `settings.py` tenía una clave de respaldo escrita | `DJANGO_SECRET_KEY` solo desde `.env`; sin ella no arranca | Corregido |
| 2 | Modo depuración | `DEBUG = True` fijo | `DJANGO_DEBUG` desde `.env`, `False` si falta | Corregido |
| 3 | Hosts y CORS | Listas escritas en `settings.py` | `DJANGO_ALLOWED_HOSTS` y `CORS_ALLOWED_ORIGINS` desde `.env`; un origen extraño no recibe permiso CORS | Corregido |
| 4 | Vencimiento del token | El token de DRF de la semana 14 no vencía nunca | JWT: acceso de 5 min y refresco de 1 día | Corregido |
| 5 | Token en el navegador | El token estaba en `localStorage` y lo ponían los componentes con `setAuthToken` | Acceso solo en memoria dentro de `apiClient`; interceptores de Axios | Corregido |
| 6 | Refresco en `localStorage` | Si una página sufriera XSS, podrían leerlo | Se acepta para la clase; lo ideal es una cookie `HttpOnly` | Pendiente |
| 7 | Permisos del catálogo | Ya era de solo lectura para clientes | Comprobado: cliente 403, staff 201 | Sin cambio |
| 8 | Pedidos sin sesión | Ya pedían `IsAuthenticated` | Comprobado: sin token 401, con Bearer 200 | Sin cambio |
| 9 | Total enviado por el cliente | El servidor ya lo ignoraba | Comprobado y con prueba (`total 1.00` → 16.00) | Sin cambio |
| 10 | Pedido de otro usuario | Ya filtraba por dueño | Comprobado y con prueba (404) | Sin cambio |
| 11 | Reglas de contraseñas | No había `AUTH_PASSWORD_VALIDATORS` | Se agregaron los cuatro validadores de Django | Corregido |
| 12 | Adivinar contraseñas | `/api/token/` aceptaba intentos sin límite | `ScopedRateThrottle`: 10 por minuto, luego 429 | Corregido |
| 13 | Clickjacking (`check --deploy` W002) | Faltaba `XFrameOptionsMiddleware` | Agregado | Corregido |
| 14 | HTTPS y cookies seguras (W004, W008, W012, W016) | Desactivados | Se activan solos cuando `DEBUG=False` | Corregido |
| 15 | HSTS para subdominios y precarga (W005, W021) | Aparecen con `DEBUG=False` | Depende del dominio real | Pendiente |
| 16 | Documentación de la API (W001) | `OrderViewSet` fallaba al generar el esquema sin usuario | `get_queryset` devuelve una lista vacía para la documentación | Corregido |
| 17 | Secretos en React | — | Solo `VITE_API_URL`; el token no se escribe en la consola | Sin cambio |
| 18 | Dependencias | `npm audit`: 0 vulnerabilidades; `pip list --outdated`: solo pip | — | Sin cambio |
| 19 | Tokens del quiz (semanas 7–8) | `TokenAuthentication` sigue activo para el agente del quiz; esos tokens no vencen | Se deja después de JWT; la tienda no lo usa | Pendiente |
| 20 | Cerrar sesión | «Salir» borra los tokens del navegador, pero el refresco sigue valiendo hasta que vence | Agregar la lista negra de simplejwt | Pendiente |
| 21 | Claves en el repositorio | — | `.env` y `.env.local` en `.gitignore`; colección de Postman con contraseñas vacías | Sin cambio |

## Pruebas

```powershell
cd semana-15/backend
.\.venv\Scripts\python.exe manage.py test accounts orders catalog
```

21 pruebas: token (200, 401, 400, 429), refresco (200 y 401), pedidos sin token
y con Bearer, total manipulado, pedido ajeno (404), cliente sin permiso para
cambiar el catálogo (403), catálogo sin sesión, y las pruebas de pedidos y
catálogo de las semanas 13 y 14.

La colección de Postman está en
[`backend/postman`](backend/postman/Lab15-Seguridad-CineLab.postman_collection.json),
con `jose_password` y `karim_password` vacías.

## Créditos de las imágenes

Fotos de Wikimedia Commons, guardadas en `backend/catalog/seed_images/`:

| Archivo | Autor | Licencia |
| --- | --- | --- |
| [Popcorn!! (2521342015).jpg](https://commons.wikimedia.org/wiki/File:Popcorn!!_(2521342015).jpg) | Joelle Nebbe-Mornod | CC BY 2.0 |
| [Caramel Popcorn (32402585090).jpg](https://commons.wikimedia.org/wiki/File:Caramel_Popcorn_(32402585090).jpg) | Steven Miller | CC BY 2.0 |
| [Caramel Chocolate Popcorn in a bucket (15256400336).jpg](https://commons.wikimedia.org/wiki/File:Caramel_Chocolate_Popcorn_in_a_bucket_(15256400336).jpg) | Personal Creations | CC BY 2.0 |
| [Nachos-cheese (cropped).jpg](https://commons.wikimedia.org/wiki/File:Nachos-cheese_(cropped).jpg) | chee.hong | CC BY 2.0 |
| [Lucozade Caribbean Crush 2.jpg](https://commons.wikimedia.org/wiki/File:Lucozade_Caribbean_Crush_2.jpg) | Mx. Granger | CC0 |
| [Innocent Bubbles 1.jpg](https://commons.wikimedia.org/wiki/File:Innocent_Bubbles_1.jpg) | Mx. Granger | CC0 |
| [Merchandising Coffee mug … 'DCD' logo.jpeg](https://commons.wikimedia.org/wiki/File:Merchandising_Coffee_mug_from_band_Dead_Can_Dance_with_'DCD'_logo.jpeg) | Pittigrilli | CC BY-SA 4.0 |
| [Merchandising Coffee mug … 'DCD' logo - black.jpg](https://commons.wikimedia.org/wiki/File:Merchandising_Coffee_mug_from_band_Dead_Can_Dance_with_'DCD'_logo_-_black.jpg) | Pittigrilli | CC BY-SA 4.0 |
| [Baseball cap.jpg](https://commons.wikimedia.org/wiki/File:Baseball_cap.jpg) | TexasRebel | Dominio público |
