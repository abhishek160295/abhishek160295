=== 36
## One split is a coin toss
A single train/test split gives a score that depends on which rows happened to land in the test set. Change `random_state` and the score moves. **Cross-validation** fixes this: split the data into k folds, train k times, each time testing on a different fold, and average.

```python
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from dsdata import churn
df = churn()
X = df[["tenure_months", "monthly_charge", "support_calls_90d", "late_payments_6m"]]; y = df["churned"]
for seed in range(5):
    a, b, c, d = train_test_split(X, y, test_size=0.2, random_state=seed, stratify=y)
    print(f"split {seed}: accuracy {LogisticRegression(max_iter=1000).fit(a, c).score(b, d):.3f}")
```

```python
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
from dsdata import churn
df = churn()
X = df[["tenure_months", "monthly_charge", "support_calls_90d", "late_payments_6m"]]; y = df["churned"]
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)
scores = cross_val_score(LogisticRegression(max_iter=1000), X, y, cv=cv, scoring="roc_auc")
print("fold AUCs:", scores.round(3))
print(f"mean {scores.mean():.3f} ± {scores.std():.3f}")
```

| Splitter | Use when |
|---|---|
| `KFold` | regression, rows independent |
| `StratifiedKFold` | classification, keeps class shares equal per fold |
| `GroupKFold` | several rows per customer/patient; a group must never be in train and test at once |
| `TimeSeriesSplit` | time-ordered data; always train on the past, test on the future |

## Tuning: searching for the best settings
Settings you choose before training (tree depth, alpha, learning rate) are **hyperparameters**. `GridSearchCV` tries every combination with cross-validation; `RandomizedSearchCV` tries a random sample, which is usually just as good and much faster when there are many settings.

```python
from sklearn.tree import DecisionTreeClassifier
from sklearn.model_selection import GridSearchCV, StratifiedKFold
from dsdata import churn
df = churn()
X = df[["tenure_months", "monthly_charge", "support_calls_90d", "late_payments_6m"]]; y = df["churned"]
grid = GridSearchCV(DecisionTreeClassifier(random_state=0),
                    {"max_depth": [2, 3, 4, 5, 6, 8], "min_samples_leaf": [1, 20, 50]},
                    cv=StratifiedKFold(5, shuffle=True, random_state=0), scoring="roc_auc")
grid.fit(X, y)
print("best settings:", grid.best_params_, f"  CV AUC {grid.best_score_:.3f}")
```

!> The best CV score after a search is slightly optimistic, because you picked the luckiest setting. Keep a final test set aside, or use nested cross-validation, to report an honest number.

?? Compute 5-fold stratified CV ROC-AUC (`shuffle=True, random_state=0`) for `LogisticRegression(max_iter=1000)` on the four churn features. Store the mean in `cv_mean` and the standard deviation in `cv_std`.
```python starter
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
from dsdata import churn
df = churn()
X = df[["tenure_months", "monthly_charge", "support_calls_90d", "late_payments_6m"]]; y = df["churned"]
cv_mean = cv_std = None
```
```python check
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
_s = cross_val_score(LogisticRegression(max_iter=1000), X, y, cv=StratifiedKFold(5, shuffle=True, random_state=0), scoring="roc_auc")
assert cv_mean is not None and abs(cv_mean - _s.mean()) < 1e-9, f"cv_mean should be {_s.mean():.4f}"
assert cv_std is not None and abs(cv_std - _s.std()) < 1e-9, "cv_std should be the std of the 5 fold scores"
```
```python solution
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
from dsdata import churn
df = churn()
X = df[["tenure_months", "monthly_charge", "support_calls_90d", "late_payments_6m"]]; y = df["churned"]
s = cross_val_score(LogisticRegression(max_iter=1000), X, y, cv=StratifiedKFold(5, shuffle=True, random_state=0), scoring="roc_auc")
cv_mean, cv_std = s.mean(), s.std()
print(cv_mean, cv_std)
```

?? Use `GridSearchCV` with `DecisionTreeClassifier(random_state=0)` over `max_depth` in `[2, 3, 4, 5, 6, 8]`, 5-fold stratified CV (`shuffle=True, random_state=0`), `scoring="roc_auc"`. Store the best depth in `best_depth` and its CV score in `best_score`.
```python starter
from sklearn.tree import DecisionTreeClassifier
from sklearn.model_selection import GridSearchCV, StratifiedKFold
from dsdata import churn
df = churn()
X = df[["tenure_months", "monthly_charge", "support_calls_90d", "late_payments_6m"]]; y = df["churned"]
best_depth = best_score = None
```
```python check
from sklearn.tree import DecisionTreeClassifier
from sklearn.model_selection import GridSearchCV, StratifiedKFold
_g = GridSearchCV(DecisionTreeClassifier(random_state=0), {"max_depth": [2, 3, 4, 5, 6, 8]}, cv=StratifiedKFold(5, shuffle=True, random_state=0), scoring="roc_auc").fit(X, y)
assert best_depth == _g.best_params_["max_depth"], f"best_depth should be {_g.best_params_['max_depth']}"
assert best_score is not None and abs(best_score - _g.best_score_) < 1e-9, "best_score should be grid.best_score_"
```
```python solution
from sklearn.tree import DecisionTreeClassifier
from sklearn.model_selection import GridSearchCV, StratifiedKFold
from dsdata import churn
df = churn()
X = df[["tenure_months", "monthly_charge", "support_calls_90d", "late_payments_6m"]]; y = df["churned"]
g = GridSearchCV(DecisionTreeClassifier(random_state=0), {"max_depth": [2, 3, 4, 5, 6, 8]},
                 cv=StratifiedKFold(5, shuffle=True, random_state=0), scoring="roc_auc").fit(X, y)
best_depth, best_score = g.best_params_["max_depth"], g.best_score_
print(best_depth, best_score)
```

