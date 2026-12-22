/**
 * Corta `texto` a como máximo `max` unidades UTF-16 sin partir un emoji.
 *
 * `String.slice` corta por unidades UTF-16: si el corte cae en medio de un
 * emoji (par surrogate) deja medio emoji suelto, que no es UTF-8 válido y
 * rompe a quien lo recibe (JARVIS al imprimir, WhatsApp al mostrarlo). Se
 * mantiene el límite en unidades UTF-16 (no en caracteres) porque los límites
 * de Meta y de la DB se miden así.
 */
export function truncarTexto(texto: string, max: number): string {
  if (texto.length <= max) return texto;
  const cortado = texto.slice(0, Math.max(0, max));
  const ultimo = cortado.charCodeAt(cortado.length - 1);
  const esMitadDeEmoji = ultimo >= 0xd800 && ultimo <= 0xdbff;
  return esMitadDeEmoji ? cortado.slice(0, -1) : cortado;
}
