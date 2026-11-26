# Gestor de Solicitudes — Frontend (`sitios_frontend`)

Aplicación web SPA del sistema **Gestor de Solicitudes** para **Pública S.A.**, desarrollada con **React 19**, **Vite 8**, **TypeScript** y **Bootstrap 5**.

> **Estado actual:** Plantilla global del sitio (**USR3**) implementada (Sidebar colapsable, Topbar, navegación base y modal de mensajes reutilizable), con los módulos de negocio vacíos listos para desarrollar las siguientes Historias de Usuario.

---

## 🛠️ Stack Tecnológico

- **Librería UI:** [React 19](https://react.dev/) (`react`, `react-dom`)
- **Empaquetador y Dev Server:** [Vite 8](https://vite.dev/) (`vite`, `@vitejs/plugin-react`)
- **Lenguaje:** [TypeScript](https://www.typescriptlang.org/) (con soporte `allowJs` para convivencia con archivos `.jsx`)
- **Enrutamiento:** [React Router DOM 7](https://reactrouter.dev/) (`react-router-dom`)
- **Estilos e Iconografía:** [Bootstrap 5](https://getbootstrap.com/), [React-Bootstrap](https://react-bootstrap.netlify.app/) y [Bootstrap Icons](https://icons.getbootstrap.com/)
- **Cliente HTTP:** [Axios](https://axios-http.com/)

---

## 📋 Requisitos Previos

- **Node.js** v20+ o v24+ (incluye `npm`)
- **Git**
- **Backend (`sitios_backend`)** ejecutándose localmente para pruebas de integración (API por defecto en `http://localhost:3000/api/v1`, Swagger en `http://localhost:3000/api/docs`)

---

## 🚀 Instalación y Ejecución Local

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/AskingManCode/sitios_frontend.git
   cd sitios_frontend
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```
   *(En Windows PowerShell, si la política de ejecución bloquea `npm.ps1`, utiliza `npm.cmd install`.)*

3. **Ejecutar en modo desarrollo:**
   ```bash
   npm run dev
   ```

4. **Compilar para producción (verificación TypeScript + Vite):**
   ```bash
   npm run build
   ```

5. **Previsualizar build de producción:**
   ```bash
   npm run preview
   ```

---

## 📁 Estructura del Proyecto

```text
sitios_frontend/
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
└── src/
    ├── assets/                     # Recursos estáticos (logo.png, avatar-default.png)
    ├── components/                 # Componentes UI reutilizables
    │   ├── common/                 # Modal global de mensajes (MessageModal.tsx)
    │   └── layout/                 # Componentes granulares de Sidebar, Topbar y navegación
    ├── context/                    # Contextos de React (ej. autenticación)
    ├── hooks/                      # Custom hooks (useSidebar.ts)
    ├── layouts/                    # Plantillas de diseño (MainLayout.tsx)
    ├── pages/                      # Vistas organizadas por módulo
    │   ├── Estados/
    │   │   ├── Create.jsx
    │   │   ├── Edit.jsx
    │   │   └── Index.jsx
    │   ├── Login/
    │   │   └── Index.jsx
    │   ├── Reportes/
    │   │   ├── Solicitudes/
    │   │   │   └── Index.jsx
    │   │   └── Tareas/
    │   │       ├── ByRequest.jsx
    │   │       └── Index.jsx
    │   ├── Representantes/
    │   │   ├── Create.jsx
    │   │   ├── Edit.jsx
    │   │   └── Index.jsx
    │   ├── Solicitudes/
    │   │   ├── Desgloses/
    │   │   │   ├── Create.jsx
    │   │   │   ├── Edit.jsx
    │   │   │   └── Index.jsx
    │   │   ├── Participaciones/
    │   │   │   ├── Detail.jsx
    │   │   │   └── Index.jsx
    │   │   ├── Tareas/
    │   │   │   ├── Edit.jsx
    │   │   │   ├── Index.jsx
    │   │   │   └── New.jsx
    │   │   ├── Create.jsx
    │   │   ├── Edit.jsx
    │   │   └── Index.jsx
    │   └── Usuarios/
    │       ├── Create.jsx
    │       ├── Edit.jsx
    │       └── Index.jsx
    ├── services/                   # Cliente Axios y servicios de consumo API
    ├── styles/                     # Hojas de estilo globales (layout.css)
    ├── utils/                      # Utilidades, formateadores y helpers
    ├── App.tsx                     # Enrutamiento base con MainLayout y rutas vacías de módulos
    ├── main.tsx                    # Punto de entrada (Bootstrap 5, Bootstrap Icons y layout.css)
    └── vite-env.d.ts               # Definiciones de tipos de Vite
```

> [!NOTE]
> - Las carpetas que aún no tienen código contienen un archivo temporal `BORRAR_PLACEHOLDER.gitkeep` para que Git mantenga la estructura en el repositorio. **Elimínalo** cuando agregues el primer archivo real en esa carpeta.
> - Los archivos dentro de `src/pages/` se crearon vacíos de forma intencional como plantilla inicial de los módulos.

---

## 👥 Flujo de Trabajo Recomendado (Git)

1. Crear una rama desde `main` para tu tarea o módulo:
   ```bash
   git checkout -b feature/nombre-de-la-tarea
   ```
2. Verificar antes de hacer commit que el proyecto compile sin errores:
   ```bash
   npm run build
   ```
3. Subir cambios y abrir un **Pull Request** hacia `main` para revisión del equipo.