Q: You have 3 rows per patient (3 visits). Which CV splitter is right?
- [ ] KFold
- [ ] StratifiedKFold
- [x] GroupKFold
- [ ] TimeSeriesSplit
> Otherwise the same patient appears in train and test, and the model gets credit for recognising people.

Q: Why is RandomizedSearchCV often preferred to GridSearchCV?
- [ ] It's more accurate
- [x] It explores many settings at a fraction of the cost, and only a few settings usually matter
- [ ] It doesn't need cross-validation
- [ ] It can't overfit
> A grid wastes most of its tries on unimportant settings.

Q: Five fold scores are 0.81, 0.83, 0.62, 0.82, 0.80. What should you do first?
- [ ] Report the mean
- [ ] Drop the 0.62 fold
- [x] Investigate what's different about that fold
- [ ] Use more folds
> A big outlier fold often reveals a data issue: duplicates, a time shift or a rare group.

=== 37
## Leakage: when the model sees the answer key
**Data leakage** means information that won't be available at prediction time sneaks into training. Leaky models look brilliant in testing and fail in production. Two kinds:

- **Target leakage**: a feature that's created after, or because of, the outcome. Example: "refund_issued" when predicting churn.
- **Train-test contamination**: preprocessing fitted on all the data, so the test set influences training. Example: scaling, imputing or selecting features before splitting.

This demo uses **pure random noise**, where no model can genuinely beat 50%. Feature selection done before CV makes it look like 70%+:

```python
import numpy as np
from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
rng = np.random.default_rng(0)
X = rng.normal(size=(100, 2000)); y = rng.integers(0, 2, 100)
X_sel = SelectKBest(f_classif, k=20).fit_transform(X, y)
print(f"leaky   (select, then CV): {cross_val_score(LogisticRegression(), X_sel, y, cv=5).mean():.2f}")
pipe = make_pipeline(SelectKBest(f_classif, k=20), LogisticRegression())
print(f"honest  (select inside CV): {cross_val_score(pipe, X, y, cv=5).mean():.2f}")
```

## Pipelines: the cure
A `Pipeline` bundles every preprocessing step with the model, so during CV each step is fitted only on that fold's training rows. A `ColumnTransformer` applies different steps to different columns.

```python
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from dsdata import churn
df = churn()
num = ["tenure_months", "monthly_charge", "support_calls_90d", "late_payments_6m", "data_gb_month", "age"]
cat = ["plan", "region", "autopay"]
pre = ColumnTransformer([
    ("num", Pipeline([("impute", SimpleImputer(strategy="median")), ("scale", StandardScaler())]), num),
    ("cat", OneHotEncoder(handle_unknown="ignore"), cat),
])
pipe = Pipeline([("pre", pre), ("model", LogisticRegression(max_iter=1000))])
print(f"CV AUC with all features: {cross_val_score(pipe, df[num + cat], df['churned'], cv=5, scoring='roc_auc').mean():.3f}")
pipe.fit(df[num + cat], df["churned"])
print("one pipeline object = everything needed to score a new customer:")
print(pipe.predict_proba(df[num + cat].head(3))[:, 1].round(3))
```

## Leakage checklist
1. For every feature, ask: "Would I know this value at the moment I make the prediction?"
2. Fit every transformer inside a Pipeline.
3. Split by time when the future is what you predict; by group when entities repeat.
4. Be suspicious of any single feature with near-perfect importance or AUC.
5. Remove duplicates before splitting.

