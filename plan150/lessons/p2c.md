=== 43
## Three classic models, three different ideas
| Model | Idea in plain words | Strength | Weakness |
|---|---|---|---|
| K-nearest neighbours | "You're like the people closest to you": predict the majority of the k most similar rows | no training, intuitive | slow on big data; needs scaling; struggles with many features |
| Naive Bayes | combine each feature's evidence independently using Bayes' rule | very fast; great for text | the independence assumption is rarely true |
| Support vector machine | draw the boundary with the widest possible margin between classes | strong on small, high-dimensional data | slow beyond ~50k rows; needs scaling and tuning |

## KNN and why scaling matters
KNN measures distance. If one column is income in rupees (tens of thousands) and another is age (tens), income dominates the distance completely.

```python
from sklearn.datasets import load_breast_cancer
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import cross_val_score
X, y = load_breast_cancer(return_X_y=True)
print(f"KNN without scaling: {cross_val_score(KNeighborsClassifier(5), X, y, cv=5).mean():.3f}")
print(f"KNN with scaling:    {cross_val_score(make_pipeline(StandardScaler(), KNeighborsClassifier(5)), X, y, cv=5).mean():.3f}")
```

## Naive Bayes in one line of maths
Bayes' rule (Day 16) turns "how likely is this evidence if the email is spam?" into "how likely is spam given this evidence?". Naive Bayes multiplies the evidence from each feature as if they were independent:

$$ P(class | x1, x2, ...) ∝ P(class) × P(x1 | class) × P(x2 | class) × ...

## SVM: the widest street
An SVM finds the boundary that keeps the largest gap (margin) to the nearest points of each class, the **support vectors**. The **kernel trick** lets it draw curved boundaries by implicitly mapping data to a higher-dimensional space. `C` trades margin width against training errors (high C = narrow margin, risk of overfitting); `gamma` sets how far one point's influence reaches in the RBF kernel.

```python
import numpy as np
import matplotlib.pyplot as plt
from sklearn.datasets import make_moons
from sklearn.svm import SVC
X, y = make_moons(300, noise=0.25, random_state=0)
xx, yy = np.meshgrid(np.linspace(-1.5, 2.5, 200), np.linspace(-1, 1.5, 200))
fig, axes = plt.subplots(1, 3, figsize=(10, 3))
for ax, (name, m) in zip(axes, [("linear", SVC(kernel="linear")), ("RBF, C=1", SVC(C=1)), ("RBF, C=1000", SVC(C=1000))]):
    m.fit(X, y)
    ax.contourf(xx, yy, m.predict(np.c_[xx.ravel(), yy.ravel()]).reshape(xx.shape), alpha=.25, cmap="coolwarm")
    ax.scatter(X[:, 0], X[:, 1], c=y, s=8, cmap="coolwarm"); ax.set_title(name, loc="left"); ax.set_xticks([]); ax.set_yticks([])
plt.tight_layout()
```

?? Write `knn_predict(X_train, y_train, X_new, k)` from scratch: for each new row, find the k training rows with the smallest Euclidean distance and return the majority label (ties go to the smaller label). Return a NumPy array.
```python starter
import numpy as np
def knn_predict(X_train, y_train, X_new, k=5):
    pass
```
```python check
import numpy as np
from sklearn.neighbors import KNeighborsClassifier
from sklearn.datasets import make_classification
_X, _y = make_classification(300, 4, random_state=2)
_p = knn_predict(_X[:250], _y[:250], _X[250:], k=7)
assert _p is not None and (np.asarray(_p) == KNeighborsClassifier(7).fit(_X[:250], _y[:250]).predict(_X[250:])).mean() > 0.97, "predictions don't match KNN; sort by distance and take a majority vote"
```
```python solution
import numpy as np
def knn_predict(X_train, y_train, X_new, k=5):
    out = []
    for x in X_new:
        d = np.sqrt(((X_train - x) ** 2).sum(axis=1))
        nearest = y_train[np.argsort(d)[:k]]
        out.append(np.bincount(nearest).argmax())
    return np.array(out)
```

?? On the breast-cancer data, compute 5-fold CV accuracy (default `cv=5`) for three pipelines, each starting with `StandardScaler()`: `GaussianNB()`, `KNeighborsClassifier(5)` and `SVC()`. Store them in a dict `scores` with keys `"nb"`, `"knn"`, `"svm"`, and the best key in `winner`.
```python starter
from sklearn.datasets import load_breast_cancer
from sklearn.naive_bayes import GaussianNB
from sklearn.neighbors import KNeighborsClassifier
from sklearn.svm import SVC
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import cross_val_score
X, y = load_breast_cancer(return_X_y=True)
scores = {}
winner = None
```
```python check
from sklearn.naive_bayes import GaussianNB
from sklearn.neighbors import KNeighborsClassifier
from sklearn.svm import SVC
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import cross_val_score
_s = {k: cross_val_score(make_pipeline(StandardScaler(), m), X, y, cv=5).mean() for k, m in [("nb", GaussianNB()), ("knn", KNeighborsClassifier(5)), ("svm", SVC())]}
assert set(scores) == {"nb", "knn", "svm"} and all(abs(scores[k] - _s[k]) < 1e-9 for k in _s), "scores should hold the three CV means"
assert winner == max(_s, key=_s.get), f"winner should be {max(_s, key=_s.get)}"
```
```python solution
from sklearn.datasets import load_breast_cancer
from sklearn.naive_bayes import GaussianNB
from sklearn.neighbors import KNeighborsClassifier
from sklearn.svm import SVC
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import cross_val_score
X, y = load_breast_cancer(return_X_y=True)
models = {"nb": GaussianNB(), "knn": KNeighborsClassifier(5), "svm": SVC()}
scores = {k: cross_val_score(make_pipeline(StandardScaler(), m), X, y, cv=5).mean() for k, m in models.items()}
winner = max(scores, key=scores.get)
print(scores, winner)
```

