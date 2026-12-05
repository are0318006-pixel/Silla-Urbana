// Pruebas unitarias de estructuras de datos (Épica E3).
import { describe, expect, it } from 'vitest';
import { HashTable } from '../../src/shared/structures/hash-table.ts';
import { DoublyLinkedList } from '../../src/shared/structures/linked-list.ts';
import { Queue } from '../../src/shared/structures/queue.ts';

describe('DoublyLinkedList (H3.1)', () => {
  it('append y prepend agregan al final y al inicio', () => {
    const list = new DoublyLinkedList<string>();
    list.append('B');
    list.append('C');
    list.prepend('A');
    expect(list.size).toBe(3);
    expect(list.toArray()).toEqual(['A', 'B', 'C']);
  });

  it('removeAt elimina por posición y reconecta los vecinos', () => {
    const list = new DoublyLinkedList<number>();
    list.append(10);
    list.append(20);
    list.append(30);
    list.append(40);

    expect(list.removeAt(1)).toBe(20);
    expect(list.toArray()).toEqual([10, 30, 40]);
    expect(list.removeAt(0)).toBe(10);
    expect(list.toArray()).toEqual([30, 40]);
    expect(list.removeAt(1)).toBe(40);
    expect(list.toArray()).toEqual([30]);
    expect(list.size).toBe(1);
    expect(list.removeAt(5)).toBeUndefined();
  });

  it('toArray recorre de inicio a fin', () => {
    const list = new DoublyLinkedList<string>();
    expect(list.toArray()).toEqual([]);
    list.prepend('primero');
    list.append('segundo');
    expect(list.toArray()).toEqual(['primero', 'segundo']);
  });
});

describe('Queue (H3.3)', () => {
  it('dequeue devuelve en el mismo orden en que entraron (FIFO)', () => {
    const queue = new Queue<string>();
    expect(queue.size).toBe(0);
    expect(queue.peek()).toBeUndefined();
    expect(queue.dequeue()).toBeUndefined();

    queue.enqueue('Turno #1');
    queue.enqueue('Turno #2');
    queue.enqueue('Turno #3');

    expect(queue.size).toBe(3);
    expect(queue.peek()).toBe('Turno #1');
    expect(queue.dequeue()).toBe('Turno #1');
    expect(queue.dequeue()).toBe('Turno #2');
    expect(queue.size).toBe(1);
    expect(queue.dequeue()).toBe('Turno #3');
    expect(queue.size).toBe(0);
    expect(queue.dequeue()).toBeUndefined();
  });

  it('dequeue es O(1) con 100.000 elementos', () => {
    const queue = new Queue<number>();
    const total = 100_000;

    for (let i = 0; i < total; i++) {
      queue.enqueue(i);
    }
    expect(queue.size).toBe(total);

    const start = performance.now();
    for (let i = 0; i < total; i++) {
      queue.dequeue();
    }
    const elapsedMs = performance.now() - start;

    expect(queue.size).toBe(0);
    expect(queue.dequeue()).toBeUndefined();
    expect(elapsedMs).toBeLessThan(2_000);
  });
});

describe('HashTable (H3.4)', () => {
  it('set y get guardan y recuperan por clave', () => {
    const table = new HashTable<string>();
    table.set('cli-01', 'Carlos Pérez');
    table.set('cli-01', 'Carlos Pérez actualizado');
    table.set('cli-02', 'Ana Gómez');

    expect(table.size).toBe(2);
    expect(table.get('cli-01')).toBe('Carlos Pérez actualizado');
    expect(table.get('cli-02')).toBe('Ana Gómez');
    expect(table.has('cli-02')).toBe(true);
    expect(table.has('no-existe')).toBe(false);
    expect(table.delete('cli-01')).toBe(true);
    expect(table.size).toBe(1);
    expect(table.get('cli-01')).toBeUndefined();
  });

  it('resuelve colisiones sin perder datos', () => {
    const table = new HashTable<number>(2);
    for (let i = 0; i < 20; i++) {
      table.set(`turno-${i}`, i * 10);
    }
    expect(table.size).toBe(20);
    for (let i = 0; i < 20; i++) {
      expect(table.get(`turno-${i}`)).toBe(i * 10);
    }
  });

  it('crece (rehash) al superar el factor de carga', () => {
    const table = new HashTable<number>(8);
    for (let i = 0; i < 100; i++) {
      table.set(`k-${i}`, i);
    }
    expect(table.size).toBe(100);
    expect(table.get('k-0')).toBe(0);
    expect(table.get('k-99')).toBe(99);
  });

  it('busca en tiempo constante promedio con 10.000 claves', () => {
    const table = new HashTable<number>();
    const total = 10_000;
    for (let i = 0; i < total; i++) {
      table.set(`reserva-${i}`, i);
    }

    const start = performance.now();
    for (let i = 0; i < total; i++) {
      expect(table.get(`reserva-${i}`)).toBe(i);
    }
    const elapsedMs = performance.now() - start;

    expect(table.size).toBe(total);
    expect(elapsedMs).toBeLessThan(1_000);
  });
});