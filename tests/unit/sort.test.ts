// Pruebas de ordenamiento y búsqueda.
import { describe, expect, it } from 'vitest';
import { binarySearch } from '../../src/shared/algorithms/search.ts';
import { bubbleSort, mergeSort, quickSort } from '../../src/shared/algorithms/sort.ts';

const byNumber = (a: number, b: number) => a - b;

interface ItemEtiquetado {
  clave: number;
  etiqueta: string;
}

describe('bubbleSort (ejemplo resuelto)', () => {
  it('ordena números de menor a mayor', () => {
    expect(bubbleSort([5, 3, 8, 1, 9, 2], byNumber)).toEqual([1, 2, 3, 5, 8, 9]);
  });

  it('no modifica el arreglo original', () => {
    const original = [3, 1, 2];
    bubbleSort(original, byNumber);
    expect(original).toEqual([3, 1, 2]);
  });

  it('maneja arreglos vacíos, de un elemento y con repetidos', () => {
    expect(bubbleSort([], byNumber)).toEqual([]);
    expect(bubbleSort([7], byNumber)).toEqual([7]);
    expect(bubbleSort([2, 1, 2, 1], byNumber)).toEqual([1, 1, 2, 2]);
  });
});

describe('mergeSort (H4.1)', () => {
  it('ordena números de menor a mayor sin mutar el original', () => {
    const original = [42, 15, 8, 23, 4, 16];
    const sorted = mergeSort(original, byNumber);
    expect(sorted).toEqual([4, 8, 15, 16, 23, 42]);
    expect(original).toEqual([42, 15, 8, 23, 4, 16]);
  });

  it('conserva el orden relativo de elementos iguales (estable)', () => {
    const entries: ItemEtiquetado[] = [
      { clave: 1, etiqueta: 'primero' },
      { clave: 2, etiqueta: 'a' },
      { clave: 1, etiqueta: 'segundo' },
      { clave: 2, etiqueta: 'b' },
    ];
    const sorted = mergeSort(entries, (a, b) => a.clave - b.clave);
    expect(sorted).toEqual([
      { clave: 1, etiqueta: 'primero' },
      { clave: 1, etiqueta: 'segundo' },
      { clave: 2, etiqueta: 'a' },
      { clave: 2, etiqueta: 'b' },
    ]);
  });

  it('maneja arreglos vacíos, de un elemento y con repetidos', () => {
    expect(mergeSort([], byNumber)).toEqual([]);
    expect(mergeSort([9], byNumber)).toEqual([9]);
    expect(mergeSort([3, 3, 1, 3, 2], byNumber)).toEqual([1, 2, 3, 3, 3]);
  });
});

describe('quickSort (H4.1)', () => {
  it('ordena números de menor a mayor sin mutar el original', () => {
    const original = [50, 12, 99, 3, 27, 12];
    const sorted = quickSort(original, byNumber);
    expect(sorted).toEqual([3, 12, 12, 27, 50, 99]);
    expect(original).toEqual([50, 12, 99, 3, 27, 12]);
  });

  it('maneja arreglos vacíos, de un elemento y con repetidos', () => {
    expect(quickSort([], byNumber)).toEqual([]);
    expect(quickSort([11], byNumber)).toEqual([11]);
    expect(quickSort([5, 5, 5, 5], byNumber)).toEqual([5, 5, 5, 5]);
  });
});

describe('binarySearch (H4.2)', () => {
  it('encuentra el índice de un elemento existente', () => {
    const sorted = [10, 20, 30, 40, 50, 60, 70];
    expect(binarySearch(sorted, 10, byNumber)).toBe(0);
    expect(binarySearch(sorted, 40, byNumber)).toBe(3);
    expect(binarySearch(sorted, 70, byNumber)).toBe(6);
  });

  it('devuelve -1 si el elemento no está', () => {
    expect(binarySearch([], 5, byNumber)).toBe(-1);
    expect(binarySearch([10, 20, 30, 40], 5, byNumber)).toBe(-1);
    expect(binarySearch([10, 20, 30, 40], 25, byNumber)).toBe(-1);
    expect(binarySearch([10, 20, 30, 40], 99, byNumber)).toBe(-1);
  });
});