?? Build a `Pipeline` called `pipe` with a `ColumnTransformer` (median imputing + scaling for `num`, `OneHotEncoder(handle_unknown="ignore")` for `cat`) and `LogisticRegression(max_iter=1000)`. Store its 5-fold CV ROC-AUC mean on `df[num + cat]` in `auc`.
```python starter
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from dsdata import churn
df = churn()
num = ["tenure_months", "monthly_charge", "support_calls_90d", "late_payments_6m", "data_gb_month", "age"]
cat = ["plan", "region", "autopay"]
pipe = None
auc = None
```
```python check
from sklearn.pipeline import Pipeline
from sklearn.model_selection import cross_val_score
assert isinstance(pipe, Pipeline), "pipe should be a sklearn Pipeline"
_a = cross_val_score(pipe, df[num + cat], df["churned"], cv=5, scoring="roc_auc").mean()
assert auc is not None and abs(auc - _a) < 1e-9 and auc > 0.75, f"auc should be the CV mean, about {_a:.3f}"
```
```python solution
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from dsdata import churn
df = churn()
num = ["tenure_months", "monthly_charge", "support_calls_90d", "late_payments_6m", "data_gb_month", "age"]
cat = ["plan", "region", "autopay"]
pre = ColumnTransformer([
    ("num", Pipeline([("impute", SimpleImputer(strategy="median")), ("scale", StandardScaler())]), num),
    ("cat", OneHotEncoder(handle_unknown="ignore"), cat)])
pipe = Pipeline([("pre", pre), ("model", LogisticRegression(max_iter=1000))])
auc = cross_val_score(pipe, df[num + cat], df["churned"], cv=5, scoring="roc_auc").mean()
print(auc)
```

?? Reproduce the noise demo with `rng = np.random.default_rng(1)`, `X` of shape (120, 3000), `y = rng.integers(0, 2, 120)` (draw X first, then y). Store the leaky CV accuracy in `leaky` and the honest pipeline accuracy in `honest` (k=20, `cv=5`, default `LogisticRegression()`).
```python starter
import numpy as np
from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
leaky = honest = None
```
```python check
import numpy as np
from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
_r = np.random.default_rng(1); _X = _r.normal(size=(120, 3000)); _y = _r.integers(0, 2, 120)
_l = cross_val_score(LogisticRegression(), SelectKBest(f_classif, k=20).fit_transform(_X, _y), _y, cv=5).mean()
_h = cross_val_score(make_pipeline(SelectKBest(f_classif, k=20), LogisticRegression()), _X, _y, cv=5).mean()
assert leaky is not None and abs(leaky - _l) < 1e-9, f"leaky should be {_l:.3f}"
assert honest is not None and abs(honest - _h) < 1e-9, f"honest should be {_h:.3f}"
```
```python solution
import numpy as np
from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
rng = np.random.default_rng(1)
X = rng.normal(size=(120, 3000)); y = rng.integers(0, 2, 120)
leaky = cross_val_score(LogisticRegression(), SelectKBest(f_classif, k=20).fit_transform(X, y), y, cv=5).mean()
honest = cross_val_score(make_pipeline(SelectKBest(f_classif, k=20), LogisticRegression()), X, y, cv=5).mean()
print(leaky, honest)
```

Q: Predicting hospital readmission, a feature "discharge_medication_count_at_followup" gives AUC 0.98. Most likely:
- [ ] A great feature
- [x] Target leakage: it's recorded after the outcome window
- [ ] Underfitting
- [ ] Class imbalance
> Anything measured after the prediction moment is leakage.

Q: Where should `StandardScaler` be fitted?
- [ ] On the full dataset before splitting
- [x] On training rows only, inside a Pipeline
- [ ] On the test set
- [ ] It doesn't matter
> Otherwise test-set means and SDs leak into training.

Q: What does `handle_unknown="ignore"` in OneHotEncoder do?
- [ ] Drops rare categories in training
- [x] Encodes a category never seen in training as all zeros instead of crashing
- [ ] Ignores missing values
- [ ] Removes the column
> New categories appear in production all the time.

=== 38
## A tree is a flowchart of questions
A decision tree asks yes/no questions ("support_calls > 3?") and follows the branches to a leaf with a prediction. Training picks, at each step, the question that best separates the classes. It needs no scaling, handles interactions naturally, and is easy to explain.

```python
from sklearn.tree import DecisionTreeClassifier, export_text
from dsdata import churn
df = churn()
X = df[["tenure_months", "support_calls_90d", "late_payments_6m", "monthly_charge"]]; y = df["churned"]
tree = DecisionTreeClassifier(max_depth=3, random_state=0).fit(X, y)
print(export_text(tree, feature_names=list(X.columns), decimals=1))
```

## How it picks a question: Gini impurity
**Gini impurity** measures how mixed a group is: 1 − Σ pᵢ². A pure group (all churn or all stay) has Gini 0; a 50/50 group has 0.5. For each candidate split, compute the **weighted average Gini** of the two sides; choose the split that lowers it most.

```python
import numpy as np
def gini(y):
    p = np.bincount(y) / len(y)
    return 1 - np.sum(p ** 2)
y = np.array([1, 1, 1, 0, 0, 0, 0, 0])
x = np.array([9, 7, 6, 5, 3, 2, 2, 1])
print(f"gini before split: {gini(y):.3f}")
for t in [2.5, 4, 5.5]:
    l, r = y[x <= t], y[x > t]
    w = (len(l) * gini(l) + len(r) * gini(r)) / len(y)
    print(f"split x <= {t}: weighted gini {w:.3f}")
```

## Trees overfit unless restrained
Left alone, a tree keeps splitting until every leaf is pure, memorising noise. Control it with `max_depth`, `min_samples_leaf` (each leaf needs at least this many rows) or `ccp_alpha` (cost-complexity pruning).

