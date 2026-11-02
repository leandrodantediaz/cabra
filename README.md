# Cabra

Tienda online (monorepo) con React + ASP.NET Core 8 + SQL Server.

Misma arquitectura que NgRegaleria: API REST + JWT, SPA con tienda y panel admin, imágenes en `wwwroot/uploads/products`.

## Requisitos

- [.NET 8 SDK](https://dotnet.microsoft.com/download)
- [Node.js 20+](https://nodejs.org/)
- SQL Server (instancia `localhost\MSSQLSERVER01`)

## Estructura

```
Cabra/
├── backend/Cabra.Api/     # API REST + JWT + Identity
├── frontend/cabra-web/    # Tienda + panel admin
└── Resources/             # Brand assets (logo, etc.)
```

## Base de datos

Creá la base **en SQL Server Management Studio** (o `sqlcmd`) sobre la misma instancia:

- Servidor: `localhost\MSSQLSERVER01`
- Nombre de la base: `cabra`

No hace falta crear tablas a mano: al iniciar la API se aplican migraciones y seed (roles, categorías iniciales, admin).

Connection string en `backend/Cabra.Api/appsettings.json`:

```
Server=localhost\MSSQLSERVER01;Database=cabra;Trusted_Connection=True;TrustServerCertificate=True;
```

## Usuario admin (desarrollo)

| Campo | Valor |
|-------|--------|
| Email | `admin@cabra.com` |
| Contraseña | `admin` |

Los clientes se registran desde `/registro` (rol `Cliente`).

## Arranque local

**Terminal 1 — API**

```powershell
cd backend\Cabra.Api
dotnet run
```

API: http://localhost:5080

**Terminal 2 — Frontend**

```powershell
cd frontend\cabra-web
npm install
npm run dev
```

Tienda: http://localhost:5177

## Imágenes de productos

Se guardan sin recomprimir (misma lógica que NgRegaleria) en:

`backend/Cabra.Api/wwwroot/uploads/products/{guid}{ext}`

URL pública: `/uploads/products/...` (proxy Vite en desarrollo; same-origin en producción).

Formatos: `.jpg`, `.jpeg`, `.png`, `.webp` — máx. 5 MB — hasta 3 slots por producto.

## Funcionalidades

- Tienda responsive con menú por categorías/subcategorías
- Buscador, ofertas, ficha de producto
- Carrito → WhatsApp
- Login JWT con roles `Admin` / `Cliente`
- Panel admin: CRUD categorías, subcategorías, productos + imágenes
