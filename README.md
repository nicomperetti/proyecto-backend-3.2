# ShipNow API — Pre-entrega Módulo 2

API Node.js + Express + MongoDB con arquitectura por capas y módulo de mocking.

## Instalación

Requisitos: Node.js 20+, npm y MongoDB.

```bash
npm install
```

Copiar `.env.example` a `.env` y completar:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/shipnow
NODE_ENV=development
```

Iniciar con `npm run dev` (producción: `npm start`). La configuración falla al arrancar si falta una variable obligatoria. No subir `.env` ni `node_modules`.

## Mocking — `/api/mocks`

Los datos se generan con `@faker-js/faker`. `qty` acepta enteros entre 1 y 100; por defecto es 5.

| Método | Endpoint | Acción |
|---|---|---|
| GET | `/api/mocks/users?qty=2` | Genera clientes de prueba, rol `USER`, sin guardar. |
| GET | `/api/mocks/couriers?qty=2` | Genera repartidores, rol `COURIER`, sin guardar. |
| GET | `/api/mocks/orders?qty=2` | Genera pedidos de prueba con referencias de cliente/repartidor. |
| GET | `/api/mocks/deliveries?qty=2` | Genera entregas relacionadas con pedidos y repartidores. |
| GET | `/api/mocks/all?qty=2` | Genera un conjunto completo con IDs relacionados entre sí. |
| GET | `/api/mocks/counts` | Devuelve conteos actuales en MongoDB. |
| POST | `/api/mocks/seed?qty=10` | Inserta datos relacionados en MongoDB. |

Los GET responden con `persistido: false` y no acceden a la base para guardar. Para probar:

```bash
curl "http://localhost:3000/api/mocks/users?qty=2"
curl "http://localhost:3000/api/mocks/all?qty=3"
curl -X POST "http://localhost:3000/api/mocks/seed?qty=10"
curl "http://localhost:3000/api/mocks/counts"
```

`qty` en `seed` es la cantidad de clientes y pedidos. Se agregan además `ceil(qty/3)` repartidores (mínimo uno) y una entrega por pedido. Por ejemplo, `qty=10` inserta 10 clientes + 4 repartidores en `users`, 10 pedidos en `orders` y 10 entregas en `deliveries` (34 documentos en total). Los usuarios de prueba se guardan con contraseña hasheada; contraseña demo: `ShipNow123!`.

Cada POST seed agrega otro lote; no borra registros existentes. Usar únicamente en una base de desarrollo/prueba, nunca en producción.

## Relaciones y constantes

Los clientes y repartidores son documentos de `users` con roles `USER` y `COURIER`. Cada pedido referencia un cliente y un repartidor; cada entrega referencia un pedido y el repartidor asignado. Los estados y prioridades se toman de `src/constants/index.js` (`ORDER_STATUS`, `ORDER_PRIORITY`, `DELIVERY_STATUS`, `USER_ROLES`), todos congelados con `Object.freeze`.

## Arquitectura

`routes → controllers → services → repositories → models`. El módulo mock sigue exactamente ese flujo: `mock.routes.js`, `mock.controller.js`, `mock.service.js`, `mock.repository.js`. Faker y reglas de generación están en Service; únicamente Repository ejecuta operaciones Mongoose (`insertMany`, `countDocuments`). Los controllers no importan Mongoose.

## Endpoints existentes

- Productos: `/api/products` (GET, POST, GET/PUT/DELETE por `:id`).
- Usuarios: `/api/users` (GET, POST, GET/PUT/DELETE por `:id`).
- Salud: `/api/health`.

Subir a GitHub sin `node_modules` ni `.env`; el `.gitignore` ya los excluye.