Q: Which model is most hurt by unscaled features?
- [ ] Decision tree
- [x] K-nearest neighbours
- [ ] Random forest
- [ ] Naive Bayes
> Distances are dominated by the column with the biggest numbers.

Q: In an RBF SVM, a very large C tends to:
- [ ] Underfit
- [x] Overfit: it bends the boundary to classify every training point
- [ ] Ignore the data
- [ ] Make training instant
> High C penalises training errors heavily, giving a narrow margin.

Q: Naive Bayes is "naive" because it assumes:
- [ ] All classes are equally likely
- [x] Features are independent given the class
- [ ] The data is normally distributed
- [ ] There are only two classes
> That's rarely true, but it often works well anyway.

=== 44
## Features beat algorithms
On tabular data, a well-chosen feature usually adds more than switching models. **Feature engineering** turns raw columns into signals the model can use easily. The best features come from **domain knowledge**: how does this business actually work?

## Ratios: the most underrated feature
A bank doesn't care about the loan amount alone; it cares whether the EMI is affordable relative to income. That ratio is easy for you to write and hard for a model to discover from two raw columns.

```python
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import cross_val_score
from dsdata import comp
tr = comp.train.copy()
base = ["income", "loan_amount", "age", "credit_score", "previous_defaults"]
tr["emi_to_income"] = (tr["loan_amount"] / 36) / (tr["income"] / 12)
tr["log_emi_to_income"] = np.log1p(tr["emi_to_income"])
model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))
for cols in [base, base + ["emi_to_income"], base + ["log_emi_to_income"]]:
    auc = cross_val_score(model, tr[cols], tr["default"], cv=5, scoring="roc_auc").mean()
    print(f"{cols[-1]:<20} AUC {auc:.4f}")
```

## The core toolkit
| Raw data | Feature | Why |
|---|---|---|
| skewed amounts (income, spend) | `np.log1p(x)` | tames the long tail; linear models love it |
| two related amounts | ratio, difference | captures affordability, efficiency, growth |
| a date | month, day of week, is_weekend, days since | seasonality and recency |
| a number with thresholds | bins (`pd.cut`) | captures steps; good for explaining |
| category with few levels | one-hot | no false order |
| category with natural order | ordinal (tier 1 < 2 < 3) | keeps the order |
| missing value | `was_missing` flag + impute | missingness itself is often a signal |

```python
import pandas as pd
from dsdata import churn
df = churn()
d = pd.to_datetime(df["signup_date"])
feats = pd.DataFrame({
    "signup_month": d.dt.month,
    "signup_dow": d.dt.dayofweek,
    "signup_weekend": (d.dt.dayofweek >= 5).astype(int),
    "days_since_signup": (d.max() - d).dt.days,
    "data_missing": df["data_gb_month"].isna().astype(int),
    "charge_per_gb": df["monthly_charge"] / df["data_gb_month"].fillna(df["data_gb_month"].median()).clip(lower=0.1),
})
print(feats.head())
print("\nchurn rate when data usage is missing vs not:")
print(df.groupby(feats["data_missing"])["churned"].mean().round(3))
```

!> Trees can learn thresholds and interactions themselves, so they gain less from bins and logs. Ratios still help them a lot, because a tree needs many splits to approximate a division.

