import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { NotificationProvider } from './context/NotificationContext';
import { MainLayout } from './layouts/MainLayout';
import UsuariosIndex from './pages/Usuarios/Index';
import UsuariosCreate from './pages/Usuarios/Create';
import UsuariosEdit from './pages/Usuarios/Edit';

export default function App() {
  return (
    <NotificationProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={null} />

            {/* Reportes */}
            <Route path="/reportes/solicitudes" element={null} />
            <Route path="/reportes/tareas" element={null} />
            <Route path="/reportes/tareas/por-solicitud" element={null} />

            {/* Solicitudes */}
            <Route path="/solicitudes" element={null} />
            <Route path="/solicitudes/crear" element={null} />
            <Route path="/solicitudes/editar/:id" element={null} />
            <Route path="/solicitudes/desgloses" element={null} />
            <Route path="/solicitudes/participaciones" element={null} />
            <Route path="/solicitudes/tareas" element={null} />

            {/* Representantes */}
            <Route path="/representantes" element={null} />
            <Route path="/representantes/crear" element={null} />
            <Route path="/representantes/editar/:id" element={null} />

            {/* Estados */}
            <Route path="/estados" element={null} />
            <Route path="/estados/crear" element={null} />
            <Route path="/estados/editar/:id" element={null} />

            {/* Usuarios */}
            <Route path="/usuarios" element={<UsuariosIndex />} />
            <Route path="/usuarios/crear" element={<UsuariosCreate />} />
            <Route path="/usuarios/editar/:id" element={<UsuariosEdit />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </NotificationProvider>
  );
}
