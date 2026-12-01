import logoImg from '../../assets/logo.png';
import { WelcomeView } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import '../../styles/bienvenida.css';

/**
 * HU USR2 — Página de bienvenida dentro de la plantilla USR3.
 */
export default function BienvenidaIndex() {
  const { usuario } = useAuth();
  const nombreCompleto = usuario?.nombreCompleto || usuario?.nombreUsuario || 'Usuario';

  return (
    <WelcomeView
      logoSrc={logoImg}
      logoAlt="Logo de Pública S.A."
      userName={nombreCompleto}
    />
  );
}