```python
import matplotlib.pyplot as plt
from sklearn.tree import DecisionTreeClassifier, plot_tree
from dsdata import churn
df = churn()
X = df[["tenure_months", "support_calls_90d", "late_payments_6m"]]; y = df["churned"]
tree = DecisionTreeClassifier(max_depth=2, random_state=0).fit(X, y)
fig, ax = plt.subplots(figsize=(9, 4))
plot_tree(tree, feature_names=list(X.columns), class_names=["stay", "churn"], filled=True, impurity=False, proportion=True, ax=ax)
plt.tight_layout()
```

!> Trees are unstable: a small change in data can produce a completely different tree. That weakness is exactly what forests (Day 39) and boosting (Day 40) fix.

?? Write `gini(y)` for an integer label array, and `weighted_gini(x, y, t)` that returns the weighted Gini of the split `x <= t` versus `x > t`.
```python starter
import numpy as np
def gini(y):
    pass
def weighted_gini(x, y, t):
    pass
```
```python check
import numpy as np
assert abs(gini(np.array([0, 0, 1, 1])) - 0.5) < 1e-12 and abs(gini(np.array([1, 1, 1]))) < 1e-12, "gini = 1 - sum(p^2)"
_x = np.array([1, 2, 3, 4, 5, 6]); _y = np.array([0, 0, 1, 0, 1, 1])
assert abs(weighted_gini(_x, _y, 3) - (3 * (1 - (2/3)**2 - (1/3)**2) * 2) / 6) < 1e-9, "weight each side's gini by its share of rows"
```
```python solution
import numpy as np
def gini(y):
    p = np.bincount(y) / len(y)
    return 1 - np.sum(p ** 2)
def weighted_gini(x, y, t):
    l, r = y[x <= t], y[x > t]
    return (len(l) * gini(l) + len(r) * gini(r)) / len(y)
```

?? Write `best_split(x, y)` that tries every midpoint between consecutive distinct sorted values of `x` and returns the threshold with the lowest weighted Gini. (You can reuse your functions above; define them again here.)
```python starter
import numpy as np
def best_split(x, y):
    pass
```
```python check
import numpy as np
from sklearn.tree import DecisionTreeClassifier
_r = np.random.default_rng(3); _x = _r.normal(size=200).round(2); _y = (_x + _r.normal(0, .7, 200) > .3).astype(int)
_t = best_split(_x, _y)
_st = DecisionTreeClassifier(max_depth=1).fit(_x.reshape(-1, 1), _y).tree_.threshold[0]
def _wg(t):
    l, r = _y[_x <= t], _y[_x > t]
    g = lambda a: 1 - np.sum((np.bincount(a, minlength=2) / len(a)) ** 2)
    return (len(l) * g(l) + len(r) * g(r)) / len(_y)
assert _t is not None and abs(_wg(_t) - _wg(_st)) < 1e-9, f"your split isn't the best one; sklearn splits at {_st:.3f}"
```
```python solution
import numpy as np
def gini(y):
    p = np.bincount(y) / len(y)
    return 1 - np.sum(p ** 2)
def best_split(x, y):
    v = np.unique(x)
    best_t, best_w = None, np.inf
    for t in (v[:-1] + v[1:]) / 2:
        l, r = y[x <= t], y[x > t]
        w = (len(l) * gini(l) + len(r) * gini(r)) / len(y)
        if w < best_w:
            best_t, best_w = t, w
    return best_t
```

Q: Gini impurity of a group with 80% class A and 20% class B:
- [ ] 0.20
- [x] 0.32
- [ ] 0.50
- [ ] 0.80
> 1 − (0.64 + 0.04) = 0.32.

Q: Do decision trees need feature scaling?
- [ ] Yes, always
- [x] No: splits depend only on the order of values
- [ ] Only for categorical features
- [ ] Only with Gini
> Multiplying a column by 1000 moves the threshold but not the split.

Q: A fully grown tree scores 100% on training data. The fix is:
- [ ] Add more depth
- [x] Limit depth or set min_samples_leaf
- [ ] Scale the features
- [ ] Remove the target
> Restraining growth trades a little bias for much less variance.

=== 39
## The wisdom of many noisy trees
One tree is unstable. A **random forest** trains hundreds of trees, each on a **bootstrap sample** (rows drawn with replacement) and each split considering only a **random subset of features**. Averaging many different, decent trees cancels their individual errors. This is **bagging** (bootstrap aggregating) plus feature randomness.

```python
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import cross_val_score
from dsdata import comp
tr = comp.train.copy()
tr["purpose"] = tr["purpose"].astype("category").cat.codes
X = tr.drop(columns=["id", "default"]).fillna(-1); y = tr["default"]
tree = DecisionTreeClassifier(min_samples_leaf=5, random_state=0)
forest = RandomForestClassifier(n_estimators=100, min_samples_leaf=5, random_state=0)
print(f"one tree   CV AUC: {cross_val_score(tree, X, y, cv=3, scoring='roc_auc').mean():.3f}")
print(f"100 trees  CV AUC: {cross_val_score(forest, X, y, cv=3, scoring='roc_auc').mean():.3f}")
```