?? Add `emi_to_income` (monthly EMI over 36 months ÷ monthly income) and `log_emi_to_income` (`np.log1p` of it) to `tr`. Then store the 5-fold CV ROC-AUC of the scaled logistic model on `base + ["log_emi_to_income"]` in `auc_new`, and on `base` alone in `auc_base`.
```python starter
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import cross_val_score
from dsdata import comp
tr = comp.train.copy()
base = ["income", "loan_amount", "age", "credit_score", "previous_defaults"]
model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))
auc_base = auc_new = None
```
```python check
import numpy as np
assert "emi_to_income" in tr and np.allclose(tr["emi_to_income"], (tr["loan_amount"] / 36) / (tr["income"] / 12)), "emi_to_income = (loan_amount / 36) / (income / 12)"
assert "log_emi_to_income" in tr and np.allclose(tr["log_emi_to_income"], np.log1p(tr["emi_to_income"])), "use np.log1p"
from sklearn.model_selection import cross_val_score
_n = cross_val_score(model, tr[base + ["log_emi_to_income"]], tr["default"], cv=5, scoring="roc_auc").mean()
assert auc_new is not None and abs(auc_new - _n) < 1e-9 and auc_base is not None and auc_new > auc_base, f"auc_new should be about {_n:.4f} and beat auc_base"
```
```python solution
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import cross_val_score
from dsdata import comp
tr = comp.train.copy()
base = ["income", "loan_amount", "age", "credit_score", "previous_defaults"]
model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))
tr["emi_to_income"] = (tr["loan_amount"] / 36) / (tr["income"] / 12)
tr["log_emi_to_income"] = np.log1p(tr["emi_to_income"])
auc_base = cross_val_score(model, tr[base], tr["default"], cv=5, scoring="roc_auc").mean()
auc_new = cross_val_score(model, tr[base + ["log_emi_to_income"]], tr["default"], cv=5, scoring="roc_auc").mean()
print(auc_base, auc_new)
```

?? From `churn()`, build a DataFrame `feats` with columns `signup_month`, `signup_dow` (Monday = 0), `is_weekend` (1 for Saturday/Sunday) and `data_missing` (1 where `data_gb_month` is missing).
```python starter
import pandas as pd
from dsdata import churn
df = churn()
feats = None
```
```python check
import pandas as pd
_d = pd.to_datetime(df["signup_date"])
assert feats is not None and len(feats) == len(df), "feats needs one row per customer"
assert (feats["signup_month"].values == _d.dt.month.values).all() and (feats["signup_dow"].values == _d.dt.dayofweek.values).all(), "use .dt.month and .dt.dayofweek"
assert (feats["is_weekend"].values == (_d.dt.dayofweek >= 5).astype(int).values).all(), "weekend means dayofweek 5 or 6"
assert (feats["data_missing"].values == df["data_gb_month"].isna().astype(int).values).all(), "data_missing should be 1 where data_gb_month is NaN"
```
```python solution
import pandas as pd
from dsdata import churn
df = churn()
d = pd.to_datetime(df["signup_date"])
feats = pd.DataFrame({"signup_month": d.dt.month, "signup_dow": d.dt.dayofweek,
                      "is_weekend": (d.dt.dayofweek >= 5).astype(int),
                      "data_missing": df["data_gb_month"].isna().astype(int)})
print(feats.head())
```

Q: Why does a ratio feature help even a powerful tree model?
- [ ] Trees can't handle large numbers
- [x] A tree needs many splits to approximate a division of two columns
- [ ] Ratios remove missing values
- [ ] Ratios reduce the number of rows
> One good ratio replaces dozens of staircase splits.

Q: Income is heavily right-skewed. For logistic regression you should usually:
- [x] Use log(1 + income)
- [ ] Drop it
- [ ] One-hot encode it
- [ ] Square it
> Logs compress the tail so a unit change means the same thing everywhere.

Q: The best source of new features is:
- [ ] Generating all pairwise products
- [x] Understanding how the business or process actually works
- [ ] Random combinations
- [ ] Deep learning
> Domain knowledge points straight to the signal.

=== 45
## Target encoding: categories with many levels
One-hot works for a handful of categories. For a column like `pincode` or `merchant_id` with thousands of levels, replace each category with the **average target** for that category. The danger: if a row's own target is included in its category average, you leak the answer. The fix is **out-of-fold** encoding: each row's value is computed from the other folds only, and rare categories are **smoothed** toward the overall mean.

$$ encoded = (n × category_mean + m × global_mean) / (n + m)      m = smoothing strength

```python
import numpy as np
import pandas as pd
from sklearn.model_selection import KFold
from dsdata import comp
tr = comp.train.copy()
tr["purpose_tier"] = tr["purpose"] + "_" + tr["city_tier"].astype(str)
def oof_target_encode(col, y, n_splits=5, m=20, seed=0):
    out = np.zeros(len(col)); g = y.mean()
    for fit_idx, enc_idx in KFold(n_splits, shuffle=True, random_state=seed).split(col):
        stats = y.iloc[fit_idx].groupby(col.iloc[fit_idx]).agg(["mean", "count"])
        smooth = (stats["count"] * stats["mean"] + m * g) / (stats["count"] + m)
        out[enc_idx] = col.iloc[enc_idx].map(smooth).fillna(g).to_numpy()
    return out
tr["purpose_tier_te"] = oof_target_encode(tr["purpose_tier"], tr["default"])
print(tr.groupby("purpose_tier")["purpose_tier_te"].mean().sort_values().round(4))
```

## Group aggregates: compare a row to its peers
"Is this loan large **for its purpose**?" `groupby().transform()` attaches a group statistic to every row, so you can build relative features.

```python
from dsdata import comp
tr = comp.train.copy()
tr["loan_vs_purpose_median"] = tr["loan_amount"] / tr.groupby("purpose")["loan_amount"].transform("median")
tr["score_rank_in_tier"] = tr.groupby("city_tier")["credit_score"].rank(pct=True)
print(tr[["purpose", "loan_amount", "loan_vs_purpose_median", "city_tier", "credit_score", "score_rank_in_tier"]].head())
```

