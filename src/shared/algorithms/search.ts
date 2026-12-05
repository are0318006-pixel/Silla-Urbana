// Historia H4.2 · Búsqueda binaria. Escríbela a mano.
// Requisito: el arreglo debe estar ORDENADO con la misma función de comparación.
// Devuelve el índice del elemento o -1 si no está. Debe ser O(log n).
import type { Compare } from './sort.ts';

export function binarySearch<T>(sorted: readonly T[], target: T, compare: Compare<T>): number {
  let low = 0;
  let high = sorted.length - 1;

  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    const cmp = compare(sorted[mid] as T, target);

    if (cmp === 0) {
      return mid;
    }
    if (cmp < 0) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return -1;
}