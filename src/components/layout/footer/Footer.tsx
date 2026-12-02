import { BRAND_NAME } from '../config/navigationConfig';

interface FooterProps {
  brandName?: string;
}

export function Footer({ brandName = BRAND_NAME }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="app-footer bg-white border-top py-3 px-4 mt-auto">
      <div className="container-fluid text-center text-muted small">
        © {currentYear} {brandName}
      </div>
    </footer>
  );
}