!> A group statistic that uses the **target** (mean default by purpose) must be computed out-of-fold. Statistics of **features** (median loan by purpose) are safe, though in production you compute them on training data only.

## Is a feature worth keeping?
Mutual information measures how much knowing a feature reduces uncertainty about the target, including non-linear relationships. The ultimate test is always cross-validated performance with and without it.

```python
import pandas as pd
from sklearn.feature_selection import mutual_info_classif
from dsdata import comp
tr = comp.train.copy()
tr["emi_to_income"] = (tr["loan_amount"] / 36) / (tr["income"] / 12)
X = tr[["income", "loan_amount", "emi_to_income", "age", "credit_score", "previous_defaults", "city_tier"]]
mi = mutual_info_classif(X, tr["default"], random_state=0)
print(pd.Series(mi, index=X.columns).sort_values(ascending=False).round(4))
```

?? Write `oof_target_encode(col, y, n_splits=5, m=20, seed=0)` exactly as described: `KFold(n_splits, shuffle=True, random_state=seed)`, smoothed category means computed on the other folds, unseen categories get the global mean of the **whole** `y`. Return a NumPy array.
```python starter
import numpy as np
import pandas as pd
from sklearn.model_selection import KFold
def oof_target_encode(col, y, n_splits=5, m=20, seed=0):
    pass
```
```python check
import numpy as np
import pandas as pd
from sklearn.model_selection import KFold
_r = np.random.default_rng(5); _c = pd.Series(_r.choice(list("abcdefg"), 500)); _y = pd.Series((_r.random(500) < np.where(_c == "a", .6, .2)).astype(int))
_o = np.zeros(500); _g = _y.mean()
for _f, _e in KFold(5, shuffle=True, random_state=0).split(_c):
    _s = _y.iloc[_f].groupby(_c.iloc[_f]).agg(["mean", "count"])
    _o[_e] = _c.iloc[_e].map((_s["count"] * _s["mean"] + 20 * _g) / (_s["count"] + 20)).fillna(_g).to_numpy()
_got = oof_target_encode(_c, _y)
assert _got is not None and np.allclose(np.asarray(_got, dtype=float), _o), "values differ: use the other folds' smoothed means"
```
```python solution
import numpy as np
import pandas as pd
from sklearn.model_selection import KFold
def oof_target_encode(col, y, n_splits=5, m=20, seed=0):
    out = np.zeros(len(col)); g = y.mean()
    for fit_idx, enc_idx in KFold(n_splits, shuffle=True, random_state=seed).split(col):
        stats = y.iloc[fit_idx].groupby(col.iloc[fit_idx]).agg(["mean", "count"])
        smooth = (stats["count"] * stats["mean"] + m * g) / (stats["count"] + m)
        out[enc_idx] = col.iloc[enc_idx].map(smooth).fillna(g).to_numpy()
    return out
```

?? Add two columns to `tr`: `loan_vs_purpose_median` (loan ÷ median loan of the same purpose) and `income_vs_tier_mean` (income ÷ mean income of the same city tier).
```python starter
from dsdata import comp
tr = comp.train.copy()
```
```python check
import numpy as np
assert np.allclose(tr["loan_vs_purpose_median"], tr["loan_amount"] / tr.groupby("purpose")["loan_amount"].transform("median")), "use groupby('purpose')['loan_amount'].transform('median')"
assert np.allclose(tr["income_vs_tier_mean"], tr["income"] / tr.groupby("city_tier")["income"].transform("mean")), "use groupby('city_tier')['income'].transform('mean')"
```
```python solution
from dsdata import comp
tr = comp.train.copy()
tr["loan_vs_purpose_median"] = tr["loan_amount"] / tr.groupby("purpose")["loan_amount"].transform("median")
tr["income_vs_tier_mean"] = tr["income"] / tr.groupby("city_tier")["income"].transform("mean")
print(tr[["loan_vs_purpose_median", "income_vs_tier_mean"]].describe().round(2))
```

Q: Why must target encoding be done out-of-fold?
- [ ] It's faster
- [x] Otherwise each row's own target leaks into its feature
- [ ] To handle missing values
- [ ] sklearn requires it
> In-fold encoding gives rare categories a near-perfect copy of the target.

Q: Smoothing in target encoding mainly helps:
- [ ] Frequent categories
- [x] Rare categories, by pulling their noisy mean toward the global mean
- [ ] Numeric columns
- [ ] The test set size
> A category seen twice shouldn't get an extreme value.

Q: `df.groupby("city")["price"].transform("mean")` returns:
- [ ] One row per city
- [x] One value per original row: its city's mean price
- [ ] The overall mean
- [ ] A pivot table
> transform keeps the original shape, so you can divide by it.

=== 46
## When positives are rare
Fraud, default and disease are rare: maybe 1–5% of rows. A model can score 97% accuracy by predicting "no" for everyone. What to do, in order of usefulness:

