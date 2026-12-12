=== 22
## Vectors: a list of numbers with meaning
A vector is a point or an arrow. In data science, **each row of your data is a vector**: a customer = [age, tenure, spend].

```python
import numpy as np
a = np.array([3, 4])
b = np.array([1, 2])
print("a + b =", a + b, "  2a =", 2 * a)
print("length of a (norm) =", np.linalg.norm(a))
print("dot product a·b =", a @ b)
```

## The dot product = similarity
a·b = |a||b|cos θ. Divide out the lengths and you get **cosine similarity**: 1 means same direction, 0 unrelated, −1 opposite. This one idea powers recommendations, search and LLM embeddings.

```python
import numpy as np
def cosine(u, v):
    return (u @ v) / (np.linalg.norm(u) * np.linalg.norm(v))
# taste vectors: [action, comedy, romance, documentary]
riya  = np.array([5, 1, 0, 4])
kabir = np.array([4, 0, 1, 5])
meera = np.array([0, 5, 5, 0])
print("Riya vs Kabir:", round(cosine(riya, kabir), 3))
print("Riya vs Meera:", round(cosine(riya, meera), 3))
```

## Matrices: a table of numbers, and a transformation
A dataset is a matrix X with n rows (samples) and p columns (features). Multiplying X by a weight vector w gives one prediction per row: that's linear regression, `ŷ = Xw`.

```python
import numpy as np
X = np.array([[1, 5.0], [1, 8.0], [1, 12.0]])   # first column of 1s = intercept
w = np.array([40, 12.5])                           # base fare 40, ₹12.5 per km
print("predictions:", X @ w)
print("shape rule: (3x2) @ (2,) ->", (X @ w).shape)
A = np.array([[2, 0], [0, 3]])
print("A @ [1, 1] =", A @ np.array([1, 1]), " (a matrix stretches space)")
```

## Transpose, inverse, rank
- **Transpose** Xᵀ flips rows and columns.
- **Inverse** A⁻¹ undoes A: A⁻¹A = I. Only square, full-rank matrices have one.
- **Rank** = number of independent columns. If one feature is a copy of another (multicollinearity), rank drops and the inverse fails.

```python
import numpy as np
A = np.array([[4.0, 7], [2, 6]])
print(np.linalg.inv(A) @ A)
B = np.array([[1, 2, 3], [2, 4, 6.0]]).T   # second column = 2 × first
print("rank:", np.linalg.matrix_rank(B))
```

## OLS from scratch: the normal equation
The least-squares weights are w = (XᵀX)⁻¹ Xᵀy. In practice use `np.linalg.lstsq` (numerically safer), but you should be able to derive this in an interview.

```python
import numpy as np
from sklearn.linear_model import LinearRegression
rng = np.random.default_rng(0)
x = rng.uniform(1, 20, 200)
y = 40 + 12.5 * x + rng.normal(0, 8, 200)
X = np.column_stack([np.ones_like(x), x])
w = np.linalg.inv(X.T @ X) @ X.T @ y
print("normal equation:", w.round(4))
print("sklearn:        ", np.round([LinearRegression().fit(x[:, None], y).intercept_, LinearRegression().fit(x[:, None], y).coef_[0]], 4))
```

?? Write `cosine(u, v)` and use it to set `most_similar` to the name in `users` whose vector is most similar to `me`.
```python starter
import numpy as np
me = np.array([5, 0, 3, 1])
users = {"Aarav": np.array([4, 1, 3, 0]), "Diya": np.array([0, 5, 1, 4]), "Kabir": np.array([1, 0, 5, 5])}
def cosine(u, v):
    pass
most_similar = None
```
```python check
import numpy as np
assert abs(cosine(np.array([1, 0]), np.array([0, 1]))) < 1e-9, "perpendicular vectors should have cosine 0"
assert abs(cosine(np.array([2, 2]), np.array([1, 1])) - 1) < 1e-9, "same direction should give 1"
assert most_similar == "Aarav", f"most_similar should be 'Aarav', got {most_similar!r}"
```
```python solution
import numpy as np
me = np.array([5, 0, 3, 1])
users = {"Aarav": np.array([4, 1, 3, 0]), "Diya": np.array([0, 5, 1, 4]), "Kabir": np.array([1, 0, 5, 5])}
def cosine(u, v):
    return (u @ v) / (np.linalg.norm(u) * np.linalg.norm(v))
most_similar = max(users, key=lambda k: cosine(me, users[k]))
```

?? Use the normal equation to fit `y ≈ w0 + w1·x1 + w2·x2` on the data below. Store the 3 weights in `w` (intercept first).
```python starter
import numpy as np
rng = np.random.default_rng(5)
x1, x2 = rng.normal(0, 1, 300), rng.normal(0, 1, 300)
y = 3 + 2 * x1 - 1.5 * x2 + rng.normal(0, 0.1, 300)
w = None
print(w)
```
```python check
import numpy as np
assert w is not None and np.allclose(w, [3, 2, -1.5], atol=0.05), f"w should be close to [3, 2, -1.5], got {w}"
```
```python solution
import numpy as np
rng = np.random.default_rng(5)
x1, x2 = rng.normal(0, 1, 300), rng.normal(0, 1, 300)
y = 3 + 2 * x1 - 1.5 * x2 + rng.normal(0, 0.1, 300)
X = np.column_stack([np.ones(300), x1, x2])
w = np.linalg.inv(X.T @ X) @ X.T @ y
print(w)
```

