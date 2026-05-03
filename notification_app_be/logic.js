const TYPE_WEIGHT = { Placement: 3, Result: 2, Event: 1 };

export const getPriorityScore = (n) => {
  const weight = TYPE_WEIGHT[n.Type] ?? 0;
  return weight * 1_000_000_000 + new Date(n.Timestamp).getTime();
};

class MinHeap {
  constructor() {
    this.heap = [];
  }

  size() { return this.heap.length; }
  peek() { return this.heap[0]; }

  push(item) {
    this.heap.push(item);
    this._siftUp(this.heap.length - 1);
  }

  pop() {
    if (this.heap.length === 0) return undefined;
    const top = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this._siftDown(0);
    }
    return top;
  }

  _siftUp(i) {
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (getPriorityScore(this.heap[parent]) <= getPriorityScore(this.heap[i])) break;
      [this.heap[parent], this.heap[i]] = [this.heap[i], this.heap[parent]];
      i = parent;
    }
  }

  _siftDown(i) {
    const n = this.heap.length;
    while (true) {
      let smallest = i;
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      if (left < n && getPriorityScore(this.heap[left]) < getPriorityScore(this.heap[smallest])) smallest = left;
      if (right < n && getPriorityScore(this.heap[right]) < getPriorityScore(this.heap[smallest])) smallest = right;
      if (smallest === i) break;
      [this.heap[smallest], this.heap[i]] = [this.heap[i], this.heap[smallest]];
      i = smallest;
    }
  }
}

export const getTopNotifications = (list, n) => {
  if (!list || list.length === 0) return [];

  if (n >= list.length) {
    return [...list].sort((a, b) => getPriorityScore(b) - getPriorityScore(a));
  }

  const heap = new MinHeap();
  for (const notification of list) {
    heap.push(notification);
    if (heap.size() > n) heap.pop();
  }

  return heap.heap.sort((a, b) => getPriorityScore(b) - getPriorityScore(a));
};