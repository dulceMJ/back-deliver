# Delivery API

Backend de una aplicación de gestión y seguimiento de paquetes. Permite administrar usuarios, asignar paquetes a repartidores y consultar actualizaciones de estado y ubicación.

## Tecnologías

- Node.js
- Express
- PostgreSQL
- Prisma ORM
- MongoDB
- Socket.IO
- JWT
- bcryptjs

## Arquitectura

El backend utiliza una arquitectura modular organizada por funcionalidades.

```text
src/
├── database/
│   ├── mongodb/
│   └── postgresql/
├── middleware/
├── modules/
│   ├── auth/
│   ├── packages/
│   └── users/
├── sockets/
└── app.js

prisma/
scripts/
server.js
```

### Responsabilidad de las bases de datos

- **PostgreSQL:** almacena usuarios y paquetes.
- **MongoDB:** almacena las ubicaciones de los repartidores para el seguimiento.

Prisma se utiliza para interactuar con PostgreSQL y el controlador nativo de MongoDB para las operaciones de seguimiento.

## Instalación

Clonar el repositorio e instalar las dependencias:

```bash
npm install
```

Configurar las variables de entorno en un archivo `.env`:

```env
PORT=3000
DATABASE_URL="postgresql://USUARIO:CONTRASEÑA@localhost:5432/deliverydb"
MONGODB_URI="mongodb://localhost:27017"
JWT_SECRET="tu_clave_secreta"
```

Los nombres de las variables deben coincidir con los utilizados en la configuración del proyecto.

Generar el cliente de Prisma:

```bash
npx prisma generate
```

## Ejecución

Iniciar en modo desarrollo:

```bash
npm run dev
```

Iniciar en modo normal:

```bash
npm start
```

Comprobar el funcionamiento:

```http
GET /api/health
```

## Endpoints

Todas las rutas protegidas requieren un token JWT mediante el encabezado:

```http
Authorization: Bearer TOKEN
```

| Método | Endpoint | Permiso |
|---|---|---|
| POST | `/api/auth/login` | Público |
| GET | `/api/usuarios` | Admin |
| POST | `/api/packages/add` | Admin |
| GET | `/api/packages/all` | Admin |
| GET | `/api/packages/assigned` | Delivery |
| PUT | `/api/packages/:id/status` | Delivery |
| GET | `/api/health` | Público |

### Autenticación

El inicio de sesión valida las credenciales del usuario y genera un token JWT para acceder a las rutas protegidas.

### Gestión de paquetes

- Los administradores pueden registrar y consultar paquetes.
- Los paquetes se asignan a usuarios con rol `delivery`.
- Los repartidores pueden consultar sus paquetes asignados.
- Los repartidores pueden actualizar el estado de sus propios paquetes.

### Seguimiento en tiempo real

Socket.IO permite comunicar las actualizaciones de ubicación de los repartidores y compartirlas con los clientes autorizados.

Las ubicaciones se almacenan en MongoDB, manteniendo separados los datos operativos de los paquetes y usuarios.

## Migración de usuarios

El proyecto incluye un script para migrar los usuarios existentes a PostgreSQL:

```bash
npm run migrate:users
```

La migración conserva los identificadores y las contraseñas cifradas existentes.

**Importante:** ejecutar únicamente cuando corresponda realizar la migración inicial y verificar previamente el estado de los usuarios en PostgreSQL.

## Manejo de errores y seguridad

- Autenticación mediante JWT.
- Contraseñas protegidas con bcryptjs.
- Middleware de autorización por roles.
- Validación de operaciones sobre paquetes.
- Middleware global para errores y rutas inexistentes.

## Notas

- No compartir ni subir el archivo `.env`.
- Mantener PostgreSQL y MongoDB disponibles para ejecutar el backend.
- Los usuarios y paquetes se gestionan en PostgreSQL; MongoDB se reserva para el seguimiento de ubicaciones.