1. **Use the right metric**: PR-AUC, recall at a fixed precision, or business cost, never accuracy.
2. **Move the threshold** (Day 34): usually the single biggest win.
3. **Weight the classes**: `class_weight="balanced"` makes each positive count more in the loss.
4. **Resample**: undersample negatives or oversample positives (SMOTE). Do it **inside** CV folds only. It rarely beats 2 and 3 with modern models.

```python
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import recall_score, precision_score, average_precision_score
X, y = make_classification(20000, 10, n_informative=5, weights=[0.97], flip_y=0.01, random_state=0)
Xa, Xb, ya, yb = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)
for cw in [None, "balanced"]:
    m = LogisticRegression(class_weight=cw, max_iter=1000).fit(Xa, ya)
    p = m.predict(Xb)
    print(f"class_weight={str(cw):<9} recall {recall_score(yb, p):.2f}  precision {precision_score(yb, p):.2f}  PR-AUC {average_precision_score(yb, m.predict_proba(Xb)[:, 1]):.3f}")
```

Notice that PR-AUC barely changes: class weights mostly **move the threshold**. The ranking stays similar.

## Calibration: can you trust the probability?
A model is **calibrated** if, among cases it scores 0.3, about 30% are actually positive. This matters whenever the probability itself is used: pricing, expected loss, risk limits. Class weighting and resampling **break** calibration. Check with a **reliability curve** and the **Brier score** (mean squared error of probabilities; lower is better).

```python
import matplotlib.pyplot as plt
from sklearn.calibration import calibration_curve, CalibratedClassifierCV
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import brier_score_loss
X, y = make_classification(20000, 10, n_informative=5, weights=[0.9], random_state=0)
Xa, Xb, ya, yb = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)
fig, ax = plt.subplots(figsize=(5.5, 4)); ax.plot([0, 1], [0, 1], "--", color="#999")
models = {"plain": LogisticRegression(max_iter=1000),
          "balanced weights": LogisticRegression(class_weight="balanced", max_iter=1000),
          "balanced + recalibrated": CalibratedClassifierCV(LogisticRegression(class_weight="balanced", max_iter=1000), method="isotonic", cv=3)}
for name, m in models.items():
    p = m.fit(Xa, ya).predict_proba(Xb)[:, 1]
    fx, fy = calibration_curve(yb, p, n_bins=10)
    ax.plot(fy, fx, marker="o", label=f"{name} (Brier {brier_score_loss(yb, p):.3f})")
ax.set_xlabel("predicted probability"); ax.set_ylabel("actual share positive"); ax.legend(fontsize=8)
ax.set_title("On the diagonal = probabilities you can trust", loc="left"); plt.tight_layout()
```

?? With the imbalanced split from the first example, fit `LogisticRegression(max_iter=1000)` with and without `class_weight="balanced"`. Store the test recall (default threshold) in `recall_plain` and `recall_balanced`, and the PR-AUC of each in `ap_plain` and `ap_balanced`.
```python starter
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import recall_score, average_precision_score
X, y = make_classification(20000, 10, n_informative=5, weights=[0.97], flip_y=0.01, random_state=0)
Xa, Xb, ya, yb = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)
recall_plain = recall_balanced = ap_plain = ap_balanced = None
```
```python check
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import recall_score, average_precision_score
_a = LogisticRegression(max_iter=1000).fit(Xa, ya); _b = LogisticRegression(class_weight="balanced", max_iter=1000).fit(Xa, ya)
assert recall_plain is not None and abs(recall_plain - recall_score(yb, _a.predict(Xb))) < 1e-9, "recall_plain is wrong"
assert recall_balanced is not None and abs(recall_balanced - recall_score(yb, _b.predict(Xb))) < 1e-9, "recall_balanced is wrong"
assert ap_plain is not None and abs(ap_plain - average_precision_score(yb, _a.predict_proba(Xb)[:, 1])) < 1e-9, "ap_plain should use predict_proba"
assert ap_balanced is not None and abs(ap_balanced - average_precision_score(yb, _b.predict_proba(Xb)[:, 1])) < 1e-9, "ap_balanced should use predict_proba"
```
```python solution
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import recall_score, average_precision_score
X, y = make_classification(20000, 10, n_informative=5, weights=[0.97], flip_y=0.01, random_state=0)
Xa, Xb, ya, yb = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)
plain = LogisticRegression(max_iter=1000).fit(Xa, ya)
bal = LogisticRegression(class_weight="balanced", max_iter=1000).fit(Xa, ya)
recall_plain, recall_balanced = recall_score(yb, plain.predict(Xb)), recall_score(yb, bal.predict(Xb))
ap_plain = average_precision_score(yb, plain.predict_proba(Xb)[:, 1])
ap_balanced = average_precision_score(yb, bal.predict_proba(Xb)[:, 1])
print(recall_plain, recall_balanced, ap_plain, ap_balanced)
```

