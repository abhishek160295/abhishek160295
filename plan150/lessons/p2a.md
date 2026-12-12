=== 31
## What a model actually is
A machine learning model is a **function learned from examples**. You show it many rows where you know the answer (the **label** or **target**), it finds a pattern linking the inputs (**features**) to the answer, and then it predicts the answer for new rows.

| Term | Plain words | Churn example |
|---|---|---|
| features (X) | the input columns | tenure, plan, monthly charge, support calls |
| target (y) | the column to predict | churned: 1 or 0 |
| training | finding the pattern | `model.fit(X_train, y_train)` |
| prediction | applying it to new rows | `model.predict(X_new)` |

## Never test on what you trained on
A student who memorises last year's paper scores 100% on it and fails the real exam. Models do the same. So we always hold back data the model never sees during training: the **test set**.

```python
from sklearn.model_selection import train_test_split
from dsdata import churn

df = churn()
X = df[["tenure_months", "monthly_charge", "support_calls_90d", "late_payments_6m"]]
y = df["churned"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=0, stratify=y)
print("train:", X_train.shape, " test:", X_test.shape)
print(f"churn rate  train {y_train.mean():.3f}   test {y_test.mean():.3f}  (stratify keeps them equal)")
```

## Always start with a baseline
A baseline is the score of the dumbest sensible approach. If your model can't beat it, the model is useless, however clever it is.

```python
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from dsdata import churn

df = churn()
X = df[["tenure_months", "monthly_charge", "support_calls_90d", "late_payments_6m"]]
y = df["churned"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=0, stratify=y)
base = DummyClassifier(strategy="most_frequent").fit(X_train, y_train)
model = LogisticRegression(max_iter=1000).fit(X_train, y_train)
print(f"baseline accuracy (always say 'no churn'): {base.score(X_test, y_test):.3f}")
print(f"logistic regression accuracy:             {model.score(X_test, y_test):.3f}")
```

!> Accuracy can mislead when one class is rare: "nobody churns" is right most of the time and useless. Day 34 covers better metrics.

## Underfitting and overfitting
A model that's too simple misses the pattern (**underfits**: bad on train and test). A model that's too flexible memorises noise (**overfits**: great on train, worse on test). Watch it happen as a decision tree gets deeper:

```python
import matplotlib.pyplot as plt
from sklearn.tree import DecisionTreeClassifier
from sklearn.model_selection import train_test_split
from dsdata import churn

df = churn()
X = df[["tenure_months", "monthly_charge", "support_calls_90d", "late_payments_6m", "data_gb_month"]].fillna(0)
y = df["churned"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=0, stratify=y)
depths = range(1, 16)
tr, te = [], []
for d in depths:
    m = DecisionTreeClassifier(max_depth=d, random_state=0).fit(X_train, y_train)
    tr.append(m.score(X_train, y_train)); te.append(m.score(X_test, y_test))
fig, ax = plt.subplots(figsize=(7, 3.2))
ax.plot(depths, tr, label="train", color="#999"); ax.plot(depths, te, label="test", color="#e8251a", lw=2.5)
ax.set_xlabel("tree depth"); ax.set_ylabel("accuracy"); ax.legend()
ax.set_title("Deeper trees memorise the training set; test accuracy stops improving", loc="left")
plt.tight_layout()
```

## Three splits, not two
If you try 50 settings and pick the best by test score, the test set has quietly become part of training. Professionals use three parts: **train** (fit), **validation** (choose settings), **test** (report once, at the end). Cross-validation (Day 36) is the efficient version of the validation set.

?? Split `churn()` 80/20 with `random_state=0` and `stratify=y` using the four features shown. Fit a `DummyClassifier(strategy="most_frequent")` and store its **test** accuracy in `baseline`. Then fit `LogisticRegression(max_iter=1000)` and store its test accuracy in `model_acc`.
```python starter
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from dsdata import churn
df = churn()
X = df[["tenure_months", "monthly_charge", "support_calls_90d", "late_payments_6m"]]
y = df["churned"]
baseline = None
model_acc = None
```
```python check
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from dsdata import churn
_d = churn(); _X = _d[["tenure_months", "monthly_charge", "support_calls_90d", "late_payments_6m"]]; _y = _d["churned"]
_a, _b, _c, _e = train_test_split(_X, _y, test_size=0.2, random_state=0, stratify=_y)
assert baseline is not None and abs(baseline - (1 - _e.mean())) < 1e-9, f"baseline should be {1 - _e.mean():.4f}"
assert model_acc is not None and abs(model_acc - LogisticRegression(max_iter=1000).fit(_a, _c).score(_b, _e)) < 1e-6, "model_acc doesn't match"
```
```python solution
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from dsdata import churn
df = churn()
X = df[["tenure_months", "monthly_charge", "support_calls_90d", "late_payments_6m"]]
y = df["churned"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=0, stratify=y)
baseline = DummyClassifier(strategy="most_frequent").fit(X_train, y_train).score(X_test, y_test)
model_acc = LogisticRegression(max_iter=1000).fit(X_train, y_train).score(X_test, y_test)
print(baseline, model_acc)
```

