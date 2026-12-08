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
import TareasIndex from './pages/Solicitudes/Tareas/Index';
import TareasCreate from './pages/Solicitudes/Tareas/Create';
import TareasEdit from './pages/Solicitudes/Tareas/Edit';
import ReporteTareasUsuarioIndex from './pages/Reportes/Tareas/Index';
import ReporteMontosMensualesIndex from './pages/Reportes/Solicitudes/Index';
import SolicitudesIndex from './pages/Solicitudes/Index';
import SolicitudesCreate from './pages/Solicitudes/Create';
import SolicitudesEdit from './pages/Solicitudes/Edit';
import DesglosesIndex from './pages/Solicitudes/Desgloses/Index';
import DesglosesCreate from './pages/Solicitudes/Desgloses/Create';
import DesglosesEdit from './pages/Solicitudes/Desgloses/Edit';
import ReporteTareasSolicitudIndex from './pages/Reportes/Tareas/ByRequest';
import RepresentantesIndex from './pages/Representantes/Index';
import RepresentantesCreate from './pages/Representantes/Create';
import RepresentantesEdit from './pages/Representantes/Edit';
import EstadosIndex from './pages/Estados/Index';
import EstadosCreate from './pages/Estados/Create';
import EstadosEdit from './pages/Estados/Edit';

export default function App() {
  return (
    <NotificationProvider>
      <AuthProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <Routes>
            {/* Ruta pública */}
            <Route path="/login" element={<LoginIndex />} />

            {/* Rutas que requieren iniciar sesión */}
            <Route element={<ProtectedRoute />}>
              <Route element={<MainLayout />}>
                <Route path="/" element={<BienvenidaIndex />} />

                {/* Reportes */}
                <Route path="/reportes/solicitudes" element={<ReporteMontosMensualesIndex />} />
                <Route path="/reportes/tareas" element={<ReporteTareasUsuarioIndex />} />
                <Route path="/reportes/tareas/por-solicitud" element={<ReporteTareasSolicitudIndex />} />

                {/* Solicitudes */}
                <Route path="/solicitudes" element={<SolicitudesIndex />} />
                <Route path="/solicitudes/crear" element={<SolicitudesCreate />} />
                <Route path="/solicitudes/editar/:id" element={<SolicitudesEdit />} />
                <Route path="/solicitudes/:idSolicitud/desgloses" element={<DesglosesIndex />} />
                <Route
                  path="/solicitudes/:idSolicitud/desgloses/crear"
                  element={<DesglosesCreate />}
                />
                <Route
                  path="/solicitudes/:idSolicitud/desgloses/editar/:idDesglose"
                  element={<DesglosesEdit />}
                />
                <Route path="/solicitudes/:idSolicitud/participaciones" element={null} />
                <Route path="/solicitudes/:idSolicitud/participaciones/:idPropuesta" element={null} />

                {/* Tareas de una solicitud */}
                <Route path="/solicitudes/:idSolicitud/tareas" element={<TareasIndex />} />
                <Route path="/solicitudes/:idSolicitud/tareas/crear" element={<TareasCreate />} />
                <Route
                  path="/solicitudes/:idSolicitud/tareas/editar/:idTarea"
                  element={<TareasEdit />}
                />

                {/* Representantes */}
                <Route path="/representantes" element={<RepresentantesIndex />} />
                <Route path="/representantes/crear" element={<RepresentantesCreate />} />
                <Route path="/representantes/editar/:id" element={<RepresentantesEdit />} />

                {/* Estados */}
                <Route path="/estados" element={<EstadosIndex />} />
                <Route path="/estados/crear" element={<EstadosCreate />} />
                <Route path="/estados/editar/:id" element={<EstadosEdit />} />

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