Q: Cosine similarity of two vectors pointing in exactly opposite directions is:
- [ ] 0
- [ ] 1
- [x] −1
- [ ] undefined
> cos 180° = −1.

Q: X is 500×10 and w is a vector of 10 weights. X @ w has shape:
- [x] (500,)
- [ ] (10,)
- [ ] (500, 10)
- [ ] error
> Inner dimensions (10 and 10) cancel; one prediction per row.

Q: Why does OLS break when one feature is an exact copy of another?
- [ ] The data is too small
- [x] XᵀX loses rank and can't be inverted
- [ ] The dot product becomes negative
- [ ] Python runs out of memory
> Perfect multicollinearity. Regularisation (Ridge) is one fix.

=== 23
## Eigenvectors: directions a matrix only stretches
For most vectors, a matrix changes both direction and length. **Eigenvectors** keep their direction; they're only scaled by their **eigenvalue**. For a covariance matrix, the eigenvectors are the directions where the data varies most.

```python
import numpy as np
A = np.array([[3.0, 1], [1, 3]])
vals, vecs = np.linalg.eig(A)
print("eigenvalues:", vals)
print("eigenvectors (columns):\n", vecs.round(3))
v = vecs[:, 0]
print("A @ v =", (A @ v).round(3), " = λ·v =", (vals[0] * v).round(3))
```

## PCA: compress many features into a few
Principal Component Analysis finds new axes (components) ordered by how much variance they capture. Keep the top few and you keep most of the information in far fewer columns: useful for visualisation, speed and removing noise.

How it works:
1. Centre the data (subtract column means). Usually also scale.
2. Find the directions of maximum variance (eigenvectors of the covariance matrix, or via SVD).
3. Project the data onto the top k directions.

## SVD: the workhorse
Any matrix X = U Σ Vᵀ. The rows of Vᵀ are the principal directions, and Σ² / (n − 1) gives the variance along each.

```python
import numpy as np
from sklearn.datasets import load_digits
X = load_digits().data                      # 1,797 images of 8x8 = 64 pixels
Xc = X - X.mean(axis=0)
U, S, Vt = np.linalg.svd(Xc, full_matrices=False)
explained = S ** 2 / (S ** 2).sum()
print("variance explained by first 10 components:", explained[:10].round(3))
print(f"10 of 64 components keep {explained[:10].sum():.0%} of the variance")
Z = Xc @ Vt[:2].T                           # project onto 2 components
print("new shape:", Z.shape)
```

```python
import numpy as np
import matplotlib.pyplot as plt
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA
d = load_digits()
Z = PCA(n_components=2).fit_transform(d.data)
fig, ax = plt.subplots(figsize=(6, 4.5))
sc = ax.scatter(Z[:, 0], Z[:, 1], c=d.target, cmap="tab10", s=6)
for k in range(10):
    cx, cy = Z[d.target == k].mean(axis=0)
    ax.text(cx, cy, str(k), fontsize=14, weight="bold")
ax.set_title("64-pixel digits squashed to 2 dimensions", loc="left")
plt.tight_layout()
```

!> PCA is unsupervised: it ignores the labels. Yet digits still cluster, because the pixels that vary most are the ones that distinguish shapes.

?? Implement PCA with SVD. Centre `X`, compute `explained` (the share of variance for each component, summing to 1) and `k90`: the smallest number of components needed to reach at least 90% cumulative explained variance.
```python starter
import numpy as np
from sklearn.datasets import load_digits
X = load_digits().data
explained = None
k90 = None
print(k90)
```
```python check
import numpy as np
assert abs(explained.sum() - 1) < 1e-9, "explained should sum to 1"
assert k90 == 21, f"k90 should be 21, got {k90}"
```
```python solution
import numpy as np
from sklearn.datasets import load_digits
X = load_digits().data
Xc = X - X.mean(axis=0)
S = np.linalg.svd(Xc, compute_uv=False)
explained = S ** 2 / (S ** 2).sum()
k90 = int(np.argmax(np.cumsum(explained) >= 0.90) + 1)
print(k90)
```

?? Check that your SVD matches sklearn: fit `PCA(n_components=5)` on the digits and store its `explained_variance_ratio_` in `sk`. It should equal the first 5 values of your own calculation.
```python starter
import numpy as np
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA
X = load_digits().data
sk = None
```
```python check
import numpy as np
from sklearn.datasets import load_digits
Xd = load_digits().data; S = np.linalg.svd(Xd - Xd.mean(0), compute_uv=False); e = S ** 2 / (S ** 2).sum()
assert sk is not None and np.allclose(sk, e[:5]), "sk should be PCA(5).fit(X).explained_variance_ratio_"
```
```python solution
import numpy as np
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA
X = load_digits().data
sk = PCA(n_components=5).fit(X).explained_variance_ratio_
```

Q: What does the first principal component represent?
- [ ] The most important original feature
- [x] The direction along which the data varies the most
- [ ] The average of all features
- [ ] The label
> It's a new axis: a weighted mix of the original features.

Q: Why scale features before PCA?
- [ ] PCA needs values between 0 and 1
- [x] Otherwise features with large units (like salary) dominate the variance
- [ ] It makes PCA supervised
- [ ] Scaling isn't needed for PCA
> Variance depends on units: ₹ dwarfs years.

Q: For a matrix A, eigenvector v with eigenvalue λ means:
- [x] A·v = λ·v
- [ ] A·λ = v
- [ ] v·v = λ
- [ ] A = λ·I
> The matrix only scales v.

=== 24
## Derivatives: the slope at a point
The derivative f′(x) tells you how fast f changes as x changes. For f(x) = x², f′(x) = 2x. You can always approximate one numerically: (f(x + h) − f(x)) / h for tiny h.

