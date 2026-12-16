export const CELULAR_MENSAJE =
  'Ingrese un número de celular peruano válido (no se permiten números repetitivos o de prueba)';

const REPETIDOS = /^(?!9(\d)\1{7}$)9\d{8}$/;
const SECUENCIAS = new Set(['987654321', '912345678']);

export function mensajeCelular(valor) {
  if (REPETIDOS.test(valor) && !SECUENCIAS.has(valor)) return '';
  return CELULAR_MENSAJE;
}
