# Gestor de Solicitudes — Frontend (`sitios_frontend`)

Aplicación web SPA del sistema **Gestor de Solicitudes** para **Pública S.A.**, desarrollada con **React 19**, **Vite 8**, **TypeScript estricto** y **Bootstrap 5**.

---

## 🛠️ Stack Tecnológico

- **Librería UI:** [React 19](https://react.dev/) (`react`, `react-dom`)
- **Empaquetador y Dev Server:** [Vite 8](https://vite.dev/) (`vite`, `@vitejs/plugin-react`)
- **Lenguaje:** [TypeScript](https://www.typescriptlang.org/) en modo estricto (`100% .ts` / `.tsx`)
- **Enrutamiento:** [React Router DOM 7](https://reactrouter.dev/) (`react-router-dom`)
- **Estilos e Iconografía:** [Bootstrap 5](https://getbootstrap.com/), [React-Bootstrap](https://react-bootstrap.netlify.app/) y [Bootstrap Icons](https://icons.getbootstrap.com/)
- **Cliente HTTP:** [Axios](https://axios-http.com/)
- **Linter:** [Oxlint](https://oxc.rs/docs/guide/usage/linter) (`oxlint`)

---

## 📋 Requisitos Previos y Variables de Entorno

- **Node.js** v20+ o v24+ (incluye `npm`)
- **Git**
- **Backend (`sitios_backend`)** disponible para pruebas de integración (Swagger en `/api/docs`)

### Variables de entorno

Copia `.env.example` a `.env` (o `.env.local`, ambos ignorados por Git) si deseas sobreescribir la URL del API:

```env
VITE_API_URL=http://localhost:3000/api/v1
```

Si `VITE_API_URL` no está definida, `src/services/apiClient.ts` aplica un fallback automático según el entorno:
- **Desarrollo (`import.meta.env.DEV`):** `http://localhost:3000/api/v1`
- **Producción:** `https://sitios.pymes-cr.com/api/v1`

---

## 🚀 Instalación y Scripts Disponibles

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/AskingManCode/sitios_frontend.git
   cd sitios_frontend
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```
   *(En Windows PowerShell, si la política de ejecución bloquea `npm.ps1`, utiliza `npm.cmd` en lugar de `npm`.)*

3. **Scripts principales (`package.json`):**
   - `npm run dev` — Inicia el servidor de desarrollo de Vite.
   - `npm run typecheck` — Verifica tipos de TypeScript (`tsc -b`).
   - `npm run lint` — Ejecuta el análisis estático con Oxlint (`oxlint src`).
   - `npm run build` — Verifica tipos y genera el bundle de producción (`tsc -b && vite build`).
   - `npm run preview` — Previsualiza localmente el build de producción.

---

## 📁 Estructura del Proyecto

```text
sitios_frontend/
├── .env.example                    # Plantilla de variables de entorno (VITE_API_URL)
├── .gitignore
├── .oxlintrc.json                  # Configuración de Oxlint
├── README.md
├── index.html                      # Script anti-parpadeo para estado del Sidebar
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsconfig.app.json               # Configuración TypeScript estricta (include: ["src"])
├── tsconfig.node.json
├── vite.config.ts
└── src/
    ├── App.tsx                     # Enrutamiento público (/login) y protegido (ProtectedRoute + MainLayout)
    ├── main.tsx                    # Punto de entrada (Bootstrap 5, Bootstrap Icons, layout.css y crud.css)
    ├── vite-env.d.ts               # Definiciones de tipos de Vite
    ├── assets/                     # Recursos estáticos (avatar-default.png, logo.png)
    ├── components/
    │   ├── auth/
    │   │   └── ProtectedRoute.tsx  # Guardia de rutas autenticadas con redirección a /login
    │   ├── common/
    │   │   ├── index.ts            # Barrel de componentes comunes
    │   │   ├── forms/              # FormActionBar, FormField, FormSelectField, PasswordField, PasswordInput
    │   │   ├── modals/             # ConfirmDeleteModal, MessageModal
    │   │   ├── table/              # ActionIconButton, DataTable, PaginationBar, StatusDropdown
    │   │   └── ui/                 # PageHeaderCard, SectionCard, StatusBadge, WelcomeView
    │   └── layout/
    │       ├── index.ts            # Barrel de layout y navegación
    │       ├── config/             # navigationConfig.ts (títulos de página y menú lateral)
    │       ├── footer/             # Footer.tsx
    │       ├── sidebar/            # Sidebar, SidebarBrand, SidebarNavGroup, SidebarNavItem, SidebarToggleButton
    │       └── topbar/             # Topbar, TopbarUserMenu
    ├── context/
    │   ├── AuthContext.tsx         # Estado global de sesión JWT, login, logout y refrescarPerfil
    │   └── NotificationContext.tsx # Proveedor global de MessageModal (showMessage, notifyApiError)
    ├── hooks/
    │   ├── useEstadosUsuario.ts    # Carga y mapas/opciones memoizados del catálogo de estados de usuario
    │   ├── usePaginatedList.ts     # Estado reutilizable para listados paginados con filtros y AbortSignal
    │   ├── useRouteNotification.ts # Consumo de notificaciones pasadas por location.state
    │   └── useSidebar.ts           # Estado colapsado en escritorio y drawer en móvil
    ├── layouts/
    │   └── MainLayout.tsx          # Plantilla global USR3 (Sidebar + Topbar + Outlet + Footer)
    ├── pages/
    │   ├── Bienvenida/
    │   │   └── Index.tsx           # Pantalla de bienvenida (USR2)
    │   ├── Estados/
    │   │   ├── Create.tsx
    │   │   ├── Edit.tsx
    │   │   └── Index.tsx
    │   ├── Login/
    │   │   └── Index.tsx           # Inicio de sesión (USR1)
    │   ├── Reportes/
    │   │   ├── Solicitudes/
    │   │   │   └── Index.tsx
    │   │   └── Tareas/
    │   │       ├── ByRequest.tsx
    │   │       └── Index.tsx
    │   ├── Representantes/
    │   │   ├── Create.tsx
    │   │   ├── Edit.tsx
    │   │   └── Index.tsx
    │   ├── Solicitudes/
    │   │   ├── Desgloses/
    │   │   │   ├── Create.tsx
    │   │   │   ├── Edit.tsx
    │   │   │   └── Index.tsx
    │   │   ├── Participaciones/
    │   │   │   ├── Detail.tsx
    │   │   │   └── Index.tsx
    │   │   ├── Tareas/
    │   │   │   ├── Create.tsx
    │   │   │   ├── Edit.tsx
    │   │   │   └── Index.tsx
    │   │   ├── Create.tsx
    │   │   ├── Edit.tsx
    │   │   └── Index.tsx
    │   └── Usuarios/
    │       ├── Create.tsx          # Crear usuario (USR4)
    │       ├── Edit.tsx            # Editar usuario y contraseña (USR4)
    │       └── Index.tsx           # Listado paginado, cambio de estado y eliminación (USR4)
    ├── services/
    │   ├── apiClient.ts            # Instancia Axios con Bearer token e interceptor 401
    │   ├── authService.ts          # Endpoints de autenticación y perfil
    │   ├── estadosUsuarioService.ts# Catálogo de estados de usuario con caché en memoria
    │   ├── pagination.ts           # Tipos compartidos PaginatedResponse<T> y PaginationParams
    │   └── usuariosService.ts      # CRUD y cambio de estado de usuarios
    ├── styles/
    │   ├── bienvenida.css
    │   ├── crud.css
    │   ├── layout.css
    │   ├── login.css
    │   └── usuarios.css
    └── utils/
        ├── apiError.ts             # Extracción de mensajes, título por status HTTP y detección de cancelación
        └── authStorage.ts          # Persistencia de sesión en sessionStorage y verificación de expiración JWT
```

---

## 🧩 Arquitectura y Convenciones

- **Autenticación y Sesión:**
  - `AuthContext.tsx` (`useAuth()`) gestiona `usuario`, `nombreVisible`, `estaAutenticado`, `login`, `logout` y `refrescarPerfil`.
  - La sesión JWT se persiste en `sessionStorage` (`authStorage.ts`, clave `publicasa.session`) con verificación de expiración (`exp`).
  - `apiClient.ts` adjunta `Authorization: Bearer <token>` automáticamente y emite `SESSION_EXPIRED_EVENT` ante respuestas `401` (excepto `/auth/login`).
  - `ProtectedRoute.tsx` protege las rutas privadas y redirige a `/login` con aviso cuando corresponde.

- **Notificaciones y Diseño Estandarizado de Modales:**
  - `NotificationContext.tsx` expone `useNotification()` (`showMessage`, `notifyApiError`, `closeMessage`) respaldado por `MessageModal`.
  - `useRouteNotification` y `createRouteNotificationState` permiten mostrar avisos tras navegar (por ejemplo al crear o editar un registro).
  - Ambos modales comunes (`MessageModal.tsx` y `ConfirmDeleteModal.tsx`) mantienen una **estética neutra, limpia y sin iconos/figuras** en encabezados y botones (`Modal` centrado, `Modal.Title as="h5"` con `text-dark fw-semibold`, `Modal.Body` con `text-body` y botones de acción sin iconos decorativos; `ConfirmDeleteModal` conserva únicamente el spinner mientras `loading` está activo).

- **Servicios, Paginación y Hooks Reutilizables:**
  - Las respuestas paginadas siguen la interfaz `PaginatedResponse<T>` (`items`, `total`, `pagina`, `totalPaginas`) definida en `services/pagination.ts`.
  - `usePaginatedList` encapsula carga con `AbortSignal`, filtros, paginación y recarga segura tras eliminar el último elemento de una página.
  - `useEstadosUsuario` consume `estadosUsuarioService.ts` (con caché en memoria que se limpia al cerrar sesión).
  - Los errores de Axios se normalizan con `utils/apiError.ts` (`getApiErrorMessage`, `getApiErrorTitle`, `isApiRequestCanceled`).

- **Estilos:**
  - Las variables globales de color corporativo (`--publica-primary`, `--publica-primary-hover`) viven en `src/styles/layout.css` y son reutilizadas en `src/styles/crud.css`.

---

## 👥 Flujo de Trabajo Recomendado (Git)

1. Crear una rama desde `develop` para cada módulo, fix o tarea:
   ```bash
   git checkout develop
   git pull origin develop
   git checkout -b feature/nombre-de-la-tarea
   ```
2. Verificar antes de hacer commit que tipos, linter y compilación pasen sin errores:
   ```bash
   npm run typecheck
   npm run lint
   npm run build
   ```
3. Subir cambios y abrir un **Pull Request** hacia `develop` para revisión.