## Out-of-bag score: free validation
Each bootstrap sample leaves out about 37% of rows. Each row can be predicted by only the trees that never saw it, giving the **out-of-bag (OOB) score**: a validation estimate with no separate split.

```python
from sklearn.ensemble import RandomForestClassifier
from dsdata import comp
tr = comp.train.copy()
tr["purpose"] = tr["purpose"].astype("category").cat.codes
X = tr.drop(columns=["id", "default"]).fillna(-1); y = tr["default"]
rf = RandomForestClassifier(n_estimators=150, min_samples_leaf=5, oob_score=True, random_state=0).fit(X, y)
print(f"OOB accuracy: {rf.oob_score_:.3f}")
```

## Which features matter? Two answers
`feature_importances_` (impurity-based) is fast but biased toward features with many unique values. **Permutation importance** shuffles one column on held-out data and measures how much the score drops: slower, but honest.

```python
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.inspection import permutation_importance
from sklearn.model_selection import train_test_split
from dsdata import comp
tr = comp.train.copy()
tr["purpose"] = tr["purpose"].astype("category").cat.codes
X = tr.drop(columns=["id", "default"]).fillna(-1); y = tr["default"]
Xa, Xb, ya, yb = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)
rf = RandomForestClassifier(n_estimators=100, min_samples_leaf=5, random_state=0).fit(Xa, ya)
perm = permutation_importance(rf, Xb, yb, scoring="roc_auc", n_repeats=3, random_state=0)
print(pd.DataFrame({"impurity": rf.feature_importances_, "permutation": perm.importances_mean}, index=X.columns)
      .sort_values("permutation", ascending=False).round(4))
```

| Setting | What it does | Typical |
|---|---|---|
| `n_estimators` | number of trees; more is never worse, just slower | 200–1000 |
| `max_features` | features tried per split; lower = more diverse trees | "sqrt" |
| `min_samples_leaf` | smooths leaves, reduces overfitting | 1–20 |

?? Fit `RandomForestClassifier(n_estimators=150, min_samples_leaf=5, oob_score=True, random_state=0)` on `X, y` and store the OOB accuracy in `oob`.
```python starter
from sklearn.ensemble import RandomForestClassifier
from dsdata import comp
tr = comp.train.copy()
tr["purpose"] = tr["purpose"].astype("category").cat.codes
X = tr.drop(columns=["id", "default"]).fillna(-1); y = tr["default"]
oob = None
```
```python check
from sklearn.ensemble import RandomForestClassifier
_o = RandomForestClassifier(n_estimators=150, min_samples_leaf=5, oob_score=True, random_state=0).fit(X, y).oob_score_
assert oob is not None and abs(oob - _o) < 1e-9, f"oob should be {_o:.4f}"
```
```python solution
from sklearn.ensemble import RandomForestClassifier
from dsdata import comp
tr = comp.train.copy()
tr["purpose"] = tr["purpose"].astype("category").cat.codes
X = tr.drop(columns=["id", "default"]).fillna(-1); y = tr["default"]
oob = RandomForestClassifier(n_estimators=150, min_samples_leaf=5, oob_score=True, random_state=0).fit(X, y).oob_score_
print(oob)
```

?? Using the permutation-importance example's split and forest, store the name of the feature with the highest mean permutation importance in `top`, and the name with the lowest in `bottom`.
```python starter
from sklearn.ensemble import RandomForestClassifier
from sklearn.inspection import permutation_importance
from sklearn.model_selection import train_test_split
from dsdata import comp
tr = comp.train.copy()
tr["purpose"] = tr["purpose"].astype("category").cat.codes
X = tr.drop(columns=["id", "default"]).fillna(-1); y = tr["default"]
Xa, Xb, ya, yb = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)
top = bottom = None
```
```python check
from sklearn.ensemble import RandomForestClassifier
from sklearn.inspection import permutation_importance
_rf = RandomForestClassifier(n_estimators=100, min_samples_leaf=5, random_state=0).fit(Xa, ya)
_m = permutation_importance(_rf, Xb, yb, scoring="roc_auc", n_repeats=3, random_state=0).importances_mean
assert top == X.columns[_m.argmax()], f"top should be {X.columns[_m.argmax()]}"
assert bottom == X.columns[_m.argmin()], f"bottom should be {X.columns[_m.argmin()]}"
```
```python solution
from sklearn.ensemble import RandomForestClassifier
from sklearn.inspection import permutation_importance
from sklearn.model_selection import train_test_split
from dsdata import comp
tr = comp.train.copy()
tr["purpose"] = tr["purpose"].astype("category").cat.codes
X = tr.drop(columns=["id", "default"]).fillna(-1); y = tr["default"]
Xa, Xb, ya, yb = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)
rf = RandomForestClassifier(n_estimators=100, min_samples_leaf=5, random_state=0).fit(Xa, ya)
m = permutation_importance(rf, Xb, yb, scoring="roc_auc", n_repeats=3, random_state=0).importances_mean
top, bottom = X.columns[m.argmax()], X.columns[m.argmin()]
print(top, bottom)
```