```python
f = lambda x: x ** 2
for x in [1, 3, -2]:
    h = 1e-6
    print(f"x={x:3}  numeric slope {(f(x + h) - f(x)) / h:7.3f}   exact 2x = {2 * x}")
```

## Partial derivatives and the gradient
With several inputs, the **partial derivative** is the slope along one input with the others fixed. Stack them and you get the **gradient**: the direction of steepest increase. To minimise a loss, step the **opposite** way.

## The chain rule
If y = f(g(x)), then dy/dx = f′(g(x)) · g′(x). Backpropagation in neural networks is nothing but the chain rule applied layer by layer (Phase 4).

## Gradient descent for linear regression
Loss (MSE) = mean((y − (w·x + b))²). Its gradients:
- ∂L/∂w = −2 · mean(x · (y − ŷ))
- ∂L/∂b = −2 · mean(y − ŷ)

Update: w ← w − lr · ∂L/∂w, and the same for b.

```python
import numpy as np
rng = np.random.default_rng(0)
x = rng.uniform(0, 10, 200)
y = 3.5 * x + 12 + rng.normal(0, 4, 200)
w = b = 0.0
lr = 0.01
for step in range(3001):
    pred = w * x + b
    dw = -2 * np.mean(x * (y - pred))
    db = -2 * np.mean(y - pred)
    w -= lr * dw
    b -= lr * db
    if step % 600 == 0:
        print(f"step {step:4d}  loss {np.mean((y - pred) ** 2):8.2f}  w {w:.3f}  b {b:.3f}")
```

## The learning rate decides everything
```python
import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(0)
x = rng.uniform(0, 10, 200); y = 3.5 * x + 12 + rng.normal(0, 4, 200)
fig, ax = plt.subplots(figsize=(8, 3.4))
for lr, c in [(0.0005, "#999"), (0.01, "#e8251a"), (0.0205, "#000")]:
    w = b = 0.0; losses = []
    for _ in range(300):
        pred = w * x + b; losses.append(np.mean((y - pred) ** 2))
        w -= lr * -2 * np.mean(x * (y - pred)); b -= lr * -2 * np.mean(y - pred)
    ax.plot(np.minimum(losses, 2000), label=f"lr={lr}", color=c)
ax.set_yscale("log"); ax.legend(); ax.set_title("Too small: slow. Right: fast. Too big: diverges.", loc="left")
plt.tight_layout()
```

!> If your loss explodes or turns into NaN, lower the learning rate first. If it barely moves, raise it.

?? Implement `gd(x, y, lr, steps)` returning `(w, b)` after `steps` iterations of gradient descent on MSE, starting from 0. Then set `w, b = gd(x, y, 0.01, 3000)`.
```python starter
import numpy as np
rng = np.random.default_rng(1)
x = rng.uniform(0, 5, 300)
y = -2 * x + 7 + rng.normal(0, 0.5, 300)

def gd(x, y, lr, steps):
    w = b = 0.0
    # your loop here
    return w, b

w, b = gd(x, y, 0.01, 3000)
print(w, b)
```
```python check
assert abs(w + 2) < 0.1 and abs(b - 7) < 0.25, f"Expected w ≈ -2, b ≈ 7, got w={w:.3f}, b={b:.3f}"
```
```python solution
import numpy as np
rng = np.random.default_rng(1)
x = rng.uniform(0, 5, 300)
y = -2 * x + 7 + rng.normal(0, 0.5, 300)

def gd(x, y, lr, steps):
    w = b = 0.0
    for _ in range(steps):
        pred = w * x + b
        w -= lr * -2 * np.mean(x * (y - pred))
        b -= lr * -2 * np.mean(y - pred)
    return w, b

w, b = gd(x, y, 0.01, 3000)
print(w, b)
```

?? Write `numeric_grad(f, x, h=1e-5)` that returns the derivative of `f` at `x` using the **central** difference (f(x + h) − f(x − h)) / 2h.
```python starter
def numeric_grad(f, x, h=1e-5):
    pass
```
```python check
import math
assert abs(numeric_grad(lambda t: t ** 3, 2) - 12) < 1e-4, "d/dx x³ at 2 should be 12"
assert abs(numeric_grad(math.sin, 0) - 1) < 1e-6, "d/dx sin at 0 should be 1"
```
```python solution
def numeric_grad(f, x, h=1e-5):
    return (f(x + h) - f(x - h)) / (2 * h)
```

Q: In gradient descent, we update the weights:
- [ ] In the direction of the gradient
- [x] In the opposite direction of the gradient
- [ ] Randomly
- [ ] Only when the loss increases
> The gradient points uphill; we want to go downhill.

Q: The loss turns into NaN after a few steps. Most likely cause?
- [ ] Too few steps
- [x] Learning rate too high
- [ ] Too much data
- [ ] The model is too simple
> Steps overshoot the minimum and grow each time until they overflow.

Q: Backpropagation is an application of:
- [ ] Bayes' theorem
- [x] The chain rule
- [ ] The central limit theorem
- [ ] Matrix inversion
> Gradients flow backwards through each layer by multiplying local derivatives.

=== 25
## A chart is an argument
Every chart should answer one question, and its **title should state the answer**: "Mumbai rides cost 18% more per km", not "Fare by city".

| You want to show | Use |
|---|---|
| change over time | line chart |
| comparison across categories | bar chart (horizontal if labels are long), sorted |
| distribution | histogram or box plot |
| relationship between two numbers | scatter plot |
| part of a whole | stacked bar (avoid pies with more than 3 slices) |

