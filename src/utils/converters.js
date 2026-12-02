/**
 * Convertidores entre tipos de la API y tipos de almacenamiento de la BD.
 * Compartidos entre los distintos módulos.
 */

/** SET -> array (mysql2 devuelve "Inventario,Frescura" como string). */
export function toArray(value) {
  if (!value) return [];
  return typeof value === 'string' ? value.split(',') : value;
}

/** array -> string para el SET; [] se guarda como NULL. */
export function toSetString(value) {
  if (Array.isArray(value)) return value.length > 0 ? value.join(',') : null;
  return value ?? null;
}

/** boolean -> 0/1 (o null si no se envió). */
export function toCondicion(value) {
  if (value === undefined || value === null) return null;
  return value ? 1 : 0;
}
