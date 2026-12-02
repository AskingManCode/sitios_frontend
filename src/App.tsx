import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { MainLayout } from './layouts/MainLayout';
import BienvenidaIndex from './pages/Bienvenida/Index';
import LoginIndex from './pages/Login/Index';
import UsuariosIndex from './pages/Usuarios/Index';
import UsuariosCreate from './pages/Usuarios/Create';
import UsuariosEdit from './pages/Usuarios/Edit';

export default function App() {
  return (
    <NotificationProvider>
      <AuthProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <Routes>
            {/* Pública */}
            <Route path="/login" element={<LoginIndex />} />

            {/* Privadas */}
            <Route element={<ProtectedRoute />}>
              <Route element={<MainLayout />}>
                <Route path="/" element={<BienvenidaIndex />} />

                {/* Reportes */}
                <Route path="/reportes/solicitudes" element={null} />
                <Route path="/reportes/tareas" element={null} />
                <Route path="/reportes/tareas/por-solicitud" element={null} />

                {/* Solicitudes */}
                <Route path="/solicitudes" element={null} />
                <Route path="/solicitudes/crear" element={null} />
                <Route path="/solicitudes/editar/:id" element={null} />
                <Route path="/solicitudes/:idSolicitud/desgloses" element={null} />
                <Route path="/solicitudes/:idSolicitud/desgloses/crear" element={null} />
                <Route path="/solicitudes/:idSolicitud/desgloses/editar/:idDesglose" element={null} />
                <Route path="/solicitudes/:idSolicitud/participaciones" element={null} />
                <Route path="/solicitudes/:idSolicitud/participaciones/:idPropuesta" element={null} />
                <Route path="/solicitudes/:idSolicitud/tareas" element={null} />
                <Route path="/solicitudes/:idSolicitud/tareas/crear" element={null} />
                <Route path="/solicitudes/:idSolicitud/tareas/editar/:idTarea" element={null} />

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
            </Route>

            <Route path="*" element={<Navigate to="/" replace state={{ fromNotFound: true }} />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </NotificationProvider>
  );
}
