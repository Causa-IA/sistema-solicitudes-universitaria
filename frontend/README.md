# Frontend – Sistema de Gestión de Solicitudes Universitarias

Svelte 5 + Vite. Consume la API FastAPI del proyecto.

## Requisitos
- Node.js 20 o superior

## Instalación y ejecución
```powershell
cd frontend
npm install
npm run dev
```
Abrir http://localhost:5173

## Configuración
`.env` define la URL del backend:
```
VITE_API_URL=https://sistema-solicitudes-universitaria.onrender.com
```
Para usar el backend local: `VITE_API_URL=http://127.0.0.1:8000`.
El backend debe permitir el origen `http://localhost:5173` (CORS).

## Estructura
- `src/lib/http.js`: cliente HTTP (token JWT, errores)
- `src/lib/repositories/`: patrón Repository, un archivo por módulo de la API
- `src/lib/estados.js`: patrón State del ciclo de vida de la solicitud
- `src/lib/config.js`: roles y IDs de rol
- `src/pages/`: pantallas; `src/components/`: componentes reutilizables
