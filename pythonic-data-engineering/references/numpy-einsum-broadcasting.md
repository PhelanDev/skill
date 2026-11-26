# NumPy Einstein Summation (`np.einsum`) & Broadcasting Master Guide

## 1. The 3 Rules of NumPy Broadcasting
When operating on two arrays of shapes $A$ and $B$:
1. **Align shapes on the right** (trailing dimensions):
   - Array 1: `(256, 256, 3)`
   - Array 2: `(          3)` -> Matches!
2. **Dimension Compatibility**: Two dimensions are compatible when:
   - They are equal, OR
   - One of them is `1`.
3. **If unequal and neither is 1**: Raises `ValueError: operands could not be broadcast together`.

```python
import numpy as np

# Example: Normalize each row by subtracting row mean
matrix = np.random.randn(100, 50)
row_mean = matrix.mean(axis=1, keepdims=True) # Shape (100, 1) broadcasts to (100, 50)
normalized = matrix - row_mean
```

---

## 2. Einstein Summation (`np.einsum`) Cheat Sheet

`np.einsum(subscripts, *operands)` computes tensor contractions without temporary intermediate arrays, providing superior cache locality and speed.

| Operation | Standard Syntax | `np.einsum` Equivalent | Formula |
|---|---|---|---|
| **Dot Product** | `np.dot(a, b)` | `np.einsum('i,i->', a, b)` | $\sum_i a_i b_i$ |
| **Matrix Multiplication** | `A @ B` | `np.einsum('ij,jk->ik', A, B)` | $C_{ik} = \sum_j A_{ij} B_{jk}$ |
| **Trace** (Sum of diagonal) | `np.trace(A)` | `np.einsum('ii->', A)` | $\sum_i A_{ii}$ |
| **Extract Diagonal** | `np.diag(A)` | `np.einsum('ii->i', A)` | $D_i = A_{ii}$ |
| **Batch Matrix Multiply** | `np.matmul(A, B)` | `np.einsum('bij,bjk->bik', A, B)` | $C_{b,i,k} = \sum_j A_{b,i,j} B_{b,j,k}$ |
| **Outer Product** | `np.outer(a, b)` | `np.einsum('i,j->ij', a, b)` | $O_{ij} = a_i b_j$ |
| **Matrix Transpose** | `A.T` | `np.einsum('ij->ji', A)` | $T_{ji} = A_{ij}$ |
| **Tensor Contraction (4D)** | Complex reshape | `np.einsum('ijkl,klmn->ijmn', A, B)` | Contraction over $k, l$ |

> [!TIP]
> Always pass `optimize=True` to `np.einsum` for operations with 3 or more operands to let NumPy find the optimal contraction order via dynamic programming (equivalent to matrix chain multiplication).

---

## 3. High-Performance Pandas Data Engineering

### A. Categorical Dtypes for Massive RAM Savings
For string columns with repeating categories (e.g., country, status, gender), convert to `category`:
```python
# Reduces RAM usage by up to 90%
df['status'] = df['status'].astype('category')
df['country'] = df['country'].astype('category')
```

### B. Vectorized String & Datetime Accessors
Never use `.apply(lambda x: x.lower())` or list comprehensions:
```python
# ❌ SLOW:
df['email_domain'] = df['email'].apply(lambda x: x.split('@')[-1])

# ✅ FAST (C-level execution):
df['email_domain'] = df['email'].str.split('@').str[-1]
```

### C. Chunking Big Files
Process files larger than system RAM without crashing:
```python
total_sum = 0
for chunk in pd.read_csv('huge_dataset.csv', chunksize=100_000):
    total_sum += chunk['revenue'].sum()
```
