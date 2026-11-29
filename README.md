# Sistema de Solicitudes Universitaria – Frontend

## 1. Descripción

El frontend es una aplicación web de página única desarrollada con **Svelte 5 y Vite**. Consume la API REST del backend (FastAPI) y ofrece una interfaz distinta para cada uno de los cuatro roles del sistema: Administrador, Estudiante, Funcionario y Supervisor.

La autenticación utiliza tokens JWT y el control de acceso se aplica por rol tanto en el cliente como en el backend.

## 2. Requisitos previos

| Herramienta | Versión | Uso |
|---|---|---|
| Git | Cualquiera reciente | Descargar el repositorio |
| Node.js (incluye npm) | 20 o superior (LTS) | Instalar dependencias y ejecutar el frontend |
| Navegador | Chrome, Edge o Firefox actualizado | Abrir la aplicación |

**Sistema operativo de referencia:** Windows con PowerShell.

## 3. Instalación paso a paso

### Paso 1. Descargar el proyecto

```bash
git clone https://github.com/Causa-IA/sistema-solicitudes-universitaria.git
cd sistema-solicitudes-universitaria/frontend
```

También puede descargarse el ZIP desde GitHub y entrar a la carpeta `frontend`.

### Paso 2. Permitir scripts en PowerShell (solo la primera vez)

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

Si el sistema pide confirmación, responder `S`.

### Paso 3. Verificar Node.js

```bash
node -v
npm -v
```

Ambos comandos deben mostrar un número de versión. Si no, instalar Node.js desde https://nodejs.org y reiniciar la terminal.

### Paso 4. Instalar dependencias

```bash
npm install
```

El proceso tarda entre uno y dos minutos y crea la carpeta `node_modules`.

### Paso 5. Configurar la URL del backend

```powershell
copy .env.example .env
```

El archivo `.env` queda apuntando al backend desplegado en Render:

```env
VITE_API_URL=https://sistema-solicitudes-universitaria.onrender.com
```

Este paso es obligatorio: el archivo `.env` no se sube al repositorio y, sin él, el frontend busca el backend en `http://127.0.0.1:8000`.

### Paso 6. Ejecutar el frontend

```bash
npm run dev
```

La terminal mostrará:

```text
Local: http://localhost:5173/
```

Abrir esa dirección en el navegador. Debe usarse el puerto **5173**, porque el backend solo acepta peticiones desde ese origen (CORS).

### Paso 7. Iniciar sesión

Usar alguno de los usuarios de prueba:

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | __________________ | __________________ |
| Estudiante | __________________ | __________________ |
| Funcionario | __________________ | __________________ |
| Supervisor | __________________ | __________________ |

## 4. Nota sobre el backend en Render

El backend está alojado en el plan gratuito de Render, que suspende el servicio tras unos minutos sin uso.

**La primera petición puede tardar hasta un minuto.**

La pantalla de inicio de sesión muestra un aviso mientras espera. Para una demostración conviene abrir https://sistema-solicitudes-universitaria.onrender.com/ un minuto antes.

## 5. Uso del sistema por rol

| Rol | Funcionalidades |
|---|---|
| Estudiante | Registrar solicitudes; consultar únicamente las propias, con estado e historial; editar una solicitud mientras está en estado Registrada. |
| Funcionario | Consultar las solicitudes asignadas; iniciar atención; registrar observaciones; marcar como resuelta (la solución es obligatoria); cerrar. |
| Supervisor | Consultar todas las solicitudes; asignar y reasignar funcionarios; reabrir solicitudes cerradas con observación; ver reportes y estadísticas. |
| Administrador | Todo lo del supervisor, más la gestión de usuarios, roles y categorías. |

Todos los roles disponen de notificaciones internas, con contador de no leídas en la barra superior.

### Ciclo de vida de una solicitud

```text
REGISTRADA → ASIGNADA → EN PROCESO → RESUELTA → CERRADA
```

Una solicitud cerrada puede reabrirse (`REABIERTA`) solo por un administrador o supervisor, indicando el motivo, y vuelve a `EN PROCESO`.

Cada cambio de estado queda registrado en el historial con fecha, usuario y observación.

## 6. Arquitectura del frontend

| Ruta | Contenido |
|---|---|
| `src/lib/http.js` | Cliente HTTP único: agrega el token JWT y normaliza los errores. |
| `src/lib/repositories/` | Patrón **Repository**: un archivo por módulo de la API (auth, usuarios, categorías, solicitudes, notificaciones, reportes). |
| `src/lib/estados.js` | Patrón **State**: cada estado define sus transiciones válidas y los roles que pueden ejecutarlas. |
| `src/lib/config.js` | Roles, identificadores de rol y prioridades. |
| `src/pages/` | Pantallas de la aplicación. |
| `src/components/` | Componentes reutilizables. |

## 7. Ejecución opcional del backend local

Solo si se desea probar sin Render.

Requiere **Python 3.10 o superior** y el archivo `.env` del backend con la conexión a la base de datos PostgreSQL en Neon, que no está incluido en el repositorio.

Ejecutar los siguientes comandos:

```powershell
cd ..\backend\
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Luego, en `frontend\.env`, cambiar la línea a:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Finalmente, reiniciar el frontend con:

```bash
npm run dev
```

## 8. Solución de problemas

| Síntoma | Causa y solución |
|---|---|
| npm no se reconoce como comando | Node.js no está instalado o la terminal no se reinició. Instalar Node.js y abrir una terminal nueva. |
| La ejecución de scripts está deshabilitada | Ejecutar el comando del paso 2. Alternativa: usar `npm.cmd` en lugar de `npm`. |
