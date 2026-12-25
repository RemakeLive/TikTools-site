interface Entry<T> {
  value: T;
  next?: Entry<T>;
}

/** FIFO with constant-time removal, even while draining a large backlog. */
export class Queue<T> {
  private head?: Entry<T>;
  private tail?: Entry<T>;
  private count = 0;

  get length(): number { return this.count; }
  get first(): T | undefined { return this.head?.value; }
  get last(): T | undefined { return this.tail?.value; }

  push(value: T): void {
    const entry = { value };
    if (this.tail) this.tail.next = entry;
    else this.head = entry;
    this.tail = entry;
    this.count++;
  }

  shift(): T | undefined {
    const entry = this.head;
    if (!entry) return undefined;
    this.head = entry.next;
    if (!this.head) this.tail = undefined;
    this.count--;
    return entry.value;
  }

  clear(): void {
    this.head = this.tail = undefined;
    this.count = 0;
  }
}
