interface WelcomeViewProps {
  logoSrc: string;
  logoAlt?: string;
  userName: string;
}

/**
 * Vista de bienvenida reutilizable con el logo institucional y el saludo al usuario.
 */
export function WelcomeView({
  logoSrc,
  logoAlt = 'Logo de Pública S.A.',
  userName,
}: WelcomeViewProps) {
  return (
    <section className="welcome-view">
      <div className="welcome-backdrop" aria-hidden="true" />

      <div className="welcome-content">
        <div className="welcome-logo-halo">
          <img src={logoSrc} alt={logoAlt} className="welcome-logo" />
        </div>

        <h1 className="welcome-heading">
          <span className="welcome-greeting">Bienvenido(a),</span>
          <span className="welcome-user-name">{userName}</span>
        </h1>

        <div className="welcome-divider" aria-hidden="true">
          <span className="welcome-divider-line" />
          <span className="welcome-divider-dot" />
          <span className="welcome-divider-line" />
        </div>
      </div>
    </section>
  );
}