## Matplotlib anatomy
A **Figure** holds one or more **Axes** (plots). Use the object style: `fig, ax = plt.subplots()`, then call methods on `ax`.

```python
import matplotlib.pyplot as plt
from dsdata import rides
df = rides()
df = df[(df["fare_inr"] > 0) & (df["distance_km"] < 60)].copy()
df["city"] = df["city"].str.strip().str.title().replace({"Bangalore": "Bengaluru"})
per_km = (df["fare_inr"] / df["distance_km"]).groupby(df["city"]).median().sort_values()
fig, ax = plt.subplots(figsize=(7, 3.2))
colors = ["#bbb"] * (len(per_km) - 1) + ["#e8251a"]
ax.barh(per_km.index, per_km.values, color=colors)
for i, v in enumerate(per_km.values):
    ax.text(v + 0.3, i, f"₹{v:.1f}", va="center")
ax.set_title(f"{per_km.index[-1]} has the highest median fare per km", loc="left", weight="bold")
ax.spines[["top", "right", "bottom"]].set_visible(False); ax.set_xticks([])
plt.tight_layout()
```

## Decluttering checklist
1. Title states the finding.
2. Remove top/right spines, heavy gridlines and legends you can replace with direct labels.
3. Sort bars by value.
4. One highlight colour for what matters; grey for the rest.
5. Label units (₹, %, km). Start bar axes at zero.

## Distributions and relationships
```python
import matplotlib.pyplot as plt
from dsdata import rides
df = rides()
df = df[(df["fare_inr"] > 0) & (df["distance_km"] < 60)]
fig, ax = plt.subplots(1, 2, figsize=(11, 3.4))
ax[0].hist(df["fare_inr"], bins=50, color="#333")
ax[0].axvline(df["fare_inr"].median(), color="#e8251a", lw=2)
ax[0].set_title("Fares are right-skewed (red = median)", loc="left")
ax[1].scatter(df["distance_km"], df["fare_inr"], s=3, alpha=.3, color="#333")
ax[1].set_title("Fare rises linearly with distance", loc="left")
ax[1].set_xlabel("km"); ax[1].set_ylabel("₹")
for a in ax: a.spines[["top", "right"]].set_visible(False)
plt.tight_layout()
```

## Time series with a rolling average
```python
import matplotlib.pyplot as plt
import pandas as pd
from dsdata import rides
df = rides()
df["pickup_time"] = pd.to_datetime(df["pickup_time"])
daily = df.set_index("pickup_time").resample("D")["ride_id"].count()
fig, ax = plt.subplots(figsize=(9, 3))
ax.plot(daily.index, daily.values, color="#bbb", lw=1)
ax.plot(daily.index, daily.rolling(7).mean(), color="#e8251a", lw=2.5)
ax.set_title("Daily rides with 7-day average", loc="left", weight="bold")
ax.spines[["top", "right"]].set_visible(False)
plt.tight_layout()
```

?? Build a horizontal bar chart of ride **count by payment method** (lowercase the payment column first), sorted so the biggest bar is on top. Store the Series you plotted in `counts` (sorted ascending, as barh draws bottom-up) and give the axes a title that contains the word "UPI".
```python starter
import matplotlib.pyplot as plt
from dsdata import rides
df = rides()
counts = None
fig, ax = plt.subplots(figsize=(6, 3))
```
```python check
assert list(counts.index) == ["wallet", "card", "cash", "upi"], f"counts index should be ['wallet', 'card', 'cash', 'upi'], got {list(counts.index)}"
assert "UPI" in ax.get_title(loc="left") + ax.get_title(), "Put a title on ax that states the finding and mentions UPI"
assert len(ax.patches) == 4, "Draw the bars with ax.barh"
```
```python solution
import matplotlib.pyplot as plt
from dsdata import rides
df = rides()
counts = df["payment"].str.lower().value_counts().sort_values()
fig, ax = plt.subplots(figsize=(6, 3))
ax.barh(counts.index, counts.values, color=["#bbb"] * 3 + ["#e8251a"])
ax.set_title("UPI is used for over half of all rides", loc="left")
ax.spines[["top", "right"]].set_visible(False)
plt.tight_layout()
```

Q: Best chart to compare average fare across 5 cities?
- [ ] Pie chart
- [x] Sorted bar chart
- [ ] Line chart
- [ ] Scatter plot
> Bars compare categories; sorting makes the ranking instant.

Q: A good chart title is:
- [ ] "Fare by city"
- [x] "Mumbai rides cost 18% more per km than Pune"
- [ ] "Chart 3"
- [ ] "Analysis of fares"
> State the finding so the reader gets it in one second.

Q: Why start a bar chart's axis at zero?
- [x] Bar length encodes value; a cut axis exaggerates differences
- [ ] Matplotlib requires it
- [ ] It looks cleaner
- [ ] So negative values show
> Line charts can zoom; bars can't without misleading.

=== 26
## Project 1: city rides analysis
For the next 4 days you'll build your first portfolio project end to end on the `rides()` data. The brief: **"Where and when are rides most valuable, and what's hurting customer ratings?"**

Today is the most important and least glamorous step: a **reproducible cleaning pipeline**. Real projects spend 60–80% of their time here.

## The rules of a good pipeline
1. Never edit raw data. Read it, transform it, write a new version.
2. One function per step, each documented, each testable.
3. **Log** what each step removed or changed: reviewers trust numbers they can trace.
4. Flag, don't silently delete. Keep a reason column for anything you drop.

