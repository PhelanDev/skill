---
name: pythonic-data-engineering
description: Use when writing high-performance Python data processing pipelines, scientific computing, vectorizing operations with NumPy, or writing idiomatic Pythonic code using the Python Data Model
---

# Pythonic Data Engineering: High-Performance Vectorization & Idiomatic Python

## Overview
Eliminate slow Python loops and bloated memory usage in data pipelines by applying **NumPy vectorized operations**, **Einstein summation (`np.einsum`)**, and the **Python Data Model** (dunder protocols, context managers, and generators).

## When to Use
- Processing numerical datasets, matrices, images, or large tabular data with NumPy/Pandas.
- Eliminating Python `for` loops or Pandas `.apply()` calls on arrays/DataFrames.
- Writing custom data structures that integrate seamlessly with Python's syntax (`len()`, slicing `[]`, iterating `for in`).
- Optimizing memory footprint (managing views vs copies, contiguous array strides, memory-mapped arrays).
- Writing custom context managers (`with` statement) or coroutines/generators for streaming data.

## When NOT to Use
- Writing low-level C++ extensions or CUDA kernels directly.
- Standard web route handlers that only serialize small JSON responses.

---

## 1. The Core Law: The Vectorization Ladder

When transforming tabular or array data, stop at the first rung that works:
1. **NumPy/Pandas Native Vectorized Operation** (C-level execution, SIMD-accelerated).
2. **Broadcasting & Boolean Masking** (No extra memory allocated).
3. **`np.einsum`** (Multi-dimensional tensor contraction without intermediate arrays).
4. **`np.select` / `np.where`** (Branching logic vectorized over arrays).
5. **Numba `@jit(nopython=True)`** (Only if non-vectorizable sequential recurrence exists).
6. 🚫 **NEVER: Python `for` loops or `df.apply(lambda ...)` on large arrays.**

---

## 2. Before / After: The Cost of Non-Vectorized Code

### Example A: Conditional Value Assignment
```python
# ❌ SLOW: 100x slower, runs in pure Python interpreter
for i in range(len(df)):
    if df.loc[i, 'score'] > 80:
        df.loc[i, 'grade'] = 'A'
    elif df.loc[i, 'score'] > 50:
        df.loc[i, 'grade'] = 'B'
    else:
        df.loc[i, 'grade'] = 'C'

# ✅ FAST: Vectorized via np.select (C-speed, SIMD)
conditions = [df['score'] > 80, df['score'] > 50]
choices = ['A', 'B']
df['grade'] = np.select(conditions, choices, default='C')
```

### Example B: Distance Matrix Computation
```python
# ❌ SLOW: Nested loops O(N^2) Python function calls
dist = np.zeros((N, N))
for i in range(N):
    for j in range(N):
        dist[i, j] = np.sqrt(np.sum((points[i] - points[j]) ** 2))

# ✅ FAST: Broadcasting eliminates loops with zero Python overhead
diff = points[:, np.newaxis, :] - points[np.newaxis, :, :]  # Shape (N, N, D)
dist = np.linalg.norm(diff, axis=-1)
```

---

## 3. Pythonic Data Model Patterns (Fluent Python)

### Pattern 1: Custom Collection via Dunder Methods
Instead of inheriting from `list` or writing custom `get(i)` / `size()` methods, implement the sequence protocol:
```python
class DataBatch:
    def __init__(self, items):
        self._items = list(items)

    def __len__(self):
        return len(self._items)

    def __getitem__(self, index):
        # Automatically supports indexing, slicing, and 'for item in batch'
        return self._items[index]

    def __repr__(self):
        return f"{self.__class__.__name__}({self._items!r})"
```

### Pattern 2: High-Performance Memory-Safe Streaming with Generators
Never load 10GB files into memory all at once. Use generator pipelines:
```python
def read_log_records(filepath):
    """Yield records one by one without buffering full file."""
    with open(filepath, 'r', encoding='utf-8') as f:
        for line in f:
            if line.strip():
                yield parse_record(line)

# Chain generator pipelines cleanly (zero memory overhead)
records = read_log_records("access.log")
error_records = (r for r in records if r['status'] >= 500)
```

### Pattern 3: Proper Context Manager via `@contextmanager`
```python
from contextlib import contextmanager
import time

@contextmanager
def benchmark_timer(task_name: str):
    start = time.perf_counter()
    try:
        yield
    finally:
        elapsed = time.perf_counter() - start
        print(f"[{task_name}] Elapsed: {elapsed:.4f}s")

# Usage:
with benchmark_timer("Vectorized matrix multiplication"):
    res = np.dot(matrix_a, matrix_b)
```

---

## 4. Memory Layout: Views vs Copies

| Operation | Result | Memory Allocated? | Safe to mutate? |
|---|---|---|---|
| `arr[1:5]` (Basic slice) | **View** (points to original buffer) | No (Shares memory) | ⚠️ Modifying slice modifies original `arr`! |
| `arr[[0, 2, 4]]` (Fancy indexing) | **Copy** (new buffer) | Yes | ✅ Independent copy |
| `arr[arr > 0]` (Boolean mask) | **Copy** | Yes | ✅ Independent copy |
| `arr.reshape(N, M)` | **View** (if contiguous) | No | ⚠️ Modifying view modifies original |
| `arr.T` (Transpose) | **View** (swaps strides) | No | ⚠️ Non-contiguous view |

> [!TIP]
> Use `arr.flags['C_CONTIGUOUS']` to verify if array is continuous in memory before passing to performance-critical libraries or C extensions. Call `np.ascontiguousarray(arr)` if needed.

---

## 5. Reference Guide
For Einstein Summation (`np.einsum`) syntax rules, multi-dimensional tensor contractions, and broadcasting rules:
- See [numpy-einsum-broadcasting.md](references/numpy-einsum-broadcasting.md)