Q: Why does a random forest consider only a random subset of features at each split?
- [ ] To train faster only
- [x] To make trees different from each other, so averaging cancels more error
- [ ] To remove useless features
- [ ] To reduce bias
> If one feature dominates, every tree would look the same without this.

Q: Adding more trees to a random forest:
- [ ] Causes overfitting
- [x] Never hurts accuracy, only adds compute; the score plateaus
- [ ] Always improves accuracy a lot
- [ ] Reduces bias sharply
> Averaging more independent-ish trees only lowers variance.

Q: An ID-like column ranks first in impurity importance but near zero in permutation importance. Trust:
- [ ] Impurity importance
- [x] Permutation importance
- [ ] Neither, ever
- [ ] Both equally
> Impurity importance is inflated for high-cardinality features.

=== 40
## Boosting: learn from your mistakes
Forests build trees **independently** and average them. **Boosting** builds trees **one after another**, each new small tree fitting the **errors (residuals)** of everything so far. A small **learning rate** means each tree fixes only a little, which generalises better.

```python
import numpy as np
import matplotlib.pyplot as plt
from sklearn.tree import DecisionTreeRegressor
rng = np.random.default_rng(0)
x = np.sort(rng.uniform(0, 10, 200)).reshape(-1, 1)
y = np.sin(x).ravel() * 3 + rng.normal(0, .5, 200)
pred = np.full(len(y), y.mean())
fig, ax = plt.subplots(figsize=(7.5, 3.4)); ax.scatter(x, y, s=6, color="#bbb")
for i in range(1, 101):
    tree = DecisionTreeRegressor(max_depth=2, random_state=0).fit(x, y - pred)
    pred += 0.1 * tree.predict(x)
    if i in (1, 10, 100):
        ax.plot(x, pred, lw=2, label=f"after {i} trees")
ax.legend(); ax.set_title("Each small tree fixes part of what's left", loc="left"); plt.tight_layout()
```

## Gradient boosting, in one sentence
For any differentiable loss, the residual generalises to the **negative gradient** of the loss. For squared error it's literally y − prediction; for log-loss it's y − probability. That is why it's called **gradient** boosting.

## The production version: HistGradientBoosting
LightGBM, XGBoost and CatBoost win most tabular competitions. sklearn's `HistGradientBoostingClassifier` uses the same histogram trick as LightGBM, handles missing values natively and supports categorical features. It runs here in the browser; the others are worth installing on your laptop.

```python
from sklearn.ensemble import HistGradientBoostingClassifier, RandomForestClassifier
from sklearn.model_selection import cross_val_score
from dsdata import comp
tr = comp.train.copy()
tr["purpose"] = tr["purpose"].astype("category").cat.codes
X = tr.drop(columns=["id", "default"]); y = tr["default"]
is_cat = [c == "purpose" for c in X.columns]
hgb = HistGradientBoostingClassifier(learning_rate=0.05, max_iter=300, categorical_features=is_cat, random_state=0)
print(f"HistGradientBoosting CV AUC: {cross_val_score(hgb, X, y, cv=3, scoring='roc_auc').mean():.4f}")
print(f"Random forest        CV AUC: {cross_val_score(RandomForestClassifier(150, min_samples_leaf=5, random_state=0), X.fillna(-1), y, cv=3, scoring='roc_auc').mean():.4f}")
```

| | Random forest | Gradient boosting |
|---|---|---|
| Trees built | in parallel, independent | in sequence, each fixing the last |
| Tree size | deep | shallow (depth 3–8) |
| Reduces mostly | variance | bias |
| Tuning needed | little | more: learning rate, trees, depth |
| Overfits with more trees? | no | yes, use early stopping |

?? Write `boost(x, y, n_trees=50, lr=0.1)` for regression: start from `y.mean()`, then repeatedly fit `DecisionTreeRegressor(max_depth=2, random_state=0)` to the residuals and add `lr ×` its prediction. Return the final training predictions.
```python starter
import numpy as np
from sklearn.tree import DecisionTreeRegressor
def boost(x, y, n_trees=50, lr=0.1):
    pass
```
```python check
import numpy as np
from sklearn.tree import DecisionTreeRegressor
_r = np.random.default_rng(4); _x = _r.uniform(0, 10, 150).reshape(-1, 1); _y = np.sin(_x).ravel() + _r.normal(0, .3, 150)
_p = np.full(150, _y.mean())
for _ in range(30):
    _p += 0.2 * DecisionTreeRegressor(max_depth=2, random_state=0).fit(_x, _y - _p).predict(_x)
_o = boost(_x, _y, n_trees=30, lr=0.2)
assert _o is not None and np.allclose(_o, _p), "fit each tree to y minus current predictions, then add lr × tree prediction"
```
```python solution
import numpy as np
from sklearn.tree import DecisionTreeRegressor
def boost(x, y, n_trees=50, lr=0.1):
    pred = np.full(len(y), y.mean())
    for _ in range(n_trees):
        tree = DecisionTreeRegressor(max_depth=2, random_state=0).fit(x, y - pred)
        pred += lr * tree.predict(x)
    return pred
```

