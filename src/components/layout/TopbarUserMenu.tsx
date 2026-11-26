interface TopbarUserMenuProps {
  userName?: string;
  avatarSrc: string;
  onLogout?: () => void;
}

export function TopbarUserMenu({
  userName = 'Usuario',
  avatarSrc,
  onLogout,
}: TopbarUserMenuProps) {
  return (
    <div className="d-flex align-items-center ms-auto topbar-user">
      <span className="fw-semibold text-secondary me-2 text-truncate d-none d-sm-inline">
        {userName}
      </span>

      <button
        type="button"
        className="btn p-0 border-0 bg-transparent"
        title="Cerrar sesión"
        aria-label="Cerrar sesión"
        onClick={onLogout}
      >
        <img src={avatarSrc} alt="Avatar del usuario" className="topbar-avatar" />
      </button>
    </div>
  );
}
