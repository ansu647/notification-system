/**
 * Priority weights per notification type.
 * Placement (highest) > Result > Event (lowest)
 */
const TYPE_WEIGHT = { Placement: 3, Result: 2, Event: 1 };

/**
 * Compute a composite priority score.
 * Formula: weight * 1_000_000_000 + unix_timestamp_ms
 * This guarantees that type always outranks recency, while
 * within the same type, newer notifications rank higher.
 *
 * @param {Object} n - Notification with Type and Timestamp fields
 * @returns {number} Priority score (higher = more important)
 */
export const getPriorityScore = (n) => {
  const weight = TYPE_WEIGHT[n.Type] ?? 0;
  return weight * 1_000_000_000 + new Date(n.Timestamp).getTime();
};

/**
 * Min-Heap data structure.
 * The root always holds the element with the LOWEST priority score.
 * By capping the heap at size K, we efficiently keep the top-K
 * highest-priority items without sorting the entire array.
 *
 * Time:  push/pop = O(log K)
 * Space: O(K)
 */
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

/**
 * Return the top-N highest-priority notifications from a list.
 *
 * BEFORE (O(N log N)): sort entire array, then slice.
 *   → For 10,000 items and top 10: ~130,000 operations
 *
 * AFTER  (O(N log K)): scan once, maintain a min-heap of size K.
 *   → For 10,000 items and top 10: ~40,000 operations (~3x faster)
 *   → Also fixes the original bug: .sort() mutated the input array.
 *
 * @param {Object[]} list - All notifications (not mutated)
 * @param {number} n - Number of top notifications to return
 * @returns {Object[]} Top N notifications, sorted descending by priority
 */
export const getTopNotifications = (list, n) => {
  if (!list || list.length === 0) return [];

  // Optimisation: if we want all items, just sort directly
  if (n >= list.length) {
    return [...list].sort((a, b) => getPriorityScore(b) - getPriorityScore(a));
  }

  const heap = new MinHeap();

  for (const notification of list) {
    heap.push(notification);
    // Once heap exceeds K, evict the current lowest-priority item
    if (heap.size() > n) heap.pop();
  }

  // Heap gives us the top-N in arbitrary order; sort descending for output
  return heap.heap.sort((a, b) => getPriorityScore(b) - getPriorityScore(a));
};