```python
import pandas as pd
import numpy as np
from dsdata import rides

def log(df, step, before):
    print(f"{step:<28} rows {before:>5} -> {len(df):>5}")
    return df

def fix_types(df):
    df = df.copy()
    df["pickup_time"] = pd.to_datetime(df["pickup_time"])
    return df

def standardise_text(df):
    df = df.copy()
    df["city"] = df["city"].str.strip().str.title().replace({"Bangalore": "Bengaluru"})
    df["payment"] = df["payment"].str.strip().str.lower()
    return df

def drop_duplicates(df):
    return df.drop_duplicates(subset=df.columns.drop("ride_id")).drop_duplicates("ride_id")

def remove_invalid(df):
    bad = (df["fare_inr"] <= 0) | (df["distance_km"] > 80)
    return df[~bad]

def handle_missing(df):
    df = df.copy()
    df["rating_missing"] = df["driver_rating"].isna()
    df = df.dropna(subset=["fare_inr"])
    return df

def add_features(df):
    df = df.copy()
    df["hour"] = df["pickup_time"].dt.hour
    df["weekday"] = df["pickup_time"].dt.day_name()
    df["is_peak"] = df["hour"].between(8, 10) | df["hour"].between(17, 20)
    df["fare_per_km"] = (df["fare_inr"] / df["distance_km"]).round(2)
    df["speed_kmh"] = (df["distance_km"] / (df["duration_min"] / 60)).round(1)
    return df

def clean(raw):
    df = raw
    for step in [fix_types, standardise_text, drop_duplicates, remove_invalid, handle_missing, add_features]:
        before = len(df)
        df = log(step(df), step.__name__, before)
    return df.reset_index(drop=True)

clean_rides = clean(rides())
print(clean_rides.head(3).T)
```

## The data-quality report
```python
from dsdata import rides
raw = rides()
report = {
    "raw rows": len(raw),
    "exact duplicates": int(raw.duplicated(subset=raw.columns.drop("ride_id")).sum()),
    "non-positive fares": int((raw["fare_inr"] <= 0).sum()),
    "impossible distances (>80 km)": int((raw["distance_km"] > 80).sum()),
    "missing fares": int(raw["fare_inr"].isna().sum()),
    "missing ratings": int(raw["driver_rating"].isna().sum()),
    "non-standard city labels": int((~raw["city"].isin(["Delhi", "Mumbai", "Bengaluru", "Pune", "Hyderabad"])).sum()),
}
for k, v in report.items():
    print(f"{k:<32}{v:>6}")
```

!> Your README will open with this table. It shows a hiring manager you don't trust data blindly.

?? Write `clean(raw)` that returns a cleaned DataFrame where: city is one of the 5 standard names, payment is lowercase, there are no duplicate rides (ignoring ride_id), fares are positive and not missing, distance is at most 80 km, and `pickup_time` is a datetime. Then set `out = clean(rides())`.
```python starter
import pandas as pd
from dsdata import rides

def clean(raw):
    df = raw.copy()
    # your steps here
    return df

out = clean(rides())
print(out.shape)
```
```python check
import pandas as pd
assert set(out["city"].unique()) == {"Delhi", "Mumbai", "Bengaluru", "Pune", "Hyderabad"}, f"cities: {sorted(out['city'].unique())}"
assert set(out["payment"].unique()) == {"upi", "cash", "card", "wallet"}, f"payments: {sorted(out['payment'].unique())}"
assert not out.drop(columns="ride_id").duplicated().any(), "There are still duplicate rides"
assert (out["fare_inr"] > 0).all() and out["fare_inr"].notna().all(), "Fares must be positive and not missing"
assert (out["distance_km"] <= 80).all(), "Remove distances above 80 km"
assert pd.api.types.is_datetime64_any_dtype(out["pickup_time"]), "pickup_time should be a datetime"
assert 2850 < len(out) < 2960, f"{len(out)} rows: you may be dropping too much or too little"
```
```python solution
import pandas as pd
from dsdata import rides

def clean(raw):
    df = raw.copy()
    df["pickup_time"] = pd.to_datetime(df["pickup_time"])
    df["city"] = df["city"].str.strip().str.title().replace({"Bangalore": "Bengaluru"})
    df["payment"] = df["payment"].str.lower()
    df = df.drop_duplicates(subset=df.columns.drop("ride_id"))
    df = df.dropna(subset=["fare_inr"])
    df = df[(df["fare_inr"] > 0) & (df["distance_km"] <= 80)]
    return df.reset_index(drop=True)

out = clean(rides())
print(out.shape)
```

Q: Why flag missing ratings instead of only filling them?
- [ ] Flags use less memory
- [x] Missingness might itself be a signal, e.g. unhappy riders skip ratings
- [ ] Filling is not allowed
- [ ] pandas requires it
> Keep the information before you impute it away.

Q: Why write cleaning as functions instead of one long notebook cell?
- [ ] It runs faster
- [x] Each step is testable, reusable and easy to log
- [ ] Notebooks can't run long code
- [ ] Required by pandas
> A pipeline of small functions is reproducible and reviewable.

=== 27
## From clean data to answers
Answer business questions with evidence. For each one, write: **question → method → result (with a number) → caveat**.