?? Write `brier(y, p)` (mean squared difference between outcome and probability) and `reliability(y, p, n_bins=5)` that returns a DataFrame with one row per equal-width probability bin on [0, 1] that has data, columns `mean_pred` and `frac_pos`.
```python starter
import numpy as np
import pandas as pd
def brier(y, p):
    pass
def reliability(y, p, n_bins=5):
    pass
```
```python check
import numpy as np
from sklearn.metrics import brier_score_loss
from sklearn.calibration import calibration_curve
_r = np.random.default_rng(8); _p = _r.random(2000); _y = (_r.random(2000) < _p ** 1.5).astype(int)
assert abs(brier(_y, _p) - brier_score_loss(_y, _p)) < 1e-12, "brier = mean((y - p)^2)"
_t = reliability(_y, _p, 5); _fy, _fx = calibration_curve(_y, _p, n_bins=5)
assert _t is not None and np.allclose(_t["frac_pos"].to_numpy(), _fy) and np.allclose(_t["mean_pred"].to_numpy(), _fx), "bin with equal widths on [0, 1]; average p and y within each bin"
```
```python solution
import numpy as np
import pandas as pd
def brier(y, p):
    return np.mean((np.asarray(y) - np.asarray(p)) ** 2)
def reliability(y, p, n_bins=5):
    b = np.clip((np.asarray(p) * n_bins).astype(int), 0, n_bins - 1)
    t = pd.DataFrame({"b": b, "p": p, "y": y}).groupby("b").agg(mean_pred=("p", "mean"), frac_pos=("y", "mean"))
    return t.reset_index(drop=True)
```

Q: On a 1%-positive problem, the first thing to fix is usually:
- [ ] Apply SMOTE
- [x] Use a suitable metric and tune the decision threshold
- [ ] Collect a balanced dataset
- [ ] Switch to deep learning
> Most "imbalance problems" are really metric and threshold problems.

Q: After training with `class_weight="balanced"`, the predicted probabilities are:
- [ ] Better calibrated
- [x] Inflated for the rare class, so poorly calibrated
- [ ] Unchanged
- [ ] All 0.5
> Recalibrate if you need real probabilities.

Q: A Brier score measures:
- [ ] Ranking quality only
- [x] The accuracy of predicted probabilities (squared error)
- [ ] Recall
- [ ] Feature importance
> Lower is better; it rewards calibration and sharpness.

=== 47
## Why interpretability matters
Regulators, managers and customers ask "why did the model say this?". In India, RBI guidelines expect lenders to explain credit decisions. Interpretability also catches bugs: a leaky feature usually shows up as suspiciously important.

| Question | Tool |
|---|---|
| Which features matter overall? | permutation importance (Day 39), mean absolute SHAP |
| How does the prediction change as one feature changes? | partial dependence (PDP), ICE curves |
| Why did **this** customer get this score? | SHAP values for that row |

## Partial dependence: the average effect
Set one feature to a value for **every** row, predict, average; repeat across a grid. The curve shows how the model's output moves with that feature, holding the data as it is.

```python
import matplotlib.pyplot as plt
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.inspection import PartialDependenceDisplay
from dsdata import comp
tr = comp.train.copy()
tr["emi_to_income"] = (tr["loan_amount"] / 36) / (tr["income"] / 12)
X = tr[["emi_to_income", "credit_score", "age", "employment_years", "previous_defaults"]].astype(float); y = tr["default"]
m = HistGradientBoostingClassifier(max_iter=150, learning_rate=0.05, random_state=0).fit(X, y)
fig, ax = plt.subplots(figsize=(9, 3.2))
PartialDependenceDisplay.from_estimator(m, X.fillna(X.median()), ["emi_to_income", "credit_score", "age"], ax=ax, grid_resolution=30)
plt.tight_layout()
```

## SHAP: fair credit for each feature
SHAP values come from game theory (Shapley values): treat features as players sharing the "payout" (prediction minus the average prediction). Each feature gets its average marginal contribution across all orders in which features could be added. Two properties make them the standard:
- **Additivity**: base value + sum of a row's SHAP values = that row's prediction.
- **Consistency**: if a feature matters more to the model, its SHAP value never goes down.

For a linear model with independent features, SHAP has an exact closed form, so you can compute it by hand:

$$ shap_j(row) = coef_j × (x_j − mean(x_j))      (in log-odds units)

```python
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from dsdata import comp
tr = comp.train.copy()
tr["log_emi"] = np.log1p((tr["loan_amount"] / 36) / (tr["income"] / 12))
cols = ["log_emi", "credit_score", "previous_defaults", "age"]
X = StandardScaler().fit_transform(tr[cols]); y = tr["default"]
m = LogisticRegression(max_iter=1000).fit(X, y)
shap = m.coef_[0] * (X - X.mean(axis=0))
base = m.decision_function(X).mean()
row = 0
print(pd.Series(shap[row], index=cols).round(3).to_string())
print(f"base {base:.3f} + sum {shap[row].sum():.3f} = {base + shap[row].sum():.3f}   model log-odds: {m.decision_function(X[[row]])[0]:.3f}")
```