?? Hold out 25% of the competition training data (`random_state=0, stratify=y`). Fit `HistGradientBoostingClassifier(learning_rate=0.05, max_iter=300, categorical_features=is_cat, random_state=0)` on the rest and store the hold-out ROC-AUC in `auc`.
```python starter
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import roc_auc_score
from dsdata import comp
tr = comp.train.copy()
tr["purpose"] = tr["purpose"].astype("category").cat.codes
X = tr.drop(columns=["id", "default"]); y = tr["default"]
is_cat = [c == "purpose" for c in X.columns]
auc = None
```
```python check
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import roc_auc_score
_a, _b, _c, _d = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)
_m = HistGradientBoostingClassifier(learning_rate=0.05, max_iter=300, categorical_features=is_cat, random_state=0).fit(_a, _c)
_v = roc_auc_score(_d, _m.predict_proba(_b)[:, 1])
assert auc is not None and abs(auc - _v) < 1e-6, f"auc should be about {_v:.4f}"
```
```python solution
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import roc_auc_score
from dsdata import comp
tr = comp.train.copy()
tr["purpose"] = tr["purpose"].astype("category").cat.codes
X = tr.drop(columns=["id", "default"]); y = tr["default"]
is_cat = [c == "purpose" for c in X.columns]
Xa, Xb, ya, yb = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)
m = HistGradientBoostingClassifier(learning_rate=0.05, max_iter=300, categorical_features=is_cat, random_state=0).fit(Xa, ya)
auc = roc_auc_score(yb, m.predict_proba(Xb)[:, 1])
print(auc)
```

Q: In gradient boosting, each new tree is trained on:
- [ ] A bootstrap sample of the rows
- [x] The residuals (negative gradients) of the current ensemble
- [ ] A random subset of features only
- [ ] The original target
> That's the core difference from bagging.

Q: Lowering the learning rate usually requires:
- [x] More trees
- [ ] Fewer trees
- [ ] Deeper trees
- [ ] No other change
> Each tree contributes less, so you need more of them.

Q: Which mainly reduces bias?
- [ ] Random forest
- [x] Gradient boosting
- [ ] Bagging
- [ ] Pruning
> Boosting keeps correcting systematic errors.

=== 41
## What actually matters when tuning boosting
Gradient boosting has many settings, but a handful do most of the work. Tune in this order:

| Order | Setting (sklearn HGB / LightGBM) | Effect |
|---|---|---|
| 1 | `learning_rate` with early stopping on `max_iter` | smaller rate + more trees = better, slower |
| 2 | `max_leaf_nodes` / `num_leaves`, `max_depth` | tree complexity |
| 3 | `min_samples_leaf` / `min_child_samples` | smooths leaves, fights overfitting |
| 4 | `l2_regularization` / `lambda_l2` | shrinks leaf values |
| 5 | `max_features` / `colsample_bytree` (subsampling) | diversity, speed |

## Early stopping: let validation decide the number of trees
Train with many trees and watch a validation score; stop when it hasn't improved for N rounds. This replaces tuning the number of trees.

```python
import numpy as np
import matplotlib.pyplot as plt
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import log_loss
from dsdata import comp
tr = comp.train.copy()
tr["purpose"] = tr["purpose"].astype("category").cat.codes
X = tr.drop(columns=["id", "default"]).fillna(-1); y = tr["default"]
Xa, Xb, ya, yb = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)
gb = GradientBoostingClassifier(n_estimators=300, learning_rate=0.2, max_depth=4, random_state=0).fit(Xa, ya)
val = [log_loss(yb, p[:, 1]) for p in gb.staged_predict_proba(Xb)]
trn = [log_loss(ya, p[:, 1]) for p in gb.staged_predict_proba(Xa)]
fig, ax = plt.subplots(figsize=(7.5, 3.4))
ax.plot(trn, color="#999", label="train"); ax.plot(val, color="#e8251a", lw=2.5, label="validation")
ax.axvline(int(np.argmin(val)), ls="--", color="#333"); ax.set_xlabel("number of trees"); ax.set_ylabel("log-loss")
ax.set_title(f"Validation loss is lowest at {int(np.argmin(val)) + 1} trees, then rises: overfitting", loc="left")
ax.legend(); plt.tight_layout()
```

In HistGradientBoosting: `early_stopping=True, validation_fraction=0.1, n_iter_no_change=20`. In LightGBM/XGBoost: pass an eval set and `early_stopping_rounds`.

## Random search over the rest

```python
from scipy.stats import loguniform, randint
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.model_selection import RandomizedSearchCV, StratifiedKFold
from dsdata import comp
tr = comp.train.copy()
tr["purpose"] = tr["purpose"].astype("category").cat.codes
X = tr.drop(columns=["id", "default"]); y = tr["default"]
is_cat = [c == "purpose" for c in X.columns]
space = {"learning_rate": loguniform(0.02, 0.3), "max_leaf_nodes": randint(8, 64),
         "min_samples_leaf": randint(10, 200), "l2_regularization": loguniform(1e-3, 10)}
search = RandomizedSearchCV(HistGradientBoostingClassifier(max_iter=200, categorical_features=is_cat, random_state=0),
                            space, n_iter=8, cv=StratifiedKFold(3, shuffle=True, random_state=0), scoring="roc_auc", random_state=0)
search.fit(X, y)
print(f"best CV AUC {search.best_score_:.4f}")
print({k: round(v, 4) for k, v in search.best_params_.items()})
```

