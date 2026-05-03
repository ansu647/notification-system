/**
 * Frontend priority utilities — mirrors the backend logic.js algorithm.
 * Used by the Priority Notifications page to rank items client-side
 * (the server API cannot apply our custom priority formula).
 */

const TYPE_WEIGHT = { Placement: 3, Result: 2, Event: 1 };

/** Compute composite priority score. Higher = more important. */
export const getPriorityScore = (n) => {
  const weight = TYPE_WEIGHT[n.Type] ?? 0;
  return weight * 1_000_000_000 + new Date(n.Timestamp).getTime();
};

/** Min-Heap: root = lowest priority. Keeps top-K in O(N log K). */
class MinHeap {
  constructor() { this.heap = []; }
  size() { return this.heap.length; }

  push(item) {
    this.heap.push(item);
    let i = this.heap.length - 1;
    while (i > 0) {
      const p = Math.floor((i - 1) / 2);
      if (getPriorityScore(this.heap[p]) <= getPriorityScore(this.heap[i])) break;
      [this.heap[p], this.heap[i]] = [this.heap[i], this.heap[p]];
      i = p;
    }
  }

  pop() {
    if (!this.heap.length) return undefined;
    const top = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length) {
      this.heap[0] = last;
      let i = 0;
      while (true) {
        let s = i;
        const l = 2 * i + 1, r = 2 * i + 2;
        if (l < this.heap.length && getPriorityScore(this.heap[l]) < getPriorityScore(this.heap[s])) s = l;
        if (r < this.heap.length && getPriorityScore(this.heap[r]) < getPriorityScore(this.heap[s])) s = r;
        if (s === i) break;
        [this.heap[s], this.heap[i]] = [this.heap[i], this.heap[s]];
        i = s;
      }
    }
    return top;
  }
}

/**
 * Return the top-N highest-priority notifications (O(N log K)).
 * @param {Object[]} list - All notifications
 * @param {number} n      - How many to return
 * @returns {Object[]}    Sorted descending by priority score
 */
export const getTopNotifications = (list, n) => {
  if (!list?.length) return [];
  if (n >= list.length) {
    return [...list].sort((a, b) => getPriorityScore(b) - getPriorityScore(a));
  }
  const heap = new MinHeap();
  for (const item of list) {
    heap.push(item);
    if (heap.size() > n) heap.pop();
  }
  return heap.heap.sort((a, b) => getPriorityScore(b) - getPriorityScore(a));
};