?? Using the tree example's data and split, find `best_depth`: the `max_depth` from 1 to 15 with the highest **test** accuracy (use `random_state=0` in the tree). Also store `gap`: train accuracy minus test accuracy at depth 15.
```python starter
from sklearn.tree import DecisionTreeClassifier
from sklearn.model_selection import train_test_split
from dsdata import churn
df = churn()
X = df[["tenure_months", "monthly_charge", "support_calls_90d", "late_payments_6m", "data_gb_month"]].fillna(0)
y = df["churned"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=0, stratify=y)
best_depth = None
gap = None
```
```python check
from sklearn.tree import DecisionTreeClassifier
_s = {d: DecisionTreeClassifier(max_depth=d, random_state=0).fit(X_train, y_train) for d in range(1, 16)}
_t = {d: m.score(X_test, y_test) for d, m in _s.items()}
_b = max(_t, key=_t.get)
assert best_depth == _b, f"best_depth should be {_b}"
assert gap is not None and abs(gap - (_s[15].score(X_train, y_train) - _t[15])) < 1e-9, "gap = train accuracy minus test accuracy at depth 15"
```
```python solution
from sklearn.tree import DecisionTreeClassifier
from sklearn.model_selection import train_test_split
from dsdata import churn
df = churn()
X = df[["tenure_months", "monthly_charge", "support_calls_90d", "late_payments_6m", "data_gb_month"]].fillna(0)
y = df["churned"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=0, stratify=y)
scores = {}
for d in range(1, 16):
    m = DecisionTreeClassifier(max_depth=d, random_state=0).fit(X_train, y_train)
    scores[d] = (m.score(X_train, y_train), m.score(X_test, y_test))
best_depth = max(scores, key=lambda d: scores[d][1])
gap = scores[15][0] - scores[15][1]
print(best_depth, gap)
```

Q: A model scores 99% on training data and 71% on test data. This is:
- [ ] Underfitting
- [x] Overfitting
- [ ] A good model
- [ ] Data leakage
> A big train-test gap means the model memorised the training data.

Q: Why use `stratify=y` when splitting?
- [ ] It makes training faster
- [x] It keeps the share of each class the same in train and test
- [ ] It removes outliers
- [ ] It shuffles the columns
> With imbalanced targets a random split can give a test set with an unusual churn rate.

Q: Why must you not choose model settings using the test set?
- [x] The test score stops being an honest estimate of performance on new data
- [ ] The test set is too small
- [ ] sklearn doesn't allow it
- [ ] It causes underfitting
> Use a validation set or cross-validation to choose; touch the test set once.

=== 32
## Linear regression as a model
Linear regression predicts a number as a weighted sum of features. Day 20 used it to **explain**; here we use it to **predict**, so what matters is error on new data.

```python
import numpy as np
from sklearn.datasets import load_diabetes
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error

X, y = load_diabetes(return_X_y=True, as_frame=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=1)
lr = LinearRegression().fit(X_train, y_train)
print("features:", list(X.columns))
print(f"test R²: {lr.score(X_test, y_test):.3f}   test MAE: {mean_absolute_error(y_test, lr.predict(X_test)):.1f}")
```

## Scaling: put features on the same ruler
Many models (regularised regression, KNN, SVM, neural nets, PCA) compare feature values directly, so a feature in rupees would dominate one in years. **StandardScaler** subtracts each column's mean and divides by its standard deviation, so every feature has mean 0 and SD 1. Fit the scaler on the **training data only**, inside a Pipeline (Day 37 explains why).