```python
import pandas as pd
from dsdata import rides
df = rides()
df["pickup_time"] = pd.to_datetime(df["pickup_time"])
df["city"] = df["city"].str.strip().str.title().replace({"Bangalore": "Bengaluru"})
df["payment"] = df["payment"].str.lower()
df = df.drop_duplicates(subset=df.columns.drop("ride_id")).dropna(subset=["fare_inr"])
df = df[(df["fare_inr"] > 0) & (df["distance_km"] <= 80)].copy()
df["hour"] = df["pickup_time"].dt.hour
df["is_peak"] = df["hour"].between(8, 10) | df["hour"].between(17, 20)
df["fare_per_km"] = df["fare_inr"] / df["distance_km"]
print("Q1. Which city earns the most per ride and per km?")
print(df.groupby("city").agg(rides=("ride_id", "count"), revenue=("fare_inr", "sum"),
                             median_fare=("fare_inr", "median"), median_per_km=("fare_per_km", "median")).round(1)
        .sort_values("revenue", ascending=False))
```

```python
print("Q2. How much more do peak-hour rides earn?")
g = df.groupby("is_peak")["fare_per_km"].median()
print(g.round(2), f"\nPeak premium: {g[True] / g[False] - 1:.1%} per km")
```

```python
from scipy import stats
print("Q3. Is that difference statistically reliable?")
a = df.loc[df["is_peak"], "fare_per_km"]; b = df.loc[~df["is_peak"], "fare_per_km"]
print(stats.mannwhitneyu(a, b))
```

```python
print("Q4. What relates to low ratings?")
df["slow"] = (df["distance_km"] / (df["duration_min"] / 60)) < 12
r = df.dropna(subset=["driver_rating"])
print(r.groupby("slow")["driver_rating"].agg(["mean", "count"]).round(2))
print(r.groupby("payment")["driver_rating"].mean().round(2))
```

```python
import numpy as np
print("Q5. Bootstrap CI for the peak premium")
rng = np.random.default_rng(0)
pa, pb = a.to_numpy(), b.to_numpy()
boots = [np.median(rng.choice(pa, len(pa))) / np.median(rng.choice(pb, len(pb))) - 1 for _ in range(1500)]
print(f"Peak premium 95% CI: {np.percentile(boots, 2.5):.1%} to {np.percentile(boots, 97.5):.1%}")
```

## Writing each finding
> **Finding 2.** Peak-hour rides (8–10 am, 5–8 pm) earn a median ₹x per km vs ₹y off-peak, a z% premium (95% CI a% to b%, Mann–Whitney p < 0.001). **Caveat:** this is synthetic data covering 6 months; surge rules may differ by city.

!> A caveat isn't weakness, it's credibility. Senior analysts always state what the data can't tell you.

?? Using the cleaned `df` pattern above (rebuild it in your code), compute `peak_share`: the **share of total revenue** that comes from peak-hour rides (a number between 0 and 1).
```python starter
import pandas as pd
from dsdata import rides
df = rides()
# clean, add is_peak, then compute
peak_share = None
print(peak_share)
```
```python check
import pandas as pd
from dsdata import rides
d = rides(); d["pickup_time"] = pd.to_datetime(d["pickup_time"]); d = d.drop_duplicates(subset=d.columns.drop("ride_id")).dropna(subset=["fare_inr"]); d = d[(d.fare_inr > 0) & (d.distance_km <= 80)]
h = d.pickup_time.dt.hour; pk = h.between(8, 10) | h.between(17, 20)
e = d.loc[pk, "fare_inr"].sum() / d["fare_inr"].sum()
assert peak_share is not None and abs(peak_share - e) < 0.003, f"peak_share should be about {e:.3f}, got {peak_share}"
```
```python solution
import pandas as pd
from dsdata import rides
df = rides()
df["pickup_time"] = pd.to_datetime(df["pickup_time"])
df = df.drop_duplicates(subset=df.columns.drop("ride_id")).dropna(subset=["fare_inr"])
df = df[(df["fare_inr"] > 0) & (df["distance_km"] <= 80)].copy()
h = df["pickup_time"].dt.hour
df["is_peak"] = h.between(8, 10) | h.between(17, 20)
peak_share = df.loc[df["is_peak"], "fare_inr"].sum() / df["fare_inr"].sum()
print(peak_share)
```

Q: The best structure for reporting each finding is:
- [ ] Chart only
- [x] Question, method, result with a number, caveat
- [ ] Code and output
- [ ] p-value only
> Decision-makers need the answer, its size and its limits.

Q: Why use Mann–Whitney rather than a t-test for fare per km here?
- [ ] It's more powerful always
- [x] Fare per km is skewed with outliers; a rank test is more robust
- [ ] t-tests need equal sample sizes
- [ ] Mann–Whitney works on categories
> Rank-based tests don't assume normality.

=== 29
## Turning analysis into a story
Your analysis is only as good as how fast a busy reader gets it. Use the **pyramid**: answer first, then the supporting findings, then the detail.

```text
EXECUTIVE SUMMARY (3 sentences)
1. What we found:   Peak rides earn ~25% more per km; Mumbai and Bengaluru drive 50%+ of revenue.
2. Why it matters:  Shifting 10% of drivers to peak slots could add ~₹X lakh/month (estimate).
3. What to do:      Pilot peak incentives in Mumbai; investigate slow rides, linked to lower ratings.

KEY INSIGHTS (each: chart + one-sentence finding + number + caveat)
RECOMMENDATIONS (each: action, expected impact, how to test it)
LIMITATIONS (6 months of data, synthetic, no driver supply data)
APPENDIX (data-quality report, method details)
```

## The README that gets you interviews
Hiring managers skim for 30 seconds. Lead with results.

