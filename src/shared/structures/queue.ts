// Historia H3.3 · Cola (FIFO) escrita a mano con buffer circular.
// Úsala para procesar trabajo en orden: turnos de barbería, pedidos, notificaciones.
//
// `enqueue`, `dequeue`, `peek` y `size` operan en O(1) sin usar `shift()`.

export class Queue<T> {
  private buffer: Array<T | undefined>;
  private head = 0;
  private tail = 0;
  private count = 0;

  constructor(initialCapacity = 16) {
    this.buffer = new Array<T | undefined>(Math.max(4, initialCapacity));
  }

  private resize(newCapacity: number): void {
    const next = new Array<T | undefined>(newCapacity);
    for (let i = 0; i < this.count; i++) {
      next[i] = this.buffer[(this.head + i) % this.buffer.length];
    }
    this.buffer = next;
    this.head = 0;
    this.tail = this.count;
  }

  enqueue(value: T): void {
    if (this.count === this.buffer.length) {
      this.resize(this.buffer.length * 2);
    }
    this.buffer[this.tail] = value;
    this.tail = (this.tail + 1) % this.buffer.length;
    this.count++;
  }

  dequeue(): T | undefined {
    if (this.count === 0) {
      return undefined;
    }
    const value = this.buffer[this.head];
    this.buffer[this.head] = undefined;
    this.head = (this.head + 1) % this.buffer.length;
    this.count--;
    return value;
  }

  peek(): T | undefined {
    if (this.count === 0) {
      return undefined;
    }
    return this.buffer[this.head];
  }

  get size(): number {
    return this.count;
  }
}