```python
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import Ridge
from sklearn.datasets import load_diabetes
from sklearn.model_selection import train_test_split
X, y = load_diabetes(return_X_y=True, as_frame=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=1)
model = make_pipeline(StandardScaler(), Ridge(alpha=1.0)).fit(X_train, y_train)
print(f"Ridge test R²: {model.score(X_test, y_test):.3f}")
```

## Regularisation: a penalty for complexity
Plain least squares chooses weights that fit the training data as tightly as possible, which overfits when there are many features or correlated features. Regularisation adds a **penalty on large weights**:

| Model | Penalty | Effect |
|---|---|---|
| Ridge (L2) | sum of squared weights | shrinks all weights smoothly; handles correlated features |
| Lasso (L1) | sum of absolute weights | pushes some weights to exactly 0: automatic feature selection |
| ElasticNet | a mix of both | selection plus stability with correlated features |

`alpha` sets the strength: 0 means plain regression; larger means simpler.

```python
import numpy as np
import matplotlib.pyplot as plt
from sklearn.linear_model import Lasso
from sklearn.preprocessing import StandardScaler
from sklearn.datasets import load_diabetes
X, y = load_diabetes(return_X_y=True, as_frame=True)
Xs = StandardScaler().fit_transform(X)
alphas = np.logspace(-2, 1.5, 40)
coefs = np.array([Lasso(alpha=a, max_iter=10000).fit(Xs, y).coef_ for a in alphas])
fig, ax = plt.subplots(figsize=(7.5, 3.6))
for j, name in enumerate(X.columns):
    ax.plot(alphas, coefs[:, j], label=name)
ax.set_xscale("log"); ax.axhline(0, color="#999", lw=.8)
ax.set_xlabel("alpha (penalty strength)"); ax.set_ylabel("coefficient")
ax.set_title("Lasso path: as alpha grows, coefficients drop to zero one by one", loc="left")
ax.legend(fontsize=7, ncol=2); plt.tight_layout()
```

## Polynomial features: when curves need fitting
A straight line can't fit a curve, but you can add squared and interaction terms as new features and still use a linear model. Too high a degree overfits badly, which is exactly when regularisation earns its keep.

```python
import numpy as np
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures, StandardScaler
from sklearn.linear_model import LinearRegression, Ridge
rng = np.random.default_rng(0)
x = rng.uniform(-3, 3, 60).reshape(-1, 1)
y = np.sin(x).ravel() + rng.normal(0, .25, 60)
xt = np.linspace(-3, 3, 200).reshape(-1, 1); yt = np.sin(xt).ravel()
for name, reg in [("no penalty", LinearRegression()), ("ridge α=1", Ridge(alpha=1))]:
    m = make_pipeline(PolynomialFeatures(15), StandardScaler(), reg).fit(x, y)
    print(f"degree 15, {name:<10}  error on fresh points: {np.mean((m.predict(xt) - yt) ** 2):.3f}")
```

?? Scale the diabetes features and fit `Lasso(alpha=1.0, max_iter=10000)` on **all** rows. Store the number of coefficients that are exactly zero in `n_zero`, and the names of the features that **survive** (non-zero) as a list in `kept`.
```python starter
from sklearn.linear_model import Lasso
from sklearn.preprocessing import StandardScaler
from sklearn.datasets import load_diabetes
X, y = load_diabetes(return_X_y=True, as_frame=True)
n_zero = None
kept = None
```
```python check
from sklearn.linear_model import Lasso
from sklearn.preprocessing import StandardScaler
from sklearn.datasets import load_diabetes
_X, _y = load_diabetes(return_X_y=True, as_frame=True)
_c = Lasso(alpha=1.0, max_iter=10000).fit(StandardScaler().fit_transform(_X), _y).coef_
assert n_zero == int((_c == 0).sum()), f"n_zero should be {int((_c == 0).sum())}"
assert sorted(kept) == sorted(_X.columns[_c != 0]), "kept should list the features with non-zero coefficients"
```
```python solution
from sklearn.linear_model import Lasso
from sklearn.preprocessing import StandardScaler
from sklearn.datasets import load_diabetes
X, y = load_diabetes(return_X_y=True, as_frame=True)
coef = Lasso(alpha=1.0, max_iter=10000).fit(StandardScaler().fit_transform(X), y).coef_
n_zero = int((coef == 0).sum())
kept = list(X.columns[coef != 0])
print(n_zero, kept)
```

