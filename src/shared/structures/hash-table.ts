// Historia H3.4 · Tabla hash escrita a mano.
// 1. Un arreglo de "cubetas" (buckets) de tamaño fijo, por ejemplo 64.
// 2. Una función hash que convierta la clave (texto) en un índice de ese arreglo.
// 3. Colisiones por encadenamiento: cada cubeta guarda una lista de pares [clave, valor].
// 4. Cuando el factor de carga (elementos / cubetas) pase de 0.75, duplica el arreglo
//    y reubica todo (rehash).
//
// Criterio de aceptación: búsqueda en tiempo constante promedio con 10.000 registros.

type Entry<V> = [string, V];

function hashKey(key: string, bucketCount: number): number {
  let hash = 2166136261;
  for (let i = 0; i < key.length; i++) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % bucketCount;
}

export class HashTable<V> {
  private buckets: Array<Array<Entry<V>>>;
  private count = 0;
  private readonly maxLoadFactor = 0.75;

  constructor(initialBuckets = 64) {
    const capacity = Math.max(8, initialBuckets);
    this.buckets = Array.from({ length: capacity }, () => []);
  }

  private rehash(): void {
    const prevBuckets = this.buckets;
    this.buckets = Array.from({ length: prevBuckets.length * 2 }, () => []);
    this.count = 0;

    for (const bucket of prevBuckets) {
      for (const [key, value] of bucket) {
        this.set(key, value);
      }
    }
  }

  set(key: string, value: V): void {
    if ((this.count + 1) / this.buckets.length > this.maxLoadFactor) {
      this.rehash();
    }

    const index = hashKey(key, this.buckets.length);
    const bucket = this.buckets[index]!;

    for (const entry of bucket) {
      if (entry[0] === key) {
        entry[1] = value;
        return;
      }
    }

    bucket.push([key, value]);
    this.count++;
  }

  get(key: string): V | undefined {
    const index = hashKey(key, this.buckets.length);
    const bucket = this.buckets[index]!;
    for (const [k, v] of bucket) {
      if (k === key) {
        return v;
      }
    }
    return undefined;
  }

  has(key: string): boolean {
    return this.get(key) !== undefined;
  }

  delete(key: string): boolean {
    const index = hashKey(key, this.buckets.length);
    const bucket = this.buckets[index]!;
    for (let i = 0; i < bucket.length; i++) {
      if (bucket[i]![0] === key) {
        bucket.splice(i, 1);
        this.count--;
        return true;
      }
    }
    return false;
  }

  get size(): number {
    return this.count;
  }
}