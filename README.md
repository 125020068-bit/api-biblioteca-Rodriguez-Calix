# API Biblioteca

API REST de biblioteca desarrollada con Node.js, Express, Supabase (PostgreSQL) y Swagger UI, desplegada en Netlify.

## Integrantes
- Kellyn Jolibeth Rodríguez Flores
- Katherin Estefani Cardenas Calix

## Enlaces del proyecto
- Sitio en Netlify / Swagger UI: https://api-biblioteca-rodriguez-calix.netlify.app/docs/
- Endpoint de salud: https://api-biblioteca-rodriguez-calix.netlify.app/api/health

## Requisitos previos
- Node.js versión 22 o superior (LTS)
- Git
- Proyecto creado en Supabase con el esquema, tablas, RLS y datos de prueba ejecutados desde `sql/schema.sql` en el SQL Editor

## Instalación y ejecución local

1. **Instalar dependencias:**
   Abre una terminal en la carpeta del proyecto y ejecuta:
   `npm install`

2. **Configurar variables de entorno (`.env`):**
   Copia el archivo `.env.example` como `.env` y define las variables requeridas sin comillas ni espacios:
   `cp .env.example .env`
   Dentro de `.env`, configura `SUPABASE_URL` y `SUPABASE_SECRET_KEY` con los valores de tu proyecto en Supabase.
   > Nota: Nunca subas el archivo `.env` ni llaves secretas a GitHub.

3. **Ejecutar el proyecto en local:**
   Inicia el entorno local con Netlify CLI:
   `npx netlify-cli dev`
   (o `npm run dev` si está configurado en `package.json`).

4. **Abrir Swagger y probar la API:**
   - Documentación Swagger UI: http://localhost:8888/docs/
   - Estado de la API: http://localhost:8888/api/health

## Endpoints principales
- `GET /api/health`
- `GET /api/categorias`
- `GET /api/autores`
- `GET /api/socios`
- `GET /api/libros` (soporta filtro `?categoria_id=`)
- `GET /api/libros/{id}`
- `POST /api/libros`
- `PUT /api/libros/{id}`
- `DELETE /api/libros/{id}`
- `GET /api/prestamos`
- `POST /api/prestamos`
- `PUT /api/prestamos/{id}/devolver`

## Despliegue en Netlify y buenas prácticas en GitHub
- Mantener `netlify.toml` en la raíz del repositorio junto a `package.json`.
- Configurar `SUPABASE_URL` y `SUPABASE_SECRET_KEY` en las variables de entorno de Netlify (y hacer un nuevo deploy si se modifican).
- Verificar que el repositorio de GitHub sea público, que no contenga `.env` ni secretos y que ambos integrantes tengan commits.