```text
# City Rides: Where the Money Is
**Result:** Peak-hour rides earn 25% more per km (95% CI 22–28%). Mumbai + Bengaluru = 52% of revenue.
**Recommendation:** Pilot peak-slot driver incentives in Mumbai; projected +₹X lakh/month.

## Data
3,045 raw rides → 2,9xx after cleaning (data-quality table below).
## Method
Cleaning pipeline (clean.py, tested) → groupby analysis → Mann–Whitney + bootstrap CIs.
## Key charts
(3 charts, each titled with its finding)
## Limitations
## How to run
pip install -r requirements.txt && python clean.py && jupyter notebook
```

## Estimate business impact
Always translate findings into money with a simple, transparent model. State the assumptions.

```python
import pandas as pd
from dsdata import rides
df = rides()
df["pickup_time"] = pd.to_datetime(df["pickup_time"])
df = df.drop_duplicates(subset=df.columns.drop("ride_id")).dropna(subset=["fare_inr"])
df = df[(df["fare_inr"] > 0) & (df["distance_km"] <= 80)].copy()
h = df["pickup_time"].dt.hour
df["is_peak"] = h.between(8, 10) | h.between(17, 20)
months = 6
peak_rev_per_ride = df.loc[df["is_peak"], "fare_inr"].mean()
off_rev_per_ride = df.loc[~df["is_peak"], "fare_inr"].mean()
shifted_rides_per_month = 0.10 * (~df["is_peak"]).sum() / months
uplift = shifted_rides_per_month * (peak_rev_per_ride - off_rev_per_ride)
print(f"Assumption: 10% of off-peak rides move to peak.")
print(f"Extra revenue ≈ ₹{uplift:,.0f} per month in this sample (scale by the real fleet size).")
```

## Deploying it
Your report goes live as a **Streamlit** app (free on Streamlit Community Cloud) or a static **Quarto** page on GitHub Pages. A minimal Streamlit app:

```text
# app.py
import streamlit as st, pandas as pd
df = pd.read_parquet("clean_rides.parquet")
st.title("City Rides: Where the Money Is")
city = st.selectbox("City", sorted(df.city.unique()))
st.metric("Median fare per km", f"₹{df[df.city == city].fare_per_km.median():.1f}")
st.bar_chart(df[df.city == city].groupby("hour").fare_inr.sum())
```

Push `app.py`, the data file and `requirements.txt` to GitHub, then on Streamlit Cloud choose the repo. You get a public URL to put in your resume.

?? Write the executive summary as a Python string `summary` of **3 to 5 sentences** that includes at least one percentage (contains "%") and one rupee figure (contains "₹"). The checker only checks the structure; ask the tutor to critique the content.
```python starter
summary = """
"""
```
```python check
import re
s = summary.strip()
n = len([x for x in re.split(r"[.!?]+\s", s) if x.strip()])
assert 3 <= n <= 5, f"Write 3 to 5 sentences; found about {n}"
assert "%" in s and "₹" in s, "Include at least one % and one ₹ figure"
```
```python solution
summary = """Peak-hour rides earn about 25% more per km than off-peak rides, and the gap is statistically reliable.
Mumbai and Bengaluru generate over half of all revenue.
Moving 10% of off-peak supply to peak slots could add roughly ₹1.2 lakh per month in this sample.
We recommend a 4-week peak-incentive pilot in Mumbai, measured with a city-level A/B test."""
```

Q: The first thing in your README should be:
- [ ] Installation instructions
- [ ] The dataset description
- [x] The main result and recommendation
- [ ] Your code structure
> Readers skim; lead with the answer.

Q: An impact estimate should always include:
- [ ] Only the final number
- [x] The assumptions behind it
- [ ] A p-value
- [ ] A machine learning model
> Transparent assumptions let others challenge and trust the number.

=== 30
## Phase 1 checkpoint
This is your gate. Do it in one sitting, timed to **75 minutes**, without looking at earlier lessons. Score yourself honestly: **70% or more** to move on. Below that, spend 2 days on your weakest areas (the tutor can drill you) and retake it.

!> Exam conditions matter. Interviews are timed and you won't have notes. Practise recall, not recognition.

## Part A: Python and pandas

?? Write `revenue_by_city(df)` that takes rides-like data and returns a Series of **total fare by cleaned city name** (strip, title case, Bangalore→Bengaluru), counting only positive fares and dropping exact duplicate rides (ignoring ride_id), sorted descending.
```python starter
import pandas as pd
from dsdata import rides

def revenue_by_city(df):
    pass

print(revenue_by_city(rides()))
```
```python check
from dsdata import rides
d = rides(); d["city"] = d["city"].str.strip().str.title().replace({"Bangalore": "Bengaluru"}); d = d.drop_duplicates(subset=d.columns.drop("ride_id")); e = d[d.fare_inr > 0].groupby("city")["fare_inr"].sum().sort_values(ascending=False)
r = revenue_by_city(rides())
assert list(r.index) == list(e.index), f"Order/index should be {list(e.index)}"
assert (abs(r.values - e.values) < 1).all(), "Totals don't match"
```
```python solution
import pandas as pd
from dsdata import rides

def revenue_by_city(df):
    df = df.copy()
    df["city"] = df["city"].str.strip().str.title().replace({"Bangalore": "Bengaluru"})
    df = df.drop_duplicates(subset=df.columns.drop("ride_id"))
    df = df[df["fare_inr"] > 0]
    return df.groupby("city")["fare_inr"].sum().sort_values(ascending=False)

print(revenue_by_city(rides()))
```

