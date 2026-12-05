# Semana 14 — Componentes de una aplicación de comercio electrónico

La tienda CineLab de la semana 13 ahora tiene **ingreso de usuarios**,
**carrito** y **pedidos**. Siguen siendo dos proyectos que se levantan por
separado:

| Carpeta | Lado | Qué hace | Dirección |
| --- | --- | --- | --- |
| [`backend`](backend) | Servidor | Django + DRF. Apps `catalog` (categorías y productos), `accounts` (ingreso) y `orders` (pedidos) | `http://127.0.0.1:8000/api/` |
| [`frontend`](frontend) | Cliente | React + Vite. Tienda, detalle, carrito, ingreso y mis pedidos | `http://localhost:5173/tienda` |

## Modelos

```text
User 1 ──── N Order 1 ──── N OrderItem N ──── 1 Product N ──── 1 Category
              user             order                product          category
              created_at       quantity             price, stock
              status           unit_price  (precio del momento de la compra)
              total            subtotal = unit_price × quantity
```

- `Order.status` empieza en **Pendiente de pago** (`pending`); también existen
  `paid` y `cancelled` para la semana del pago.
- `OrderItem.unit_price` guarda el precio de ese día: si luego cambia el precio
  del producto, el pedido antiguo no cambia.
- En el administrador, el pedido muestra sus líneas como bloque dentro del
  mismo formulario (`TabularInline`).

## 1. Levantar el backend

```powershell
cd semana-14/backend
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py createsuperuser
.\.venv\Scripts\python.exe manage.py seed_catalog
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```

