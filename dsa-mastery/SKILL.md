---
name: dsa-mastery
description: Use when solving algorithmic problems, competitive programming, optimizing time and space complexity, or implementing data structures in C++ and Python
---

# DSA Mastery: Competitive Programming & Algorithmic Optimization

## Overview
Transform any problem statement into an optimal $O(N)$ or $O(N \log N)$ algorithm by mapping input constraints directly to required complexity, choosing the right paradigm, and implementing bug-free patterns in C++ or Python.

## When to Use
- Solving LeetCode, Codeforces, VNOI, or technical interview algorithm challenges.
- Refactoring slow algorithms from $O(N^2)$ or $O(2^N)$ down to $O(N)$ or $O(N \log N)$.
- Implementing core data structures: Disjoint Set Union (DSU), Segment Tree, Fenwick Tree, Trie, Monotonic Stack/Queue.
- Graph traversal (Dijkstra, BFS/DFS, Topological Sort, Bridges/Articulation points).
- Dynamic Programming (1D, 2D, Knapsack, Digit DP, Bitmask DP).

## When NOT to Use
- Writing general CRUD APIs or standard database queries (use ORM or SQL indexes instead).
- General web backend routing or UI components.

---

## 1. Constraint-to-Complexity Matrix (The 1-Second Rule)

Modern online judges and processors execute $\approx 10^8$ basic operations per second. Always check input size $N$ first:

| Input Size ($N$) | Required Time Complexity | Feasible Algorithm Approaches |
|---|---|---|
| $N \le 10$ | $O(N!)$ | Permutations, Brute-force backtracking |
| $N \le 20$ | $O(2^N)$ or $O(N \cdot 2^N)$ | Bitmask DP, Meet-in-the-middle, Subsets generation |
| $N \le 100$ | $O(N^4)$ or $O(N^3)$ | Floyd-Warshall, 3D/4D DP, Matrix multiplication |
| $N \le 1,000$ | $O(N^2)$ | All-pairs comparison, 2D DP, Nested loops, Bubble/Insertion sort |
| $N \le 10^5$ | $O(N \log N)$ or $O(N \sqrt{N})$ | Sorting, Heap, Binary Search, Segment Tree, Fenwick, DSU, Mo's algo |
| $N \le 10^6$ | $O(N)$ | Two Pointers, Sliding Window, Monotonic Stack, Hash Map, BFS/DFS |
| $N \ge 10^9$ | $O(\log N)$ or $O(1)$ | Binary Search on Answer, Matrix Exponentiation, Math formula, GCD |

---

## 2. Problem Recognition Decision Tree

```dot
digraph dsa_decision {
    rankdir=TB;
    node [shape=box, style=rounded, fontname="Arial"];
    
    Q1 [shape=diamond, label="Array/String problem?"];
    Q2 [shape=diamond, label="Sorted or finding min/max in range?"];
    Q3 [shape=diamond, label="Contiguous subarray/substring?"];
    Q4 [shape=diamond, label="Next greater/smaller element?"];
    Q5 [shape=diamond, label="Connected components / cycles?"];
    
    A_BS [label="Binary Search / Two Pointers"];
    A_SW [label="Sliding Window / Monotonic Queue"];
    A_MS [label="Monotonic Stack"];
    A_DSU [label="Disjoint Set Union (DSU)"];
    A_DP [label="Dynamic Programming (Memoization)"];

    Q1 -> Q2 [label="Yes"];
    Q1 -> Q5 [label="No (Graph/Tree/Set)"];
    Q2 -> A_BS [label="Yes"];
    Q2 -> Q3 [label="No"];
    Q3 -> A_SW [label="Yes"];
    Q3 -> Q4 [label="No"];
    Q4 -> A_MS [label="Yes"];
    Q4 -> A_DP [label="No (Subsequences/Optimum)"];
    Q5 -> A_DSU [label="Yes"];
}
```

---

## 3. Core Algorithmic Patterns

### Pattern 1: Sliding Window (Dynamic Size)
*Use for:* Finding minimum/maximum subarray satisfying a condition in $O(N)$ instead of $O(N^2)$.
```python
def sliding_window(nums, target):
    left = 0
    curr_sum = 0
    best = float('inf')
    for right in range(len(nums)):
        curr_sum += nums[right]
        while curr_sum >= target:
            best = min(best, right - left + 1)
            curr_sum -= nums[left]
            left += 1
    return best if best != float('inf') else 0
```

### Pattern 2: Binary Search on Answer
*Use for:* "Find the minimum maximum..." or when the condition $P(X)$ is monotonic: `FFFFTTTT`.
```cpp
long long low = 1, high = max_possible_val, ans = high;
while (low <= high) {
    long long mid = low + (high - low) / 2;
    if (isValid(mid)) {
        ans = mid;        // Candidate found
        high = mid - 1;   // Try smaller
    } else {
        low = mid + 1;    // Must be larger
    }
}
return ans;
```

### Pattern 3: Disjoint Set Union (DSU) with Path Compression & Rank
*Use for:* Kruskal's MST, detecting cycles in undirected graphs, dynamic connectivity in $O(\alpha(N)) \approx O(1)$.
```cpp
struct DSU {
    vector<int> parent, rank;
    DSU(int n) : parent(n + 1), rank(n + 1, 0) {
        iota(parent.begin(), parent.end(), 0);
    }
    int find(int i) {
        if (parent[i] == i) return i;
        return parent[i] = find(parent[i]); // Path compression
    }
    bool unite(int i, int j) {
        int root_i = find(i), root_j = find(j);
        if (root_i == root_j) return false;
        if (rank[root_i] < rank[root_j]) swap(root_i, root_j);
        parent[root_j] = root_i;
        if (rank[root_i] == rank[root_j]) rank[root_i]++;
        return true;
    }
};
```

### Pattern 4: Monotonic Stack
*Use for:* "Next Greater Element", "Largest Rectangle in Histogram", stock span in $O(N)$.
```python
def next_greater_elements(nums):
    n = len(nums)
    res = [-1] * n
    stack = [] # Stores indices with decreasing values
    for i in range(n):
        while stack and nums[stack[-1]] < nums[i]:
            idx = stack.pop()
            res[idx] = nums[i]
        stack.append(i)
    return res
```

---

## 4. Common Pitfalls & Antipatterns

| Mistake | Consequence | Correct Pattern |
|---|---|---|
| Integer Overflow in C++ | `int` max is $2 \cdot 10^9$; products or sums overflow | Use `long long` for accumulators, 64-bit constants `1LL * a * b` |
| Python Recursion Limit | RecursionError at depth $\sim 1000$ | `import sys; sys.setrecursionlimit(200000)` or use iterative stack |
| Modulo Arithmetic | Negative results in `(a - b) % MOD` | Always use `((a - b) % MOD + MOD) % MOD` |
| Hash Collisions in C++ | `unordered_map` hacked to $O(N^2)$ by anti-hash tests | Use custom splitmix64 hash or `std::map` when $N \le 10^5$ |
| Slicing inside loop in Python | `sub = arr[i:j]` creates $O(K)$ copy each iteration | Pass indices `left, right` instead of slicing |

---

## 5. Reference Templates
For full production-grade implementations of Segment Trees, Fenwick Trees, Trie, and Dijkstra:
- See [algorithm-templates.md](references/algorithm-templates.md)