?? On the diabetes train/test split (`test_size=0.25, random_state=1`), try Ridge with `alpha` in `[0.01, 0.1, 1, 10, 100, 1000]` inside `make_pipeline(StandardScaler(), Ridge(alpha=a))`. Store the alpha with the best **test** R² in `best_alpha`. (In real work you'd pick it by cross-validation, coming on Day 36.)
```python starter
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import Ridge
from sklearn.datasets import load_diabetes
from sklearn.model_selection import train_test_split
X, y = load_diabetes(return_X_y=True, as_frame=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=1)
best_alpha = None
```
```python check
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import Ridge
_r = {a: make_pipeline(StandardScaler(), Ridge(alpha=a)).fit(X_train, y_train).score(X_test, y_test) for a in [0.01, 0.1, 1, 10, 100, 1000]}
assert best_alpha == max(_r, key=_r.get), f"best_alpha should be {max(_r, key=_r.get)}"
```
```python solution
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import Ridge
from sklearn.datasets import load_diabetes
from sklearn.model_selection import train_test_split
X, y = load_diabetes(return_X_y=True, as_frame=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=1)
scores = {a: make_pipeline(StandardScaler(), Ridge(alpha=a)).fit(X_train, y_train).score(X_test, y_test)
          for a in [0.01, 0.1, 1, 10, 100, 1000]}
best_alpha = max(scores, key=scores.get)
print(scores, best_alpha)
```

Q: Which regulariser can set coefficients to exactly zero?
- [ ] Ridge
- [x] Lasso
- [ ] Neither
- [ ] StandardScaler
> The L1 penalty's corners make exact zeros likely: built-in feature selection.

Q: Why scale features before Ridge or Lasso?
- [ ] To make the model train faster only
- [x] The penalty treats all coefficients equally, so their size must be comparable
- [ ] Scaling removes outliers
- [ ] sklearn requires it
> A feature in rupees gets a tiny coefficient and is barely penalised; one in thousands is penalised heavily.

Q: Increasing alpha in Ridge makes the model:
- [x] Simpler, with smaller coefficients
- [ ] More complex
- [ ] Use fewer rows
- [ ] Nonlinear
> More penalty, more shrinkage, less variance, more bias.

=== 33
## From a line to a probability
For yes/no targets (churn, default, fraud), we want a **probability** between 0 and 1. Logistic regression computes a weighted sum like linear regression, then squashes it with the **sigmoid** function:

```python
import numpy as np
import matplotlib.pyplot as plt
z = np.linspace(-8, 8, 200)
fig, ax = plt.subplots(figsize=(6.5, 3))
ax.plot(z, 1 / (1 + np.exp(-z)), color="#e8251a", lw=2.5)
ax.axhline(.5, color="#999", lw=.8, ls="--"); ax.axvline(0, color="#999", lw=.8)
ax.set_xlabel("z = w·x + b  (the score)"); ax.set_ylabel("probability")
ax.set_title("Sigmoid: any score becomes a probability between 0 and 1", loc="left")
plt.tight_layout()
```

## Odds and log-odds: reading the coefficients
Odds = p / (1 − p). A 20% churn probability is odds of 0.25 ("1 to 4"). Logistic regression is linear in the **log-odds**, so each coefficient means: **one unit more of this feature multiplies the odds by e^coefficient**.

```python
import numpy as np
from sklearn.linear_model import LogisticRegression
from dsdata import churn
df = churn()
X = df[["support_calls_90d", "late_payments_6m", "tenure_months"]]
m = LogisticRegression(max_iter=1000).fit(X, df["churned"])
for name, c in zip(X.columns, m.coef_[0]):
    print(f"{name:<20} coef {c:+.3f}   odds × {np.exp(c):.2f} per unit")
```

## Log-loss: how wrong is a probability?
Accuracy only checks the final yes/no. **Log-loss** (binary cross-entropy) punishes confident wrong answers heavily:

```python
import numpy as np
def log_loss(y, p):
    p = np.clip(p, 1e-15, 1 - 1e-15)
    return -np.mean(y * np.log(p) + (1 - y) * np.log(1 - p))
for p in [0.9, 0.6, 0.1, 0.01]:
    print(f"true answer 1, predicted {p:>4}: loss {log_loss(np.array([1]), np.array([p])):.3f}")
```

## Training it with gradient descent
The gradient of log-loss with respect to the weights has a beautifully simple form: **Xᵀ(p − y) / n**, the features times the prediction errors. That's the same shape as linear regression's gradient.

```python
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from dsdata import churn
df = churn()
X = StandardScaler().fit_transform(df[["support_calls_90d", "late_payments_6m", "tenure_months"]])
y = df["churned"].to_numpy()
Xb = np.column_stack([np.ones(len(X)), X])
w = np.zeros(Xb.shape[1])
for step in range(3000):
    p = 1 / (1 + np.exp(-Xb @ w))
    w -= 0.5 * Xb.T @ (p - y) / len(y)
sk = LogisticRegression(C=1e9, max_iter=5000).fit(X, y)
print("from scratch:", w.round(3))
print("sklearn:     ", np.r_[sk.intercept_, sk.coef_[0]].round(3))
```

## The decision threshold
`predict` uses 0.5 by default, but the right threshold depends on costs. If missing a churner costs ₹2,000 and a retention offer costs ₹200, you should act at a much lower probability. Day 34 makes this precise.

?? Write `sigmoid(z)` and `log_loss(y, p)` (clip p to [1e-15, 1 − 1e-15] first). Both must work on NumPy arrays.
```python starter
import numpy as np
def sigmoid(z):
    pass
def log_loss(y, p):
    pass
```
```python check
import numpy as np
from sklearn.metrics import log_loss as _ll
assert abs(sigmoid(0) - 0.5) < 1e-12 and abs(sigmoid(np.array([2.0]))[0] - 0.8807970779778823) < 1e-9, "sigmoid(0) should be 0.5"
_y = np.array([1, 0, 1, 1, 0]); _p = np.array([.9, .2, .6, .99, .4])
assert abs(log_loss(_y, _p) - _ll(_y, _p)) < 1e-9, "log_loss doesn't match sklearn"
assert np.isfinite(log_loss(np.array([1]), np.array([0.0]))), "clip p so log(0) never happens"
```
```python solution
import numpy as np
def sigmoid(z):
    return 1 / (1 + np.exp(-z))
def log_loss(y, p):
    p = np.clip(p, 1e-15, 1 - 1e-15)
    return -np.mean(y * np.log(p) + (1 - y) * np.log(1 - p))
```

?? Implement `fit_logistic(X, y, lr=0.5, steps=3000)` that adds an intercept column, runs gradient descent on log-loss from zeros, and returns the weights (intercept first). Then fit it on the standardised features in the starter and store the result in `w`. It should match sklearn's unpenalised fit.
```python starter
import numpy as np
from sklearn.preprocessing import StandardScaler
from dsdata import churn
df = churn()
X = StandardScaler().fit_transform(df[["support_calls_90d", "late_payments_6m", "tenure_months", "monthly_charge"]])
y = df["churned"].to_numpy()

def fit_logistic(X, y, lr=0.5, steps=3000):
    pass

w = fit_logistic(X, y)
```
```python check
import numpy as np
from sklearn.linear_model import LogisticRegression
_s = LogisticRegression(C=1e9, max_iter=5000).fit(X, y)
assert w is not None and np.allclose(w, np.r_[_s.intercept_, _s.coef_[0]], atol=0.02), f"Expected about {np.r_[_s.intercept_, _s.coef_[0]].round(3)}"
```
```python solution
import numpy as np
from sklearn.preprocessing import StandardScaler
from dsdata import churn
df = churn()
X = StandardScaler().fit_transform(df[["support_calls_90d", "late_payments_6m", "tenure_months", "monthly_charge"]])
y = df["churned"].to_numpy()

def fit_logistic(X, y, lr=0.5, steps=3000):
    Xb = np.column_stack([np.ones(len(X)), X])
    w = np.zeros(Xb.shape[1])
    for _ in range(steps):
        p = 1 / (1 + np.exp(-Xb @ w))
        w -= lr * Xb.T @ (p - y) / len(y)
    return w

w = fit_logistic(X, y)
print(w)
```

Q: A coefficient of 0.69 on support_calls means each extra call:
- [ ] Adds 0.69 to the probability
- [x] Roughly doubles the odds of churn (e^0.69 ≈ 2)
- [ ] Adds 69% to the probability
- [ ] Has no interpretation
> Coefficients act on log-odds; exponentiate to get the odds multiplier.

Q: Why is log-loss preferred over accuracy for training?
- [ ] It's easier to explain
- [x] It's smooth and rewards well-calibrated probabilities, punishing confident mistakes
- [ ] It's always smaller
- [ ] Accuracy can't be computed
> Gradient descent needs a smooth loss; accuracy jumps in steps.

Q: The sigmoid of 0 is:
- [ ] 0
- [x] 0.5
- [ ] 1
- [ ] undefined
> A score of zero means even odds.

=== 34
## The confusion matrix
Every yes/no prediction lands in one of four boxes. Every classification metric is built from them.

| | predicted yes | predicted no |
|---|---|---|
| **actually yes** | true positive (TP) | false negative (FN): missed |
| **actually no** | false positive (FP): false alarm | true negative (TN) |

```python
import numpy as np
from sklearn.metrics import confusion_matrix, precision_score, recall_score, f1_score
y_true = np.array([1, 1, 1, 1, 0, 0, 0, 0, 0, 0])
y_pred = np.array([1, 1, 0, 0, 1, 0, 0, 0, 0, 0])
tn, fp, fn, tp = confusion_matrix(y_true, y_pred).ravel()
print(f"TP={tp} FP={fp} FN={fn} TN={tn}")
print(f"precision = TP/(TP+FP) = {tp / (tp + fp):.2f}   sklearn {precision_score(y_true, y_pred):.2f}")
print(f"recall    = TP/(TP+FN) = {tp / (tp + fn):.2f}   sklearn {recall_score(y_true, y_pred):.2f}")
print(f"F1 = harmonic mean     = {f1_score(y_true, y_pred):.2f}")
```

- **Precision**: of everyone we flagged, how many were real? (Cost of false alarms.)
- **Recall** (sensitivity): of all real cases, how many did we catch? (Cost of misses.)
- **F1**: a single balance of the two.

## Threshold-free metrics: ROC-AUC and PR-AUC
Moving the threshold trades precision against recall. **ROC-AUC** measures ranking quality across all thresholds: the probability that a random positive gets a higher score than a random negative (0.5 = random, 1 = perfect). With rare positives, **PR-AUC** (average precision) is more informative, because ROC-AUC can look great while precision is poor.

```python
import matplotlib.pyplot as plt
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import roc_auc_score, average_precision_score, RocCurveDisplay, PrecisionRecallDisplay
from dsdata import churn
df = churn()
X = df[["tenure_months", "monthly_charge", "support_calls_90d", "late_payments_6m"]]; y = df["churned"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)
p = LogisticRegression(max_iter=1000).fit(X_train, y_train).predict_proba(X_test)[:, 1]
print(f"ROC-AUC {roc_auc_score(y_test, p):.3f}   PR-AUC {average_precision_score(y_test, p):.3f}   (PR baseline = churn rate {y_test.mean():.3f})")
fig, ax = plt.subplots(1, 2, figsize=(9, 3.6))
RocCurveDisplay.from_predictions(y_test, p, ax=ax[0]); ax[0].plot([0, 1], [0, 1], "--", color="#999")
PrecisionRecallDisplay.from_predictions(y_test, p, ax=ax[1])
ax[0].set_title("ROC curve", loc="left"); ax[1].set_title("Precision-recall curve", loc="left"); plt.tight_layout()
```

## Choose the threshold from business costs
Suppose a missed churner (FN) loses ₹2,000 of future revenue and a retention offer to a non-churner (FP) wastes ₹200. Total cost = 2000·FN + 200·FP. Find the threshold that minimises it:

```python
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from dsdata import churn
df = churn()
X = df[["tenure_months", "monthly_charge", "support_calls_90d", "late_payments_6m"]]; y = df["churned"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)
p = LogisticRegression(max_iter=1000).fit(X_train, y_train).predict_proba(X_test)[:, 1]
yt = y_test.to_numpy()
for t in [0.1, 0.2, 0.3, 0.5, 0.7]:
    pred = p >= t
    fn = ((yt == 1) & ~pred).sum(); fp = ((yt == 0) & pred).sum()
    print(f"threshold {t:.1f}: missed {fn:4d}, false alarms {fp:4d}, cost ₹{2000 * fn + 200 * fp:,}")
```

## Regression metrics
| Metric | Formula in words | Use when |
|---|---|---|
| MAE | average absolute error | errors cost linearly; robust to outliers |
| RMSE | square root of average squared error | big errors are especially bad |
| MAPE | average percentage error | relative error matters (but breaks near 0) |
| R² | share of variance explained | comparing to the "predict the mean" baseline |

```python
import numpy as np
y = np.array([100, 200, 300, 400, 1000.]); yhat = np.array([110, 190, 330, 380, 700.])
err = y - yhat
print(f"MAE {np.mean(np.abs(err)):.1f}  RMSE {np.sqrt(np.mean(err ** 2)):.1f}  MAPE {np.mean(np.abs(err / y)) * 100:.1f}%")
```

?? Without sklearn's metric functions, compute `precision`, `recall` and `f1` for `y_true` and `y_pred` below.
```python starter
import numpy as np
y_true = np.array([1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 0])
y_pred = np.array([1, 0, 0, 1, 1, 1, 0, 0, 0, 1, 1, 0])
precision = recall = f1 = None
```
```python check
from sklearn.metrics import precision_score, recall_score, f1_score
assert abs(precision - precision_score(y_true, y_pred)) < 1e-9, "precision = TP / (TP + FP)"
assert abs(recall - recall_score(y_true, y_pred)) < 1e-9, "recall = TP / (TP + FN)"
assert abs(f1 - f1_score(y_true, y_pred)) < 1e-9, "f1 = 2PR / (P + R)"
```
```python solution
import numpy as np
y_true = np.array([1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 0])
y_pred = np.array([1, 0, 0, 1, 1, 1, 0, 0, 0, 1, 1, 0])
tp = ((y_true == 1) & (y_pred == 1)).sum()
fp = ((y_true == 0) & (y_pred == 1)).sum()
fn = ((y_true == 1) & (y_pred == 0)).sum()
precision = tp / (tp + fp); recall = tp / (tp + fn)
f1 = 2 * precision * recall / (precision + recall)
print(precision, recall, f1)
```

?? Using the cost example's model and test set, search thresholds `np.arange(0.05, 0.96, 0.01)` and store the one with the lowest total cost (₹2,000 per missed churner, ₹200 per false alarm) in `best_t`, and that cost in `best_cost`.
```python starter
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from dsdata import churn
df = churn()
X = df[["tenure_months", "monthly_charge", "support_calls_90d", "late_payments_6m"]]; y = df["churned"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)
p = LogisticRegression(max_iter=1000).fit(X_train, y_train).predict_proba(X_test)[:, 1]
yt = y_test.to_numpy()
best_t = best_cost = None
```
```python check
import numpy as np
_c = {round(t, 2): 2000 * ((yt == 1) & (p < t)).sum() + 200 * ((yt == 0) & (p >= t)).sum() for t in np.arange(0.05, 0.96, 0.01)}
_b = min(_c, key=_c.get)
assert best_cost is not None and best_cost == _c[_b], f"best_cost should be {_c[_b]}"
assert best_t is not None and abs(best_t - _b) < 0.006, f"best_t should be about {_b}"
```
```python solution
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from dsdata import churn
df = churn()
X = df[["tenure_months", "monthly_charge", "support_calls_90d", "late_payments_6m"]]; y = df["churned"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)
p = LogisticRegression(max_iter=1000).fit(X_train, y_train).predict_proba(X_test)[:, 1]
yt = y_test.to_numpy()
costs = {}
for t in np.arange(0.05, 0.96, 0.01):
    pred = p >= t
    costs[round(t, 2)] = 2000 * ((yt == 1) & ~pred).sum() + 200 * ((yt == 0) & pred).sum()
best_t = min(costs, key=costs.get); best_cost = costs[best_t]
print(best_t, best_cost)
```

Q: A fraud model flags 100 transactions; 20 are real fraud. Its precision is:
- [x] 20%
- [ ] 80%
- [ ] 100%
- [ ] Can't tell without recall
> Precision = TP / everything flagged.

Q: For a cancer screening test, which metric matters most?
- [ ] Precision
- [x] Recall
- [ ] Accuracy
- [ ] R²
> Missing a real case is far worse than a false alarm that leads to a follow-up test.

Q: With 1% positives, which is more informative?
- [ ] ROC-AUC
- [x] PR-AUC
- [ ] Accuracy
- [ ] MAE
> ROC-AUC can stay high while precision is poor; PR-AUC exposes it.

Q: RMSE is much larger than MAE. This means:
- [ ] The model is biased
- [x] There are some large errors
- [ ] The model is perfect
- [ ] The data is categorical
> Squaring magnifies big errors.
