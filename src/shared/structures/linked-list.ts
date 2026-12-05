// Historia H3.1 · Lista doblemente enlazada. Escríbela a mano.
// Útil cuando necesitas insertar o quitar en ambos extremos o mantener un orden mutable.

interface DoublyNode<T> {
  value: T;
  prev: DoublyNode<T> | null;
  next: DoublyNode<T> | null;
}

export class DoublyLinkedList<T> {
  private head: DoublyNode<T> | null = null;
  private tail: DoublyNode<T> | null = null;
  private count = 0;

  append(value: T): void {
    const node: DoublyNode<T> = { value, prev: this.tail, next: null };
    if (!this.tail) {
      this.head = node;
      this.tail = node;
    } else {
      this.tail.next = node;
      this.tail = node;
    }
    this.count++;
  }

  prepend(value: T): void {
    const node: DoublyNode<T> = { value, prev: null, next: this.head };
    if (!this.head) {
      this.head = node;
      this.tail = node;
    } else {
      this.head.prev = node;
      this.head = node;
    }
    this.count++;
  }

  removeAt(index: number): T | undefined {
    if (index < 0 || index >= this.count || !this.head) {
      return undefined;
    }

    let current: DoublyNode<T> | null = this.head;
    for (let i = 0; i < index; i++) {
      current = current ? current.next : null;
    }
    if (!current) {
      return undefined;
    }

    if (current.prev) {
      current.prev.next = current.next;
    } else {
      this.head = current.next;
    }

    if (current.next) {
      current.next.prev = current.prev;
    } else {
      this.tail = current.prev;
    }

    this.count--;
    return current.value;
  }

  toArray(): T[] {
    const result: T[] = [];
    let current = this.head;
    while (current) {
      result.push(current.value);
      current = current.next;
    }
    return result;
  }

  get size(): number {
    return this.count;
  }
}