?? Using `churn()`, make `rate_by_plan`: the churn rate (mean of `churned`) per `plan`, rounded to 3 decimals, sorted from highest to lowest.
```python starter
from dsdata import churn
df = churn()
rate_by_plan = None
print(rate_by_plan)
```
```python check
from dsdata import churn
e = churn().groupby("plan")["churned"].mean().round(3).sort_values(ascending=False)
assert list(rate_by_plan.index) == list(e.index) and (abs(rate_by_plan.values - e.values) < 1e-9).all(), f"Expected\n{e}"
```
```python solution
from dsdata import churn
df = churn()
rate_by_plan = df.groupby("plan")["churned"].mean().round(3).sort_values(ascending=False)
print(rate_by_plan)
```

## Part B: SQL

?? For each department, return `dept`, `headcount`, `avg_salary` (rounded to 0) and the **name of its highest-paid employee** as `top_earner`. Sort by avg_salary descending.
```sql starter
SELECT dept, COUNT(*) AS headcount
FROM employees
GROUP BY dept;
```
```sql solution
WITH r AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC) AS rn FROM employees
)
SELECT e.dept, COUNT(*) AS headcount, ROUND(AVG(e.salary), 0) AS avg_salary,
       MAX(CASE WHEN r.rn = 1 THEN r.name END) AS top_earner
FROM employees e
JOIN r ON r.id = e.id
GROUP BY e.dept
ORDER BY avg_salary DESC;
```

?? Monthly active buyers: for each month (YYYY-MM) return `month`, `buyers` (distinct users who ordered) and `new_buyers` (users whose **first ever** order was that month). Order by month.
```sql starter
SELECT strftime('%Y-%m', order_date) AS month
FROM orders;
```
```sql solution
WITH f AS (SELECT user_id, strftime('%Y-%m', MIN(order_date)) AS first_month FROM orders GROUP BY user_id),
m AS (SELECT DISTINCT user_id, strftime('%Y-%m', order_date) AS month FROM orders)
SELECT m.month, COUNT(*) AS buyers, SUM(CASE WHEN f.first_month = m.month THEN 1 ELSE 0 END) AS new_buyers
FROM m JOIN f ON f.user_id = m.user_id
GROUP BY m.month
ORDER BY m.month;
```

## Part C: Statistics

?? Using `ab_test()`, compute the conversion rate per group, the absolute difference `diff` (variant minus control) and the two-sided p-value `p` from `proportions_ztest`. Set `decision` to "ship" if p < 0.05 and diff > 0, otherwise "keep testing".
```python starter
from statsmodels.stats.proportion import proportions_ztest
from dsdata import ab_test
df = ab_test()
diff = p = decision = None
```
```python check
from statsmodels.stats.proportion import proportions_ztest
from dsdata import ab_test
d = ab_test(); g = d.groupby("group")["converted"].agg(["sum", "count"]); r = g["sum"] / g["count"]
e_diff = r["variant"] - r["control"]; e_p = proportions_ztest(g["sum"], g["count"])[1]
assert abs(diff - e_diff) < 1e-9, f"diff should be {e_diff:.4f}"
assert abs(p - e_p) < 1e-9, f"p should be {e_p:.4f}"
assert decision == ("ship" if (e_p < .05 and e_diff > 0) else "keep testing"), "decision doesn't follow the rule"
```
```python solution
from statsmodels.stats.proportion import proportions_ztest
from dsdata import ab_test
df = ab_test()
g = df.groupby("group")["converted"].agg(["sum", "count"])
rate = g["sum"] / g["count"]
diff = rate["variant"] - rate["control"]
z, p = proportions_ztest(g["sum"], g["count"])
decision = "ship" if (p < 0.05 and diff > 0) else "keep testing"
print(rate, diff, p, decision)
```

## Part D: Concepts

Q: A metric's mean is far above its median. You should report:
- [ ] Only the mean
- [x] The median, plus a high percentile like P90
- [ ] The mode
- [ ] The standard deviation
> Skewed metrics need robust summaries.

Q: Which SQL clause can filter on COUNT(*)?
- [ ] WHERE
- [x] HAVING
- [ ] ORDER BY
- [ ] LIMIT
> HAVING runs after grouping.

Q: Users LEFT JOIN orders; you COUNT(*) per user. A user with no orders shows:
- [ ] 0
- [x] 1
- [ ] NULL
- [ ] They're dropped
> The NULL-filled row still counts as a row. Use COUNT(o.order_id).

Q: To halve the standard error of a mean you need:
- [ ] 2× the sample
- [x] 4× the sample
- [ ] 8× the sample
- [ ] √2× the sample
> SE ∝ 1/√n.

Q: The p-value is:
- [ ] P(H0 is true)
- [x] P(data at least this extreme | H0 is true)
- [ ] P(H1 is true)
- [ ] The effect size
> The most common interview trap in statistics.

Q: X is 1000×20, w has 20 weights. X @ w is:
- [x] 1000 predictions
- [ ] 20 predictions
- [ ] a 20×20 matrix
- [ ] an error
> One prediction per row.

Q: The first principal component is:
- [ ] The feature with the largest values
- [x] The direction of maximum variance in the data
- [ ] The label column
- [ ] Always the first column
> A new axis, a weighted mix of features.

Q: Your loss becomes NaN in gradient descent. First fix:
- [ ] More steps
- [x] Lower the learning rate
- [ ] More data
- [ ] Remove the intercept
> Overshooting makes updates explode.

## Scoring
Count exercises passed (5) and quiz questions right (8): **13 points**. 9 or more = pass. Then write your Phase 1 retrospective post: what you built, what was hardest, and one chart from Project 1.