!> The `shap` library computes these efficiently for tree models (TreeSHAP) and makes the famous beeswarm and waterfall plots. It doesn't run in the browser lab; on your laptop, `pip install shap` and use `shap.TreeExplainer(model)`.

?? Using the linear SHAP setup above, store the full SHAP matrix in `shap` (rows × features), the base value in `base`, and the name of the feature with the largest **mean absolute** SHAP value in `top_feature`.
```python starter
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from dsdata import comp
tr = comp.train.copy()
tr["log_emi"] = np.log1p((tr["loan_amount"] / 36) / (tr["income"] / 12))
cols = ["log_emi", "credit_score", "previous_defaults", "age"]
X = StandardScaler().fit_transform(tr[cols]); y = tr["default"]
m = LogisticRegression(max_iter=1000).fit(X, y)
shap = base = top_feature = None
```
```python check
import numpy as np
assert shap is not None and np.asarray(shap).shape == X.shape, "shap needs one value per row and feature"
assert np.allclose(base + np.asarray(shap).sum(axis=1), m.decision_function(X)), "base + row sum must equal the model's log-odds (additivity)"
assert top_feature == cols[int(np.abs(np.asarray(shap)).mean(axis=0).argmax())], "top_feature should have the largest mean |SHAP|"
```
```python solution
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from dsdata import comp
tr = comp.train.copy()
tr["log_emi"] = np.log1p((tr["loan_amount"] / 36) / (tr["income"] / 12))
cols = ["log_emi", "credit_score", "previous_defaults", "age"]
X = StandardScaler().fit_transform(tr[cols]); y = tr["default"]
m = LogisticRegression(max_iter=1000).fit(X, y)
shap = m.coef_[0] * (X - X.mean(axis=0))
base = m.decision_function(X).mean()
top_feature = cols[int(np.abs(shap).mean(axis=0).argmax())]
print(top_feature)
```

?? Write `pdp(model, X, feature, grid)` that returns a NumPy array with, for each grid value, the average predicted probability of class 1 when `feature` is set to that value for every row of `X` (a DataFrame).
```python starter
import numpy as np
def pdp(model, X, feature, grid):
    pass
```
```python check
import numpy as np
from sklearn.ensemble import HistGradientBoostingClassifier
from dsdata import comp
_t = comp.train.head(2000)
_X = _t[["credit_score", "age", "previous_defaults"]]; _m = HistGradientBoostingClassifier(max_iter=50, random_state=0).fit(_X, _t["default"])
_g = np.array([550, 650, 750, 850])
_exp = []
for _v in _g:
    _Xc = _X.copy(); _Xc["credit_score"] = _v; _exp.append(_m.predict_proba(_Xc)[:, 1].mean())
_o = pdp(_m, _X, "credit_score", _g)
assert _o is not None and np.allclose(np.asarray(_o), _exp), "set the feature on a copy of X, predict_proba, then average column 1"
assert (_X["credit_score"] != 550).any(), "don't modify the original X in place"
```
```python solution
import numpy as np
def pdp(model, X, feature, grid):
    out = []
    for v in grid:
        Xc = X.copy()
        Xc[feature] = v
        out.append(model.predict_proba(Xc)[:, 1].mean())
    return np.array(out)
```

Q: SHAP's additivity property means:
- [ ] All SHAP values are positive
- [x] Base value plus a row's SHAP values equals that row's prediction
- [ ] Features are independent
- [ ] SHAP equals permutation importance
> This is why waterfall plots add up exactly.

Q: Partial dependence can mislead when:
- [ ] The model is a tree
- [x] Features are strongly correlated, so the grid creates unrealistic rows
- [ ] There are many rows
- [ ] The target is binary
> Setting age to 21 while experience stays at 30 years is impossible data.

Q: To explain a single customer's credit decision, use:
- [ ] Permutation importance
- [ ] The confusion matrix
- [x] That row's SHAP values
- [ ] The ROC curve
> SHAP is local; permutation importance is global.

=== 48
## Finding groups without labels
Clustering is **unsupervised**: no target, just rows. The goal is to find groups of similar customers, products or transactions, usually to understand or act differently on each group (customer segments, store formats).

## K-means: two steps, repeated
1. **Assign** every point to its nearest centre.
2. **Update** each centre to the mean of its points.
Repeat until nothing changes. It minimises **inertia**: the total squared distance from points to their centres.

```python
import numpy as np
import matplotlib.pyplot as plt
from sklearn.datasets import make_blobs
X, _ = make_blobs(400, centers=4, cluster_std=1.1, random_state=3)
rng = np.random.default_rng(0)
C = X[rng.choice(len(X), 4, replace=False)]
fig, axes = plt.subplots(1, 3, figsize=(10, 3))
for step, ax in zip(range(3), axes):
    lab = ((X[:, None, :] - C[None]) ** 2).sum(-1).argmin(1)
    ax.scatter(X[:, 0], X[:, 1], c=lab, s=6, cmap="tab10"); ax.scatter(C[:, 0], C[:, 1], c="k", marker="x", s=80)
    ax.set_title(f"iteration {step + 1}", loc="left"); ax.set_xticks([]); ax.set_yticks([])
    C = np.array([X[lab == k].mean(0) for k in range(4)])
plt.tight_layout()
```

