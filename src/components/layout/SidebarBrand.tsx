interface SidebarBrandProps {
  logoSrc: string;
  logoAlt: string;
  brandName: string;
}

export function SidebarBrand({ logoSrc, logoAlt, brandName }: SidebarBrandProps) {
  return (
    <div className="sidebar-heading text-white d-flex align-items-center px-3 py-3">
      <div className="sidebar-brand-icon me-3">
        <img src={logoSrc} alt={logoAlt} className="logo-img" />
      </div>
      <div className="sidebar-brand-text fw-bold">{brandName}</div>
    </div>
  );
}