!> Optuna, a smarter search library that learns which regions are promising, is the industry favourite. It isn't available in the browser lab; on your laptop, `pip install optuna`, then write an `objective(trial)` that returns the CV score.

?? Using the early-stopping example's model and validation split, store the number of trees with the lowest validation log-loss in `best_n` (count from 1), and that loss in `best_loss`.
```python starter
import numpy as np
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import log_loss
from dsdata import comp
tr = comp.train.copy()
tr["purpose"] = tr["purpose"].astype("category").cat.codes
X = tr.drop(columns=["id", "default"]).fillna(-1); y = tr["default"]
Xa, Xb, ya, yb = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)
gb = GradientBoostingClassifier(n_estimators=300, learning_rate=0.2, max_depth=4, random_state=0).fit(Xa, ya)
best_n = best_loss = None
```
```python check
import numpy as np
from sklearn.metrics import log_loss
_v = [log_loss(yb, p[:, 1]) for p in gb.staged_predict_proba(Xb)]
assert best_n == int(np.argmin(_v)) + 1, f"best_n should be {int(np.argmin(_v)) + 1} (count from 1)"
assert best_loss is not None and abs(best_loss - min(_v)) < 1e-9, "best_loss should be the minimum validation log-loss"
```
```python solution
import numpy as np
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import log_loss
from dsdata import comp
tr = comp.train.copy()
tr["purpose"] = tr["purpose"].astype("category").cat.codes
X = tr.drop(columns=["id", "default"]).fillna(-1); y = tr["default"]
Xa, Xb, ya, yb = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)
gb = GradientBoostingClassifier(n_estimators=300, learning_rate=0.2, max_depth=4, random_state=0).fit(Xa, ya)
val = [log_loss(yb, p[:, 1]) for p in gb.staged_predict_proba(Xb)]
best_n = int(np.argmin(val)) + 1; best_loss = min(val)
print(best_n, best_loss)
```

?? Run the random search from the lesson (same space, `n_iter=8`, 3-fold stratified CV with `shuffle=True, random_state=0`, `random_state=0`). Store `search.best_score_` in `best_auc` and the best `learning_rate` in `best_lr`.
```python starter
from scipy.stats import loguniform, randint
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.model_selection import RandomizedSearchCV, StratifiedKFold
from dsdata import comp
tr = comp.train.copy()
tr["purpose"] = tr["purpose"].astype("category").cat.codes
X = tr.drop(columns=["id", "default"]); y = tr["default"]
is_cat = [c == "purpose" for c in X.columns]
best_auc = best_lr = None
```
```python check
assert best_auc is not None and 0.6 < best_auc < 1, "best_auc should be search.best_score_"
assert best_lr is not None and 0.02 <= best_lr <= 0.3, "best_lr should come from search.best_params_['learning_rate']"
assert abs(best_auc - search.best_score_) < 1e-12 and best_lr == search.best_params_["learning_rate"], "store values from the fitted search"
```
```python solution
from scipy.stats import loguniform, randint
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.model_selection import RandomizedSearchCV, StratifiedKFold
from dsdata import comp
tr = comp.train.copy()
tr["purpose"] = tr["purpose"].astype("category").cat.codes
X = tr.drop(columns=["id", "default"]); y = tr["default"]
is_cat = [c == "purpose" for c in X.columns]
space = {"learning_rate": loguniform(0.02, 0.3), "max_leaf_nodes": randint(8, 64),
         "min_samples_leaf": randint(10, 200), "l2_regularization": loguniform(1e-3, 10)}
search = RandomizedSearchCV(HistGradientBoostingClassifier(max_iter=200, categorical_features=is_cat, random_state=0),
                            space, n_iter=8, cv=StratifiedKFold(3, shuffle=True, random_state=0), scoring="roc_auc", random_state=0)
search.fit(X, y)
best_auc, best_lr = search.best_score_, search.best_params_["learning_rate"]
print(best_auc, best_lr)
```

Q: The best way to choose the number of boosting rounds is:
- [ ] Always 100
- [ ] Grid search from 10 to 10,000
- [x] Early stopping on a validation set
- [ ] As many as possible
> Validation loss tells you exactly when extra trees start overfitting.

Q: Validation loss falls then rises as trees are added, while training loss keeps falling. This shows:
- [ ] Underfitting
- [x] Overfitting after the minimum
- [ ] A bug
- [ ] Data leakage
> The gap widening is the signature of overfitting.

Q: Which setting should you usually tune first for boosting?
- [x] Learning rate with early stopping
- [ ] random_state
- [ ] The validation fraction
- [ ] verbose
> It sets the scale for everything else.