## How many clusters?
- **Elbow**: plot inertia against k; look for the bend where adding clusters stops helping much.
- **Silhouette score** (−1 to 1): how much closer each point is to its own cluster than to the next one. Higher is better.
- **Usefulness**: the real test. Can the business name and act on each segment?

```python
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler
from dsdata import churn
df = churn()
X = StandardScaler().fit_transform(df[["tenure_months", "monthly_charge", "support_calls_90d", "age"]])
for k in range(2, 7):
    km = KMeans(k, n_init=10, random_state=0).fit(X)
    print(f"k={k}  inertia {km.inertia_:8.0f}   silhouette {silhouette_score(X, km.labels_, sample_size=2000, random_state=0):.3f}")
```

## Beyond k-means
| Method | Finds | Use when |
|---|---|---|
| K-means | round, similar-size groups | quick segmentation; scale features first |
| Hierarchical (agglomerative) | a tree of merges (dendrogram) | small data; you want to see the structure at every level |
| DBSCAN | dense regions of any shape; marks outliers as noise | odd shapes, unknown k, noise |
| Gaussian mixture | soft (probabilistic) membership | overlapping groups |

## Profile the clusters
A cluster is only useful once you can describe it. Group by label and compare averages:

```python
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from dsdata import churn
df = churn()
cols = ["tenure_months", "monthly_charge", "support_calls_90d", "age"]
df["segment"] = KMeans(4, n_init=10, random_state=0).fit_predict(StandardScaler().fit_transform(df[cols]))
print(df.groupby("segment")[cols + ["churned"]].mean().round(2).assign(size=df["segment"].value_counts().sort_index()))
```

?? Write the two k-means steps: `assign(X, C)` returns, for each row, the index of the nearest centre; `update(X, labels, k)` returns a (k × features) array of cluster means.
```python starter
import numpy as np
def assign(X, C):
    pass
def update(X, labels, k):
    pass
```
```python check
import numpy as np
from sklearn.datasets import make_blobs
from sklearn.cluster import KMeans
_X, _ = make_blobs(300, centers=3, random_state=1); _C = _X[:3].copy()
for _ in range(30):
    _l = assign(_X, _C); _C = update(_X, _l, 3)
_km = KMeans(3, init=_X[:3], n_init=1, max_iter=300).fit(_X)
assert np.allclose(np.sort(_C, axis=0), np.sort(_km.cluster_centers_, axis=0), atol=1e-6), "centres should match sklearn's k-means from the same start"
```
```python solution
import numpy as np
def assign(X, C):
    return ((X[:, None, :] - C[None, :, :]) ** 2).sum(axis=2).argmin(axis=1)
def update(X, labels, k):
    return np.array([X[labels == j].mean(axis=0) for j in range(k)])
```

?? On the scaled churn features, try `KMeans(k, n_init=10, random_state=0)` for k from 2 to 6. Use `silhouette_score(X, labels, sample_size=2000, random_state=0)`. Store the k with the highest silhouette in `best_k` and all scores in a dict `sil` keyed by k.
```python starter
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler
from dsdata import churn
df = churn()
X = StandardScaler().fit_transform(df[["tenure_months", "monthly_charge", "support_calls_90d", "age"]])
sil = {}
best_k = None
```
```python check
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
_s = {k: silhouette_score(X, KMeans(k, n_init=10, random_state=0).fit_predict(X), sample_size=2000, random_state=0) for k in range(2, 7)}
assert set(sil) == set(range(2, 7)) and all(abs(sil[k] - _s[k]) < 1e-9 for k in _s), "sil should map each k from 2 to 6 to its silhouette"
assert best_k == max(_s, key=_s.get), f"best_k should be {max(_s, key=_s.get)}"
```
```python solution
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler
from dsdata import churn
df = churn()
X = StandardScaler().fit_transform(df[["tenure_months", "monthly_charge", "support_calls_90d", "age"]])
sil = {k: silhouette_score(X, KMeans(k, n_init=10, random_state=0).fit_predict(X), sample_size=2000, random_state=0) for k in range(2, 7)}
best_k = max(sil, key=sil.get)
print(sil, best_k)
```

Q: Why scale features before k-means?
- [ ] It converges faster only
- [x] Distances would otherwise be dominated by the largest-scale column
- [ ] K-means requires normal data
- [ ] To remove outliers
> Same reason as KNN.

Q: Which method can find crescent-shaped clusters and flag outliers?
- [ ] K-means
- [x] DBSCAN
- [ ] PCA
- [ ] Logistic regression
> Density-based clustering follows the shape of the data.

Q: Inertia always decreases as k increases. So you should:
- [ ] Choose the largest k
- [x] Look for the elbow and check silhouette and business usefulness
- [ ] Choose k = 2
- [ ] Ignore inertia
> With k = n, inertia is zero and the clusters are useless.
