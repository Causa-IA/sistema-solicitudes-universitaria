# Instalación y configuración del Backend

## 1. Tecnologías utilizadas

El backend del Sistema de Gestión de Solicitudes Universitarias fue desarrollado utilizando:

- **Python 3.11:** lenguaje de programación.
- **FastAPI:** framework para el desarrollo de la API REST.
- **SQLAlchemy:** ORM para la interacción con la base de datos.
- **PostgreSQL:** sistema gestor de base de datos.
- **Neon:** servicio en la nube donde se encuentra alojada la base de datos.
- **Render:** plataforma utilizada para desplegar el backend.

---

## 2. Requisitos previos

Para ejecutar el backend localmente se necesita:

- Python 3.11 o superior.
- Git.
- Acceso a internet.
- Credenciales de conexión a la base de datos de Neon.

## 3. Clonar el repositorio

Clonar el repositorio:

```bash
git clone https://github.com/Causa-IA/sistema-solicitudes-universitaria.git
```

Ingresar a la carpeta del backend:

```bash
cd sistema-solicitudes-universitaria/backend
```

## 4. Crear el entorno virtual

Crear el entorno virtual:

```bash
python -m venv venv
```

Activarlo en Windows:

```bash
venv\Scripts\activate
```

## 5. Instalar las dependencias

Instalar las dependencias del proyecto:

```bash
pip install -r requirements.txt
```

## 6. Configurar las variables de entorno

Crear un archivo `.env` en la carpeta del backend y configurar las variables de entorno necesarias para el funcionamiento de la aplicación.

Se debe incluir la variable `DATABASE_URL` con la cadena de conexión proporcionada por Neon.

**Nota:** No se deben compartir ni subir al repositorio las credenciales de conexión, claves secretas u otros datos sensibles.

## 7. Ejecutar el backend localmente

Para iniciar el servidor de desarrollo, ejecutar:

```bash
uvicorn app.main:app --reload
```

La documentación interactiva de la API estará disponible en:

- **Swagger UI:** http://127.0.0.1:8000/docs

## 8. Despliegue en la nube

El backend se encuentra desplegado en **Render**, plataforma utilizada para alojar y ejecutar la API de FastAPI.

El comando de inicio configurado en Render es:

```bash
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

La base de datos utiliza **PostgreSQL** y se encuentra alojada en la nube mediante **Neon**. La conexión entre Render y Neon se realiza mediante la variable de entorno `DATABASE_URL`, configurada en el servicio de Render.

De esta manera, el backend y la base de datos están disponibles en la nube, sin necesidad de ejecutar estos servicios en el equipo del usuario.

---

# Sistema de Solicitudes Universitaria – Frontend

## 1. Descripción

El frontend es una aplicación web de página única desarrollada con **Svelte 5 y Vite**. Consume la API REST del backend (FastAPI) y ofrece una interfaz distinta para cada uno de los cuatro roles del sistema: Administrador, Estudiante, Funcionario y Supervisor.

La autenticación utiliza tokens JWT y el control de acceso se aplica por rol tanto en el cliente como en el backend.

---

## 2. Requisitos previos

| Herramienta | Versión | Uso |
|---|---|---|
| Git | Cualquiera reciente | Descargar el repositorio |
| Node.js (incluye npm) | 20 o superior (LTS) | Instalar dependencias y ejecutar el frontend |
| Navegador | Chrome, Edge o Firefox actualizado | Abrir la aplicación |

**Sistema operativo de referencia:** Windows con PowerShell.

---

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

---

## 4. Nota sobre el backend en Render

El backend está alojado en el plan gratuito de Render, que suspende el servicio tras unos minutos sin uso.

**La primera petición puede tardar hasta un minuto.**

La pantalla de inicio de sesión muestra un aviso mientras espera. Para una demostración conviene abrir https://sistema-solicitudes-universitaria.onrender.com/ un minuto antes.

---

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

---

## 6. Arquitectura del frontend

| Ruta | Contenido |
|---|---|
| `src/lib/http.js` | Cliente HTTP único: agrega el token JWT y normaliza los errores. |
| `src/lib/repositories/` | Patrón **Repository**: un archivo por módulo de la API (auth, usuarios, categorías, solicitudes, notificaciones, reportes). |
| `src/lib/estados.js` | Patrón **State**: cada estado define sus transiciones válidas y los roles que pueden ejecutarlas. |
| `src/lib/config.js` | Roles, identificadores de rol y prioridades. |
| `src/pages/` | Pantallas de la aplicación. |
| `src/components/` | Componentes reutilizables. |

---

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

---


## 8. Solución de problemas

| Síntoma | Causa y solución |
|---|---|
| npm no se reconoce como comando | Node.js no está instalado o la terminal no se reinició. Instalar Node.js y abrir una terminal nueva. |
| La ejecución de scripts está deshabilitada | Ejecutar el comando del paso 2. Alternativa: usar `npm.cmd` en lugar de `npm`. |