Usuarios de prueba (creados desde <http://127.0.0.1:8000/admin/>):

| Usuario | Nombre | Rol | Qué puede hacer |
| --- | --- | --- | --- |
| `karim` | — | staff | Comprar y además crear, editar y eliminar productos |
| `jose` | José | cliente | Comprar y ver sus pedidos |

Las contraseñas no están en el repositorio.

## 2. Levantar el frontend

```powershell
cd semana-14/frontend
npm install
copy .env.example .env.local
npm run dev
```

`.env.local` ya no lleva token: el token sale del ingreso.

## API

| Método | Ruta | Qué hace | Quién |
| --- | --- | --- | --- |
| POST | `/api/auth/login/` | Valida usuario y contraseña con Django; responde `token` y `user` (200), 401 si no coinciden, 400 si faltan datos | Cualquiera |
| GET | `/api/products/`, `/api/products/{id}/`, `/api/categories/` | Catálogo con la categoría anidada | Cualquiera |
| POST / PATCH / DELETE | `/api/products/…` | Cambiar el catálogo | Staff |
| GET | `/api/orders/` | **Solo** los pedidos del usuario del token | Con token (`IsAuthenticated`) |
| GET | `/api/orders/{id}/` | Un pedido propio | Con token |
| POST | `/api/orders/` | Crea el pedido con `{"items": [{"product_id", "quantity"}]}` | Con token |

Al crear el pedido, el servidor:

1. bloquea las filas de los productos (`select_for_update`) dentro de una transacción;
2. comprueba que haya stock de cada línea (si no, 400 y no se guarda nada);
3. guarda cada línea con el precio actual, descuenta el stock y calcula el total;
4. devuelve el pedido con el estado inicial `pending`.

El cliente nunca envía precios ni el total.

La colección de Postman está en
[`backend/postman`](backend/postman/Lab14-Tienda-CineLab.postman_collection.json);
la variable `jose_password` va vacía y hay que llenarla en Postman.

## Pantallas

| Ruta | Pantalla | ¿Pide ingreso? |
| --- | --- | --- |
| `/tienda` | Catálogo con filtro y «Agregar al carrito» | No |
| `/tienda/:id` | Detalle del producto con cantidad | No |
| `/carrito` | Carrito con total provisional | No (para confirmar, sí) |
| `/ingresar` | Formulario de ingreso | No |
| `/mis-pedidos` | Pedidos del usuario | Sí |
| `/tienda/nuevo`, `/tienda/:id/editar` | Formulario de producto | Sí, y ser staff |

`ProtectedRoute` lleva a `/ingresar` a quien no ingresó, y después lo devuelve
a la pantalla que quería abrir. Eso solo oculta la pantalla: la protección
real es `IsAuthenticated` en Django, porque cualquiera puede llamar a la API
sin pasar por React.

## Dónde vive la identidad

`AuthProvider` (en `src/context`) guarda `{ user, token }` en el estado de
React y en `localStorage` (`cinelab-auth`). El usuario se pide **una sola
vez**, en el ingreso; después la cabecera, el carrito y «mis pedidos» lo leen
con `useAuth()` sin volver a llamar a la API. El token se pone en la cabecera
`Authorization: Token …` de Axios (`setAuthToken`). «Salir» borra las dos
cosas.

## Dónde vive el carrito y por qué

El carrito vive **en el cliente**, en `CartProvider` (`src/context`):

- Es un solo estado por encima de todas las pantallas (`main.jsx` envuelve la
  aplicación con `CartProvider`). La tienda, el detalle, el carrito y el
  contador de la cabecera leen el mismo arreglo con `useCart()`: no hay copias.
- Cada cambio se copia a `localStorage` (`cinelab-cart`), así que el carrito
  sobrevive a recargar la página o cerrar la pestaña.
- No se guarda en Django porque mientras el usuario elige no hay nada que
  confirmar: guardarlo en el servidor sería una petición por cada clic, y un
  visitante sin cuenta también puede llenar el carrito. El servidor recién lo
  conoce cuando el usuario confirma el pedido.
- Por eso el total del carrito es **provisional**: lo calcula el navegador con
  los precios que vio. El total válido es el que devuelve el servidor.

## Cuándo se descuenta el stock

Se descuenta **al crear el pedido** (no al pagarlo). Así, quien confirma
primero se queda con la unidad y nadie paga algo que ya no existe. La
desventaja es que un pedido que nunca se paga deja unidades apartadas; en la
semana del pago habrá que devolver el stock de los pedidos cancelados o
vencidos.

**Última unidad (probado):** con la Gorra azul en 1 unidad, jose y karim la
tenían en su carrito. jose confirmó primero: 201 y stock 0. karim confirmó
después: 400 con `«Gorra azul» está agotado.`, que la pantalla del carrito
muestra; su carrito no se borra y no se guardó ningún pedido.

**Si los dos pedidos llegaran a la vez:** sin bloqueo, las dos peticiones
podrían leer `stock = 1`, pasar la comprobación y vender dos gorras. Por eso
la creación usa `transaction.atomic()` + `select_for_update()`: la segunda
petición espera a que termine la primera y luego lee `stock = 0`. En SQLite
toda la base se bloquea al escribir; en PostgreSQL o MySQL el bloqueo es por
fila. Otra opción es un `UPDATE … SET stock = stock - n WHERE stock >= n` y
revisar cuántas filas cambiaron.

## Servidor y cliente

| Pieza | Servidor (Django) | Cliente (React) |
| --- | --- | --- |
| Base de datos | `Order`, `OrderItem` + migración `orders/0001` | — |
| Ingreso | `LoginView`, `LoginSerializer`, `UserSerializer`, `Token` | `authService`, `LoginPage`, `AuthProvider` |
| Identidad | `TokenAuthentication`, `IsAuthenticated` | `useAuth`, cabecera con nombre y «Salir», `ProtectedRoute` |
| Catálogo | `ProductViewSet`, `CategoryViewSet` | `CatalogPage`, `ProductDetailPage`, `ProductCard` |
| Carrito | — (no existe hasta confirmar) | `CartProvider`, `useCart`, `CartPage`, contador |
| Pedido | `OrderCreateSerializer` (stock, total, transacción) | `orderService.create`, botón «Confirmar pedido» |
| Mis pedidos | `OrderViewSet.get_queryset` filtra por `request.user` | `orderService.list`, `OrdersPage` |
| Administración | `OrderAdmin` con `OrderItemInline` | — |

## Pruebas

```powershell
cd semana-14/backend
.\.venv\Scripts\python.exe manage.py test accounts orders catalog
```

13 pruebas: ingreso correcto, contraseña incorrecta (401), datos vacíos
(400), pedidos sin token (401), total y stock calculados por el servidor,
última unidad, línea fallida que no guarda nada, cada usuario ve solo sus
pedidos, carrito vacío, y las 4 del catálogo.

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
