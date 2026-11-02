# Cabra

Tienda online de zapatillas (monorepo): React + ASP.NET Core 8 + SQL Server.

## Estructura

```
Cabra/
├── backend/Cabra.Api/     # API REST + JWT + Identity
├── frontend/cabra-web/    # Tienda + panel admin
└── Resources/             # Brand assets
```

## Base de datos

Servidor: `localhost\MSSQLSERVER01`  
Base: `cabra`

Al iniciar la API se aplican migraciones y se crea el admin.

## Usuario admin

| Campo | Valor |
|-------|--------|
| Email | `admin@cabra.com` |
| Contraseña | `admin` |

## Arranque local

```powershell
cd backend\Cabra.Api
dotnet run
```

```powershell
cd frontend\cabra-web
npm install
npm run dev
```

- API: http://localhost:5080
- Tienda: http://localhost:5177

## Tienda

- Inicio, Ofertas, Productos, Guía de talles, Contacto
- Productos: hasta 5 imágenes + talles seleccionables (36–46)
- Ofertas: imagen, título y descripción (admin)
- Contacto: formulario guardado en DB (visible en admin)
- Carrito → WhatsApp

## Imágenes

`wwwroot/uploads/products` y `wwwroot/uploads/offers` — misma lógica que NgRegaleria (sin recomprimir, máx. 5 MB).
