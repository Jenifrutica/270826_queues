export class FifoQueue<T> {
  private items: Record<number, T> = {};
  private head = 0;
  private tail = 0;

  enqueue(item: T): void {
    this.items[this.tail] = item;
    this.tail++;
  }

  dequeue(): T | undefined {
    const item = this.items[this.head];
    if (item === undefined) return undefined;
    delete this.items[this.head];
    this.head++;
    return item;
  }

  peek(): T | undefined {
    return this.items[this.head];
  }

  get size(): number {
    return this.tail - this.head;
  }

  isEmpty(): boolean {
    return this.size === 0;
  }

  remove(predicate: (item: T) => boolean): T | undefined {
    const items = this.toArray();
    const index = items.findIndex(predicate);
    if (index === -1) return undefined;
    const removed = items[index];
    items.splice(index, 1);
    this.items = {};
    items.forEach((item, i) => {
      this.items[i] = item;
    });
    this.head = 0;
    this.tail = items.length;
    return removed;
  }

  toArray(): T[] {
    const result: T[] = [];
    for (let i = this.head; i < this.tail; i++) {
      const item = this.items[i];
      if (item !== undefined) result.push(item);
    }
    return result;
  }
}

export interface Prioritized<T> {
  item: T;
  priority: number;
}

export class PriorityQueue<T> {
  private items: Prioritized<T>[] = [];

  enqueue(item: T, priority: number): void {
    this.items.push({ item, priority });
    this.items.sort((a, b) => a.priority - b.priority);
  }

  dequeue(): T | undefined {
    return this.items.shift()?.item;
  }

  peek(): T | undefined {
    return this.items[0]?.item;
  }

  get size(): number {
    return this.items.length;
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }

  toArray(): Prioritized<T>[] {
    return [...this.items];
  }
}

export interface DatedItem<T> {
  item: T;
  expiresAt: number;
}

export class TTLQueue<T> {
  private items: DatedItem<T>[] = [];

  enqueue(item: T, expiresAt: number): void {
    this.items.push({ item, expiresAt });
    this.items.sort((a, b) => a.expiresAt - b.expiresAt);
  }

  expire(now: number): T[] {
    const expired: T[] = [];
    while (this.items.length > 0 && this.items[0].expiresAt <= now) {
      const entry = this.items.shift();
      if (entry !== undefined) expired.push(entry.item);
    }
    return expired;
  }

  nextExpiring(): T | undefined {
    return this.items[0]?.item;
  }

  takeNext(): T | undefined {
    return this.items.shift()?.item;
  }

  requeue(item: T, expiresAt: number): void {
    this.items.push({ item, expiresAt });
    this.items.sort((a, b) => a.expiresAt - b.expiresAt);
  }

  get size(): number {
    return this.items.length;
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }

  toArray(): DatedItem<T>[] {
    return [...this.items];
  }
}