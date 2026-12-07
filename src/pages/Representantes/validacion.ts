import type { RepresentantePayload } from '../../services/representantesService';

const FORMATO_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validarRepresentante(formData: RepresentantePayload): string | null {
  if (!formData.nombre.trim() || !formData.email.trim()) {
    return 'Complete todos los campos obligatorios marcados con *.';
  }

  if (!FORMATO_CORREO.test(formData.email.trim())) {
    return 'Ingrese un correo electrónico válido.';
  }

  return null;
}
