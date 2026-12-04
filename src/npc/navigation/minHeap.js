export class MinHeap {
  constructor() {
    this.items = [];
  }

  get size() {
    return this.items.length;
  }

  push(value, priority) {
    this.items.push({ value, priority });
    this.rise(this.items.length - 1);
  }

  pop() {
    const top = this.items[0];
    const last = this.items.pop();
    if (this.items.length > 0) {
      this.items[0] = last;
      this.sink(0);
    }
    return top.value;
  }

  rise(index) {
    for (let child = index; child > 0;) {
      const parent = (child - 1) >> 1;
      if (this.items[parent].priority <= this.items[child].priority) return;
      this.swap(parent, child);
      child = parent;
    }
  }

  sink(index) {
    for (let parent = index; ;) {
      const smallest = this.smallestOf(parent);
      if (smallest === parent) return;
      this.swap(parent, smallest);
      parent = smallest;
    }
  }

  smallestOf(parent) {
    return [2 * parent + 1, 2 * parent + 2]
      .filter((child) => child < this.items.length)
      .reduce((best, child) => (this.items[child].priority < this.items[best].priority ? child : best), parent);
  }

  swap(a, b) {
    [this.items[a], this.items[b]] = [this.items[b], this.items[a]];
  }
}
