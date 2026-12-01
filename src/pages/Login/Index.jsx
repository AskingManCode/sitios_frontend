import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import logoImg from '../../assets/logo.png';
import { PasswordInput } from '../../components/common/PasswordInput';
import { useAuth } from '../../context/AuthContext';
import { getApiErrorMessage } from '../../utils/apiError';
import '../../styles/login.css';

const MENSAJE_CREDENCIALES = 'Usuario y/o contraseña incorrectos.';

/**
 * HU USR1 — Inicio de sesión (diseño 1:1 con Pages/Login/Index.cshtml del legado C#).
 */
export default function LoginIndex() {
  const { login, logout, motivoCierre } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const destino = location.state?.from && location.state.from !== '/login' ? location.state.from : '/';

  const [usuario, setUsuario] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [mensajeError, setMensajeError] = useState(
    () => motivoCierre || location.state?.mensaje || null,
  );
  const [enviando, setEnviando] = useState(false);
  const montado = useRef(false);

  // Igual que el legado: entrar a la página de login cierra la sesión actual.
  useEffect(() => {
    if (montado.current) return;
    montado.current = true;
    logout();
    document.title = 'Iniciar sesión - Pública S.A.';
  }, [logout]);

  // Mostrar aviso por redirección sin sesión o expiración (y consumir state.mensaje como TempData).
  useEffect(() => {
    if (motivoCierre) {
      setMensajeError(motivoCierre);
      return;
    }
    if (location.state?.mensaje) {
      setMensajeError(location.state.mensaje);
      navigate('/login', {
        replace: true,
        state: destino !== '/' ? { from: destino } : null,
      });
    }
  }, [destino, location.state, motivoCierre, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (enviando) return;

    const nombreUsuario = usuario.trim();
    if (!nombreUsuario || !contrasena.trim()) {
      setMensajeError(MENSAJE_CREDENCIALES);
      return;
    }

    setEnviando(true);
    setMensajeError(null);
    try {
      await login(nombreUsuario, contrasena);
      setContrasena('');
      navigate(destino, { replace: true });
    } catch (error) {
      setContrasena('');
      setMensajeError(getApiErrorMessage(error, MENSAJE_CREDENCIALES));
      setEnviando(false);
    }
  };

  return (
    <div className="login-body">
      <div className="login-box">
        <div className="text-center mb-4">
          <img src={logoImg} alt="Logo Pública S.A." className="login-logo" />
          <h1 className="login-brand">Pública S.A.</h1>
          <p className="text-muted mb-0">Iniciar sesión</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label htmlFor="Usuario" className="form-label">
              Usuario
            </label>
            <input
              type="text"
              className="form-control"
              id="Usuario"
              name="Usuario"
              maxLength={50}
              autoComplete="username"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              disabled={enviando}
            />
          </div>

          <div className="mb-4">
            <label htmlFor="Contrasena" className="form-label">
              Contraseña
            </label>
            <PasswordInput
              id="Contrasena"
              name="Contrasena"
              autoComplete="current-password"
              maxLength={100}
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              disabled={enviando}
            />
          </div>

          <button type="submit" className="btn btn-primary w-100 btn-aceptar" disabled={enviando}>
            {enviando ? (
              <span className="spinner-border spinner-border-sm" role="status" aria-label="Validando" />
            ) : (
              'Aceptar'
            )}
          </button>
        </form>

        <div
          className={`alert alert-danger mt-3 mb-0 login-error ${mensajeError ? '' : 'd-none'}`}
          role="alert"
          id="mensajeError"
        >
          {mensajeError}
        </div>
      </div>
    </div>
  );
}
