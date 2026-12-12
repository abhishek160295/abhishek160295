=== 50
## Too many columns: dimensionality reduction
With 50 or 500 features you can't plot the data, distances get less meaningful, and models slow down. **Dimensionality reduction** squeezes many columns into a few new ones that keep most of the information.

## PCA: the directions of greatest spread
**Principal component analysis** finds new axes (components) that are combinations of the original columns. The first points in the direction where the data varies most; the second is the next-most, at right angles to the first; and so on. Keeping the first few components keeps most of the variance. Always scale first.

```python
import numpy as np
import matplotlib.pyplot as plt
from sklearn.datasets import load_breast_cancer
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler
X, y = load_breast_cancer(return_X_y=True)
Xs = StandardScaler().fit_transform(X)
pca = PCA().fit(Xs)
Z = pca.transform(Xs)[:, :2]
fig, ax = plt.subplots(1, 2, figsize=(10, 3.6))
ax[0].plot(np.arange(1, 31), np.cumsum(pca.explained_variance_ratio_), marker="o", ms=3)
ax[0].axhline(.9, ls="--", color="#999"); ax[0].set_xlabel("components kept"); ax[0].set_ylabel("variance explained")
ax[0].set_title("30 columns → 7 keep 90% of the information", loc="left")
ax[1].scatter(Z[:, 0], Z[:, 1], c=y, s=6, cmap="coolwarm"); ax[1].set_title("The data in its first 2 components", loc="left")
plt.tight_layout()
```

Under the hood PCA is the **singular value decomposition** (Day 18) of the centred data: the right singular vectors are the components, and squared singular values are proportional to the variance each explains.

## t-SNE and UMAP: pictures, not features
t-SNE and UMAP are non-linear methods built for **visualising** clusters in 2D. They keep close neighbours close but distort global distances and cluster sizes, so never read meaning into the gaps between clusters, and don't feed their output to a model. (UMAP isn't available in the browser lab; t-SNE is.)

```python
import matplotlib.pyplot as plt
from sklearn.datasets import load_digits
from sklearn.manifold import TSNE
X, y = load_digits(return_X_y=True)
Z = TSNE(n_components=2, init="pca", perplexity=30, random_state=0).fit_transform(X[:800])
fig, ax = plt.subplots(figsize=(6, 4.5))
sc = ax.scatter(Z[:, 0], Z[:, 1], c=y[:800], cmap="tab10", s=6); fig.colorbar(sc)
ax.set_title("Handwritten digits (64 pixels each) placed in 2D by t-SNE", loc="left"); plt.tight_layout()
```

## Anomaly detection: finding the odd ones
Fraud, faulty sensors and data errors are rare and look different from normal rows. **Isolation Forest** builds random trees that split on random values; unusual points get isolated in very few splits, so a short average path means anomalous.

```python
import numpy as np
from sklearn.ensemble import IsolationForest
from dsdata import comp
tr = comp.train.copy()
tr["emi_to_income"] = (tr["loan_amount"] / 36) / (tr["income"] / 12)
X = tr[["income", "loan_amount", "emi_to_income", "age", "credit_score"]]
iso = IsolationForest(contamination=0.01, random_state=0).fit(X)
tr["anomaly"] = iso.predict(X) == -1
print(f"flagged {tr['anomaly'].sum()} rows")
print(tr.groupby("anomaly")[["income", "loan_amount", "emi_to_income", "credit_score", "default"]].mean().round(2))
```

?? Implement `pca_ratio(X)`: centre the columns, use `np.linalg.svd(Xc, full_matrices=False)`, and return the explained-variance ratio of every component (squared singular values ÷ their sum).
```python starter
import numpy as np
def pca_ratio(X):
    pass
```
```python check
import numpy as np
from sklearn.decomposition import PCA
from sklearn.datasets import load_wine
from sklearn.preprocessing import StandardScaler
_X = StandardScaler().fit_transform(load_wine().data)
_r = pca_ratio(_X)
assert _r is not None and np.allclose(np.asarray(_r), PCA().fit(_X).explained_variance_ratio_), "ratio = s**2 / sum(s**2) after centring"
```
```python solution
import numpy as np
def pca_ratio(X):
    Xc = X - X.mean(axis=0)
    s = np.linalg.svd(Xc, full_matrices=False)[1]
    return s ** 2 / np.sum(s ** 2)
```

?? On the scaled breast-cancer features, store the smallest number of PCA components needed to explain at least 95% of the variance in `n95`. Then fit `IsolationForest(contamination=0.02, random_state=0)` on the same scaled data and store the number of rows it flags in `n_flagged`.
```python starter
import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.decomposition import PCA
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
X, y = load_breast_cancer(return_X_y=True)
Xs = StandardScaler().fit_transform(X)
n95 = n_flagged = None
```
```python check
import numpy as np
from sklearn.decomposition import PCA
from sklearn.ensemble import IsolationForest
_c = np.cumsum(PCA().fit(Xs).explained_variance_ratio_)
assert n95 == int(np.argmax(_c >= 0.95)) + 1, f"n95 should be {int(np.argmax(_c >= 0.95)) + 1}"
assert n_flagged == int((IsolationForest(contamination=0.02, random_state=0).fit(Xs).predict(Xs) == -1).sum()), "count rows where predict(...) == -1"
```
```python solution
import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.decomposition import PCA
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
X, y = load_breast_cancer(return_X_y=True)
Xs = StandardScaler().fit_transform(X)
cum = np.cumsum(PCA().fit(Xs).explained_variance_ratio_)
n95 = int(np.argmax(cum >= 0.95)) + 1
n_flagged = int((IsolationForest(contamination=0.02, random_state=0).fit(Xs).predict(Xs) == -1).sum())
print(n95, n_flagged)
```

Q: Why scale before PCA?
- [ ] PCA needs normal data
- [x] Otherwise the largest-unit column dominates the first component
- [ ] To remove outliers
- [ ] It's faster
> PCA chases variance, and variance depends on units.

Q: In a t-SNE plot, cluster A is far from cluster B. You can conclude:
- [ ] A and B are very different
- [x] Little: t-SNE doesn't preserve global distances
- [ ] A has more points
- [ ] The model is wrong
> Read only the local neighbourhood structure.

Q: Isolation Forest flags a point as anomalous when:
- [ ] It's near the mean
- [x] Random splits isolate it in very few steps
- [ ] It has missing values
- [ ] Its label is 1
> Rare, different points are easy to separate.

=== 51
## Your offline Kaggle competition
For the next five days you compete in a realistic competition that runs entirely in the lab: **predict which loans default**. `comp.train` has 9,000 labelled loans; `comp.test` has 5,000 without labels. `comp.submit(probabilities)` scores you on a **public** leaderboard (30% of test) and also records a hidden **private** score (the other 70%), revealed on Day 58. Exactly like Kaggle.

```python
from dsdata import comp
print(comp.__doc__)
print(comp.train.shape, comp.test.shape)
print(comp.train.head())
print(f"\ndefault rate: {comp.train['default'].mean():.3f}")
print(comp.train.isna().sum()[lambda s: s > 0])
```

## The winning workflow
1. **Understand** the data and the metric (ROC-AUC: ranking quality).
2. **Build a trustworthy CV** that mirrors the test split. Trust your CV over the public leaderboard.
3. **Baseline** fast, submit, confirm CV and leaderboard agree.
4. **Iterate**: one change at a time, logged with its CV score.
5. **Ensemble** at the end.

## Step 1: a fast baseline

```python
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
from dsdata import comp
num = ["income", "loan_amount", "age", "credit_score", "employment_years", "city_tier", "previous_defaults"]
cat = ["purpose"]
pre = ColumnTransformer([("num", Pipeline([("imp", SimpleImputer(strategy="median")), ("sc", StandardScaler())]), num),
                         ("cat", OneHotEncoder(handle_unknown="ignore"), cat)])
baseline = Pipeline([("pre", pre), ("lr", LogisticRegression(max_iter=1000))])
cv = StratifiedKFold(5, shuffle=True, random_state=42)
scores = cross_val_score(baseline, comp.train[num + cat], comp.train["default"], cv=cv, scoring="roc_auc")
print(f"baseline CV AUC {scores.mean():.4f} ± {scores.std():.4f}")
baseline.fit(comp.train[num + cat], comp.train["default"])
comp.submit(baseline.predict_proba(comp.test[num + cat])[:, 1], "logistic baseline")
```

!> Keep a **log**: every experiment, its CV score and its public score. Top Kagglers win by running many small, well-measured experiments.

?? Build the baseline pipeline above, store its 5-fold CV AUC mean (`StratifiedKFold(5, shuffle=True, random_state=42)`) in `cv_auc`, fit it on all of `comp.train`, submit test probabilities, and store the public score `comp.submit` returns in `public_auc`.
```python starter
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
from dsdata import comp
num = ["income", "loan_amount", "age", "credit_score", "employment_years", "city_tier", "previous_defaults"]
cat = ["purpose"]
cv_auc = public_auc = None
```
```python check
assert cv_auc is not None and 0.6 < cv_auc < 0.95, "cv_auc should be the mean CV ROC-AUC"
assert public_auc is not None and abs(public_auc - comp.history[-1][1]) < 1e-3, "store the value comp.submit returns"
assert abs(public_auc - cv_auc) < 0.05, "CV and public scores should agree within a few points"
```
```python solution
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
from dsdata import comp
num = ["income", "loan_amount", "age", "credit_score", "employment_years", "city_tier", "previous_defaults"]
cat = ["purpose"]
pre = ColumnTransformer([("num", Pipeline([("imp", SimpleImputer(strategy="median")), ("sc", StandardScaler())]), num),
                         ("cat", OneHotEncoder(handle_unknown="ignore"), cat)])
baseline = Pipeline([("pre", pre), ("lr", LogisticRegression(max_iter=1000))])
cv = StratifiedKFold(5, shuffle=True, random_state=42)
cv_auc = cross_val_score(baseline, comp.train[num + cat], comp.train["default"], cv=cv, scoring="roc_auc").mean()
baseline.fit(comp.train[num + cat], comp.train["default"])
public_auc = comp.submit(baseline.predict_proba(comp.test[num + cat])[:, 1], "logistic baseline")
```

Q: Your CV says 0.80 and the public leaderboard says 0.83. You should:
- [ ] Trust the leaderboard
- [x] Trust CV: the public board is only 30% of the test set and noisy
- [ ] Stop submitting
- [ ] Use the test set for training
> Chasing the public board is how people drop hundreds of places on the private one.

Q: ROC-AUC rewards a model for:
- [ ] Exact probabilities
- [x] Ranking defaulters above non-defaulters
- [ ] High accuracy at 0.5
- [ ] Few false positives only
> Any monotonic transform of the scores gives the same AUC.

=== 52
## A CV you can trust, a feature function you can reuse
Put feature engineering in **one function** applied identically to train and test. Then every experiment is one line, and train/test can never drift apart.

```python
import numpy as np
from dsdata import comp
def make_features(df):
    out = df.copy()
    out["emi"] = out["loan_amount"] / 36
    out["emi_to_income"] = out["emi"] / (out["income"] / 12)
    out["log_emi_to_income"] = np.log1p(out["emi_to_income"])
    out["log_income"] = np.log(out["income"])
    out["log_loan"] = np.log(out["loan_amount"])
    out["emp_missing"] = out["employment_years"].isna().astype(int)
    return out
tr, te = make_features(comp.train), make_features(comp.test)
print(tr[["emi_to_income", "log_emi_to_income", "emp_missing"]].describe().round(3))
```

## A reusable scorer

```python
from sklearn.model_selection import StratifiedKFold, cross_val_score
def cv_auc(model, X, y, seed=42):
    s = cross_val_score(model, X, y, cv=StratifiedKFold(5, shuffle=True, random_state=seed), scoring="roc_auc")
    return round(s.mean(), 4), round(s.std(), 4)
```

## Experiment: does the ratio help a boosted model too?

```python
import numpy as np
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.model_selection import StratifiedKFold, cross_val_score
from dsdata import comp
def make_features(df):
    out = df.copy()
    out["emi_to_income"] = (out["loan_amount"] / 36) / (out["income"] / 12)
    out["emp_missing"] = out["employment_years"].isna().astype(int)
    out["purpose"] = out["purpose"].map({"home": 0, "car": 1, "education": 2, "personal": 3, "business": 4})
    return out
tr = make_features(comp.train); y = tr["default"]
raw = ["income", "loan_amount", "age", "credit_score", "employment_years", "city_tier", "previous_defaults", "purpose"]
cv = StratifiedKFold(5, shuffle=True, random_state=42)
for name, cols in [("raw", raw), ("+ ratio", raw + ["emi_to_income", "emp_missing"])]:
    m = HistGradientBoostingClassifier(learning_rate=0.05, max_iter=300, categorical_features=[c == "purpose" for c in cols], random_state=0)
    print(f"{name:<8} CV AUC {cross_val_score(m, tr[cols], y, cv=cv, scoring='roc_auc').mean():.4f}")
```

?? Write `make_features(df)` that returns a copy with: `emi_to_income`, `log_emi_to_income` (log1p), `emp_missing` (0/1) and `purpose` mapped to integers `{"home": 0, "car": 1, "education": 2, "personal": 3, "business": 4}`. It must not change the input DataFrame.
```python starter
import numpy as np
from dsdata import comp
def make_features(df):
    pass
```
```python check
import numpy as np
from dsdata import comp
_o = make_features(comp.train)
assert _o is not None and comp.train["purpose"].isin(["home"]).any(), "return a copy; don't modify comp.train"
assert np.allclose(_o["emi_to_income"], (comp.train["loan_amount"] / 36) / (comp.train["income"] / 12)), "emi_to_income is wrong"
assert np.allclose(_o["log_emi_to_income"], np.log1p(_o["emi_to_income"])), "log_emi_to_income should be log1p"
assert (_o["emp_missing"] == comp.train["employment_years"].isna().astype(int)).all(), "emp_missing is wrong"
assert set(_o["purpose"].unique()) == {0, 1, 2, 3, 4}, "map purpose to 0-4"
```
```python solution
import numpy as np
from dsdata import comp
def make_features(df):
    out = df.copy()
    out["emi_to_income"] = (out["loan_amount"] / 36) / (out["income"] / 12)
    out["log_emi_to_income"] = np.log1p(out["emi_to_income"])
    out["emp_missing"] = out["employment_years"].isna().astype(int)
    out["purpose"] = out["purpose"].map({"home": 0, "car": 1, "education": 2, "personal": 3, "business": 4})
    return out
```

?? Using your `make_features` (define it again here), fit `HistGradientBoostingClassifier(learning_rate=0.05, max_iter=300, categorical_features=is_cat, random_state=0)` on all engineered training rows using `cols`, submit test probabilities with the note `"hgb + ratio"`, and store the public score in `public_auc`.
```python starter
import numpy as np
from sklearn.ensemble import HistGradientBoostingClassifier
from dsdata import comp
cols = ["income", "loan_amount", "age", "credit_score", "employment_years", "city_tier", "previous_defaults", "purpose", "emi_to_income", "emp_missing"]
is_cat = [c == "purpose" for c in cols]
public_auc = None
```
```python check
assert public_auc is not None and comp.history[-1][0] == "hgb + ratio" and abs(public_auc - comp.history[-1][1]) < 1e-3, "submit with the note 'hgb + ratio' and store the returned score"
assert public_auc > 0.7, "the score looks too low; check the features match between train and test"
```
```python solution
import numpy as np
from sklearn.ensemble import HistGradientBoostingClassifier
from dsdata import comp
def make_features(df):
    out = df.copy()
    out["emi_to_income"] = (out["loan_amount"] / 36) / (out["income"] / 12)
    out["log_emi_to_income"] = np.log1p(out["emi_to_income"])
    out["emp_missing"] = out["employment_years"].isna().astype(int)
    out["purpose"] = out["purpose"].map({"home": 0, "car": 1, "education": 2, "personal": 3, "business": 4})
    return out
cols = ["income", "loan_amount", "age", "credit_score", "employment_years", "city_tier", "previous_defaults", "purpose", "emi_to_income", "emp_missing"]
is_cat = [c == "purpose" for c in cols]
tr, te = make_features(comp.train), make_features(comp.test)
m = HistGradientBoostingClassifier(learning_rate=0.05, max_iter=300, categorical_features=is_cat, random_state=0).fit(tr[cols], tr["default"])
public_auc = comp.submit(m.predict_proba(te[cols])[:, 1], "hgb + ratio")
```

Q: Why put feature engineering in one function?
- [ ] It runs faster
- [x] Train and test get exactly the same transformations, every time
- [ ] Kaggle requires it
- [ ] It prevents overfitting
> Mismatched train/test features are a classic silent bug.

Q: A change improves CV by 0.0004 with a fold std of 0.008. You should:
- [ ] Celebrate
- [x] Treat it as noise unless it holds across several seeds
- [ ] Submit immediately
- [ ] Remove CV
> Improvements smaller than the noise aren't real yet.

=== 53
## Tune the model you'll actually use
With features fixed, tune the boosted model. Work coarse to fine: a random search first, then nudge the best settings. Use the **same CV splits** for every trial so scores are comparable.

```python
import numpy as np
from scipy.stats import loguniform, randint
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.model_selection import RandomizedSearchCV, StratifiedKFold
from dsdata import comp
def make_features(df):
    out = df.copy()
    out["emi_to_income"] = (out["loan_amount"] / 36) / (out["income"] / 12)
    out["emp_missing"] = out["employment_years"].isna().astype(int)
    out["purpose"] = out["purpose"].map({"home": 0, "car": 1, "education": 2, "personal": 3, "business": 4})
    return out
cols = ["income", "loan_amount", "age", "credit_score", "employment_years", "city_tier", "previous_defaults", "purpose", "emi_to_income", "emp_missing"]
tr = make_features(comp.train)
space = {"learning_rate": loguniform(0.02, 0.2), "max_leaf_nodes": randint(6, 40),
         "min_samples_leaf": randint(20, 300), "l2_regularization": loguniform(1e-3, 10), "max_iter": randint(150, 400)}
search = RandomizedSearchCV(HistGradientBoostingClassifier(categorical_features=[c == "purpose" for c in cols], random_state=0),
                            space, n_iter=10, cv=StratifiedKFold(3, shuffle=True, random_state=42), scoring="roc_auc", random_state=1)
search.fit(tr[cols], tr["default"])
print(f"best CV AUC {search.best_score_:.4f}")
print({k: (round(v, 4) if isinstance(v, float) else v) for k, v in search.best_params_.items()})
```

## Simpler models deserve tuning too
A well-regularised logistic regression with good features is often within a point of boosting, is far easier to explain to a credit committee, and becomes a valuable **ensemble partner** on Day 55.

!> On a laptop, the same search with LightGBM and Optuna runs hundreds of trials in minutes. The principles are identical.

?? Run the search above (`n_iter=10`, 3-fold stratified CV with `random_state=42`, search `random_state=1`). Store `best_auc` (the best CV score), refit is automatic: submit `search.predict_proba` on the engineered test set with the note `"tuned hgb"`, and store the public score in `public_auc`.
```python starter
import numpy as np
from scipy.stats import loguniform, randint
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.model_selection import RandomizedSearchCV, StratifiedKFold
from dsdata import comp
def make_features(df):
    out = df.copy()
    out["emi_to_income"] = (out["loan_amount"] / 36) / (out["income"] / 12)
    out["emp_missing"] = out["employment_years"].isna().astype(int)
    out["purpose"] = out["purpose"].map({"home": 0, "car": 1, "education": 2, "personal": 3, "business": 4})
    return out
cols = ["income", "loan_amount", "age", "credit_score", "employment_years", "city_tier", "previous_defaults", "purpose", "emi_to_income", "emp_missing"]
best_auc = public_auc = None
```
```python check
assert best_auc is not None and 0.7 < best_auc < 1, "best_auc should be search.best_score_"
assert public_auc is not None and comp.history[-1][0] == "tuned hgb" and abs(public_auc - comp.history[-1][1]) < 1e-3, "submit with the note 'tuned hgb'"
```
```python solution
import numpy as np
from scipy.stats import loguniform, randint
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.model_selection import RandomizedSearchCV, StratifiedKFold
from dsdata import comp
def make_features(df):
    out = df.copy()
    out["emi_to_income"] = (out["loan_amount"] / 36) / (out["income"] / 12)
    out["emp_missing"] = out["employment_years"].isna().astype(int)
    out["purpose"] = out["purpose"].map({"home": 0, "car": 1, "education": 2, "personal": 3, "business": 4})
    return out
cols = ["income", "loan_amount", "age", "credit_score", "employment_years", "city_tier", "previous_defaults", "purpose", "emi_to_income", "emp_missing"]
tr, te = make_features(comp.train), make_features(comp.test)
space = {"learning_rate": loguniform(0.02, 0.2), "max_leaf_nodes": randint(6, 40),
         "min_samples_leaf": randint(20, 300), "l2_regularization": loguniform(1e-3, 10), "max_iter": randint(150, 400)}
search = RandomizedSearchCV(HistGradientBoostingClassifier(categorical_features=[c == "purpose" for c in cols], random_state=0),
                            space, n_iter=10, cv=StratifiedKFold(3, shuffle=True, random_state=42), scoring="roc_auc", random_state=1)
search.fit(tr[cols], tr["default"])
best_auc = search.best_score_
public_auc = comp.submit(search.predict_proba(te[cols])[:, 1], "tuned hgb")
```

Q: Why use the same CV splits for every tuning trial?
- [ ] It's faster
- [x] So differences in score come from the settings, not from different splits
- [ ] To avoid leakage
- [ ] sklearn requires it
> Comparable measurements need the same ruler.

Q: Tuning usually adds less than:
- [x] Good features and a correct CV setup
- [ ] Changing random_state
- [ ] Removing rows
- [ ] Rounding predictions
> Tuning polishes; features and validation decide the result.

=== 54
## Features, round 2: think like a credit officer
Ask what makes a loan risky in real life, then test each idea with CV. Candidates:
- **Young borrower with a heavy EMI**: inexperience plus stretch.
- **Purpose × city tier** target-encoded out-of-fold (Day 45).
- **Credit score bands** (below 650 is risky in Indian lending).
- **Loan relative to peers** of the same purpose.

```python
import numpy as np
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import StratifiedKFold, cross_val_score
from dsdata import comp
def make_features(df):
    out = df.copy()
    out["emi_to_income"] = (out["loan_amount"] / 36) / (out["income"] / 12)
    out["log_emi"] = np.log1p(out["emi_to_income"])
    out["young_heavy"] = ((out["age"] < 26) & (out["emi_to_income"] > 0.4)).astype(int)
    out["low_score"] = (out["credit_score"] < 650).astype(int)
    out["purpose_risky"] = out["purpose"].isin(["personal", "business"]).astype(int)
    out["emp_missing"] = out["employment_years"].isna().astype(int)
    return out
tr = make_features(comp.train); y = tr["default"]
base = ["log_emi", "credit_score", "previous_defaults", "employment_years", "city_tier", "purpose_risky", "emp_missing"]
cv = StratifiedKFold(5, shuffle=True, random_state=42)
lr = make_pipeline(SimpleImputer(strategy="median"), StandardScaler(), LogisticRegression(max_iter=1000))
for extra in [[], ["young_heavy"], ["young_heavy", "low_score"]]:
    print(f"logistic + {extra or 'nothing'}: {cross_val_score(lr, tr[base + extra], y, cv=cv, scoring='roc_auc').mean():.4f}")
```

!> Logistic regression can't build "young AND heavy EMI" on its own; trees can. That's why an interaction flag helps the linear model more, and why the two models make **different mistakes**, which is what ensembling exploits tomorrow.

?? Add `young_heavy` (1 when age < 26 and `emi_to_income` > 0.4) to `make_features`. Store the 5-fold CV AUC of the logistic pipeline on `base` in `auc_before` and on `base + ["young_heavy"]` in `auc_after` (CV: `StratifiedKFold(5, shuffle=True, random_state=42)`).
```python starter
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import StratifiedKFold, cross_val_score
from dsdata import comp
def make_features(df):
    out = df.copy()
    out["emi_to_income"] = (out["loan_amount"] / 36) / (out["income"] / 12)
    out["log_emi"] = np.log1p(out["emi_to_income"])
    out["purpose_risky"] = out["purpose"].isin(["personal", "business"]).astype(int)
    out["emp_missing"] = out["employment_years"].isna().astype(int)
    return out
base = ["log_emi", "credit_score", "previous_defaults", "employment_years", "city_tier", "purpose_risky", "emp_missing"]
auc_before = auc_after = None
```
```python check
from dsdata import comp
_t = make_features(comp.train)
assert "young_heavy" in _t and (_t["young_heavy"] == ((_t["age"] < 26) & (_t["emi_to_income"] > 0.4)).astype(int)).all(), "young_heavy should be (age < 26) & (emi_to_income > 0.4)"
assert auc_before is not None and auc_after is not None and auc_after > auc_before, "auc_after should beat auc_before"
```
```python solution
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import StratifiedKFold, cross_val_score
from dsdata import comp
def make_features(df):
    out = df.copy()
    out["emi_to_income"] = (out["loan_amount"] / 36) / (out["income"] / 12)
    out["log_emi"] = np.log1p(out["emi_to_income"])
    out["purpose_risky"] = out["purpose"].isin(["personal", "business"]).astype(int)
    out["emp_missing"] = out["employment_years"].isna().astype(int)
    out["young_heavy"] = ((out["age"] < 26) & (out["emi_to_income"] > 0.4)).astype(int)
    return out
base = ["log_emi", "credit_score", "previous_defaults", "employment_years", "city_tier", "purpose_risky", "emp_missing"]
tr = make_features(comp.train); y = tr["default"]
cv = StratifiedKFold(5, shuffle=True, random_state=42)
lr = make_pipeline(SimpleImputer(strategy="median"), StandardScaler(), LogisticRegression(max_iter=1000))
auc_before = cross_val_score(lr, tr[base], y, cv=cv, scoring="roc_auc").mean()
auc_after = cross_val_score(lr, tr[base + ["young_heavy"]], y, cv=cv, scoring="roc_auc").mean()
print(auc_before, auc_after)
```

Q: An interaction feature like "young AND heavy EMI" helps which model most?
- [x] Logistic regression
- [ ] Gradient boosting
- [ ] Random forest
- [ ] They all gain equally
> Linear models can't create interactions themselves.

Q: You add 40 features and CV rises by 0.001. The best move is:
- [ ] Keep all 40
- [x] Keep only the few that clearly help; simpler models generalise and maintain better
- [ ] Add 40 more
- [ ] Drop CV
> Every feature is a maintenance and drift risk in production.

=== 55
## Ensembles: many models, one answer
Different models make different mistakes. Averaging their predictions cancels some of those mistakes. Almost every Kaggle win is an ensemble.

| Method | How | Notes |
|---|---|---|
| Simple average | mean of probabilities | robust baseline |
| Rank average | average of ranks | for AUC, ignores scale differences |
| Weighted blend | weights chosen on out-of-fold predictions | don't overfit the weights |
| Stacking | a simple model trained on out-of-fold predictions | needs clean OOF predictions |

## Out-of-fold predictions: the key ingredient
`cross_val_predict` gives every training row a prediction from a model that **never saw that row**. These OOF predictions let you evaluate and blend models honestly.

```python
import numpy as np
from scipy.stats import rankdata
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import StratifiedKFold, cross_val_predict
from sklearn.metrics import roc_auc_score
from dsdata import comp
def make_features(df):
    out = df.copy()
    out["emi_to_income"] = (out["loan_amount"] / 36) / (out["income"] / 12)
    out["log_emi"] = np.log1p(out["emi_to_income"])
    out["young_heavy"] = ((out["age"] < 26) & (out["emi_to_income"] > 0.4)).astype(int)
    out["purpose_risky"] = out["purpose"].isin(["personal", "business"]).astype(int)
    out["emp_missing"] = out["employment_years"].isna().astype(int)
    out["purpose_code"] = out["purpose"].map({"home": 0, "car": 1, "education": 2, "personal": 3, "business": 4})
    return out
tr, te = make_features(comp.train), make_features(comp.test); y = tr["default"]
lin_cols = ["log_emi", "credit_score", "previous_defaults", "employment_years", "city_tier", "purpose_risky", "emp_missing", "young_heavy"]
gb_cols = ["income", "loan_amount", "age", "credit_score", "employment_years", "city_tier", "previous_defaults", "purpose_code", "emi_to_income"]
lr = make_pipeline(SimpleImputer(strategy="median"), StandardScaler(), LogisticRegression(max_iter=1000))
gb = HistGradientBoostingClassifier(learning_rate=0.05, max_iter=300, max_leaf_nodes=15, min_samples_leaf=80,
                                    categorical_features=[c == "purpose_code" for c in gb_cols], random_state=0)
cv = StratifiedKFold(5, shuffle=True, random_state=42)
oof_lr = cross_val_predict(lr, tr[lin_cols], y, cv=cv, method="predict_proba")[:, 1]
oof_gb = cross_val_predict(gb, tr[gb_cols], y, cv=cv, method="predict_proba")[:, 1]
print(f"logistic OOF AUC {roc_auc_score(y, oof_lr):.4f}")
print(f"boosting OOF AUC {roc_auc_score(y, oof_gb):.4f}")
print(f"rank average     {roc_auc_score(y, rankdata(oof_lr) + rankdata(oof_gb)):.4f}")
print(f"correlation of the two models' predictions: {np.corrcoef(oof_lr, oof_gb)[0, 1]:.3f}")
```

!> The less correlated two good models are, the more an ensemble gains. Blending two near-identical models adds almost nothing.

?? Using `oof_lr` and `oof_gb` (build them as in the lesson), try blend weights `w` in `np.linspace(0, 1, 11)` for `w × rank(lr) + (1 − w) × rank(gb)`. Store the best weight in `best_w` and its OOF AUC in `best_blend_auc`. Then fit both models on all training rows, blend the **test** ranks with `best_w`, and submit with the note `"blend"`.
```python starter
import numpy as np
from scipy.stats import rankdata
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import StratifiedKFold, cross_val_predict
from sklearn.metrics import roc_auc_score
from dsdata import comp
def make_features(df):
    out = df.copy()
    out["emi_to_income"] = (out["loan_amount"] / 36) / (out["income"] / 12)
    out["log_emi"] = np.log1p(out["emi_to_income"])
    out["young_heavy"] = ((out["age"] < 26) & (out["emi_to_income"] > 0.4)).astype(int)
    out["purpose_risky"] = out["purpose"].isin(["personal", "business"]).astype(int)
    out["emp_missing"] = out["employment_years"].isna().astype(int)
    out["purpose_code"] = out["purpose"].map({"home": 0, "car": 1, "education": 2, "personal": 3, "business": 4})
    return out
tr, te = make_features(comp.train), make_features(comp.test); y = tr["default"]
lin_cols = ["log_emi", "credit_score", "previous_defaults", "employment_years", "city_tier", "purpose_risky", "emp_missing", "young_heavy"]
gb_cols = ["income", "loan_amount", "age", "credit_score", "employment_years", "city_tier", "previous_defaults", "purpose_code", "emi_to_income"]
lr = make_pipeline(SimpleImputer(strategy="median"), StandardScaler(), LogisticRegression(max_iter=1000))
gb = HistGradientBoostingClassifier(learning_rate=0.05, max_iter=300, max_leaf_nodes=15, min_samples_leaf=80,
                                    categorical_features=[c == "purpose_code" for c in gb_cols], random_state=0)
cv = StratifiedKFold(5, shuffle=True, random_state=42)
best_w = best_blend_auc = None
```
```python check
import numpy as np
from scipy.stats import rankdata
from sklearn.metrics import roc_auc_score
_a = {round(w, 2): roc_auc_score(y, w * rankdata(oof_lr) + (1 - w) * rankdata(oof_gb)) for w in np.linspace(0, 1, 11)}
_b = max(_a, key=_a.get)
assert best_w is not None and abs(best_w - _b) < 1e-9, f"best_w should be {_b}"
assert best_blend_auc is not None and abs(best_blend_auc - _a[_b]) < 1e-9, "best_blend_auc should be the OOF AUC at best_w"
assert comp.history[-1][0] == "blend", "submit the blended test predictions with the note 'blend'"
```
```python solution
import numpy as np
from scipy.stats import rankdata
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import StratifiedKFold, cross_val_predict
from sklearn.metrics import roc_auc_score
from dsdata import comp
def make_features(df):
    out = df.copy()
    out["emi_to_income"] = (out["loan_amount"] / 36) / (out["income"] / 12)
    out["log_emi"] = np.log1p(out["emi_to_income"])
    out["young_heavy"] = ((out["age"] < 26) & (out["emi_to_income"] > 0.4)).astype(int)
    out["purpose_risky"] = out["purpose"].isin(["personal", "business"]).astype(int)
    out["emp_missing"] = out["employment_years"].isna().astype(int)
    out["purpose_code"] = out["purpose"].map({"home": 0, "car": 1, "education": 2, "personal": 3, "business": 4})
    return out
tr, te = make_features(comp.train), make_features(comp.test); y = tr["default"]
lin_cols = ["log_emi", "credit_score", "previous_defaults", "employment_years", "city_tier", "purpose_risky", "emp_missing", "young_heavy"]
gb_cols = ["income", "loan_amount", "age", "credit_score", "employment_years", "city_tier", "previous_defaults", "purpose_code", "emi_to_income"]
lr = make_pipeline(SimpleImputer(strategy="median"), StandardScaler(), LogisticRegression(max_iter=1000))
gb = HistGradientBoostingClassifier(learning_rate=0.05, max_iter=300, max_leaf_nodes=15, min_samples_leaf=80,
                                    categorical_features=[c == "purpose_code" for c in gb_cols], random_state=0)
cv = StratifiedKFold(5, shuffle=True, random_state=42)
oof_lr = cross_val_predict(lr, tr[lin_cols], y, cv=cv, method="predict_proba")[:, 1]
oof_gb = cross_val_predict(gb, tr[gb_cols], y, cv=cv, method="predict_proba")[:, 1]
scores = {round(w, 2): roc_auc_score(y, w * rankdata(oof_lr) + (1 - w) * rankdata(oof_gb)) for w in np.linspace(0, 1, 11)}
best_w = max(scores, key=scores.get); best_blend_auc = scores[best_w]
p_lr = lr.fit(tr[lin_cols], y).predict_proba(te[lin_cols])[:, 1]
p_gb = gb.fit(tr[gb_cols], y).predict_proba(te[gb_cols])[:, 1]
comp.submit(best_w * rankdata(p_lr) + (1 - best_w) * rankdata(p_gb), "blend")
```

Q: Why blend using out-of-fold predictions rather than training-set predictions?
- [ ] They're faster
- [x] Training predictions are overfit, so blend weights would favour the most overfit model
- [ ] OOF predictions are always higher
- [ ] Ranks need OOF
> OOF predictions behave like test predictions.

Q: Two models have AUC 0.82 and 0.81 and prediction correlation 0.99. Blending them will likely:
- [ ] Add 2–3 points
- [x] Add almost nothing
- [ ] Hurt a lot
- [ ] Double the AUC
> Ensembles gain from diversity.

Q: Rank averaging is natural for AUC because:
- [x] AUC depends only on order, and ranks put models on the same scale
- [ ] Ranks are calibrated
- [ ] It's required by Kaggle
- [ ] It removes overfitting
> A model with probabilities near 0.5 and one spread from 0 to 1 then count equally.

=== 57
## Interview day: the ML questions that decide offers
Today is a mock interview. Answer every quiz question out loud first, as you would to an interviewer, then pick. Then work through the "Explain it in your own words" questions in the theory section and use the tutor to grade your spoken answers.

## Bias-variance, made concrete
The most-asked theory question. Simulate it: fit the same model to many fresh training samples and measure how far its average prediction is from the truth (**bias²**) and how much its predictions wobble between samples (**variance**).

```python
import numpy as np
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures
from sklearn.linear_model import LinearRegression
rng = np.random.default_rng(0)
f = lambda x: np.sin(2 * x)
xt = np.linspace(0, 3, 50).reshape(-1, 1)
for degree in [1, 3, 9]:
    preds = []
    for _ in range(200):
        x = rng.uniform(0, 3, 30).reshape(-1, 1); y = f(x).ravel() + rng.normal(0, .3, 30)
        preds.append(make_pipeline(PolynomialFeatures(degree), LinearRegression()).fit(x, y).predict(xt))
    P = np.array(preds)
    bias2 = np.mean((P.mean(0) - f(xt).ravel()) ** 2); var = np.mean(P.var(0))
    print(f"degree {degree}: bias² {bias2:.3f}  variance {var:.3f}  total {bias2 + var:.3f}")
```

?? Write `bias_variance(P, truth)` where `P` is a (simulations × points) array of predictions and `truth` the true values at those points. Return `(bias2, variance)`: the mean over points of the squared gap between the average prediction and the truth, and the mean over points of the variance across simulations.
```python starter
import numpy as np
def bias_variance(P, truth):
    pass
```
```python check
import numpy as np
_r = np.random.default_rng(2); _t = np.linspace(0, 1, 20); _P = _t + 0.1 + _r.normal(0, .2, (300, 20))
_b, _v = bias_variance(_P, _t)
assert abs(_b - np.mean((_P.mean(0) - _t) ** 2)) < 1e-12, "bias2 = mean over points of (mean prediction - truth)^2"
assert abs(_v - np.mean(_P.var(0))) < 1e-12, "variance = mean over points of the variance across simulations"
```
```python solution
import numpy as np
def bias_variance(P, truth):
    bias2 = np.mean((P.mean(axis=0) - truth) ** 2)
    variance = np.mean(P.var(axis=0))
    return bias2, variance
```

Q: Your model has high training error and high validation error. The problem is:
- [x] High bias: try a more flexible model or better features
- [ ] High variance: add regularisation
- [ ] Leakage
- [ ] Too much data
> Both errors high = underfitting.

Q: Low training error, high validation error. The first thing to try:
- [ ] A more complex model
- [x] More data, regularisation or a simpler model
- [ ] Remove the validation set
- [ ] Increase learning rate
> This is overfitting: high variance.

Q: L1 vs L2 regularisation: which produces sparse models?
- [x] L1
- [ ] L2
- [ ] Both equally
- [ ] Neither
> L1 drives coefficients exactly to zero.

Q: Random forest vs gradient boosting: which is usually more robust to default settings?
- [x] Random forest
- [ ] Gradient boosting
- [ ] Neither works without tuning
- [ ] They're identical
> Boosting needs learning rate and tree count tuned; forests are forgiving.

Q: Why is logistic regression's output a probability, unlike linear regression's?
- [ ] It uses a different dataset
- [x] The sigmoid maps any score to between 0 and 1, and it's trained with log-loss
- [ ] It predicts only 0 or 1
- [ ] It's non-linear in the features
> Linear in log-odds, sigmoid on top.

Q: You have 1,000 rows and 5,000 features. A sensible first model:
- [ ] Deep neural network
- [x] Regularised linear model (L1/L2)
- [ ] Unpruned decision tree
- [ ] KNN without scaling
> With p ≫ n, strong regularisation is essential.

Q: Precision vs recall: a spam filter that must never lose real emails should prioritise:
- [x] Precision of the spam label
- [ ] Recall of the spam label
- [ ] Accuracy
- [ ] R²
> A false positive (real email in spam) is the costly error.

Q: What is the main reason to use cross-validation instead of a single validation split?
- [ ] It trains a better model
- [x] It gives a more reliable estimate by averaging over several splits
- [ ] It removes the need for a test set
- [ ] It prevents leakage automatically
> Less luck in the estimate.

=== 58
## The private leaderboard reveal
Real competitions hide most of the test set until the end. People who tuned to the public board often drop sharply; people who trusted CV usually rise. Look at your history:

```python
import pandas as pd
from dsdata import comp
if not comp.history:
    print("No submissions yet in this session. Run your Day 51-55 code first, then come back.")
else:
    h = pd.DataFrame(comp.history, columns=["note", "public", "private"])
    h["gap"] = (h["public"] - h["private"]).round(4)
    print(h.to_string())
    print(f"\nbest public: {h.loc[h.public.idxmax(), 'note']}   best private: {h.loc[h.private.idxmax(), 'note']}")
```

!> Submission history lives in the lab's memory and resets when the page reloads. That's fine: your notebook code is the real record. Re-run it to rebuild the history.

## Choosing your final submission
Kaggle lets you pick two final submissions. Choose by **CV**, not by public score: typically your best CV model and your most robust/diverse ensemble.

## Write it up: the competition post-mortem
A write-up turns a competition into a portfolio piece. Interviewers read these. Use this structure (copy it into a README):

```text
# Loan default prediction: what worked

Result: private AUC 0.XXX (CV 0.XXX). Final model: rank blend of logistic regression and gradient boosting.

## Validation
5-fold stratified CV, seed 42. CV and public scores tracked within 0.01 all competition.

## What moved the score (CV AUC)
| Change                              | CV     | Gain   |
| Logistic baseline                   | 0.XXX  |        |
| + EMI-to-income ratio               | 0.XXX  | +0.0XX |
| HistGradientBoosting                | 0.XXX  | +0.0XX |
| + young & heavy-EMI flag            | 0.XXX  | +0.00X |
| Rank blend (w = 0.X)                | 0.XXX  | +0.00X |

## What didn't work
- Target encoding purpose × tier: no gain over one-hot (only 15 levels).
- Heavier tuning: +0.001, within noise.

## Lessons
1. Domain features (affordability) beat model choice.
2. Trust CV; the public board disagreed by up to 0.01.
```

?? Write `pick_final(history)`, where `history` is a list of `(note, cv, public)` tuples. Return the note with the highest **cv** score (ignore the public score completely).
```python starter
def pick_final(history):
    pass
```
```python check
_h = [("a", 0.81, 0.84), ("b", 0.83, 0.82), ("c", 0.825, 0.86)]
assert pick_final(_h) == "b", "pick by CV, the second element of each tuple"
assert pick_final([("x", 0.7, 0.9)]) == "x", "works with one entry"
```
```python solution
def pick_final(history):
    return max(history, key=lambda r: r[1])[0]
```

Q: Your best public-score submission has a worse CV than another. For the final pick:
- [ ] Choose the best public score
- [x] Choose the better CV, or submit both as your two picks
- [ ] Average them blindly
- [ ] Re-split the test set
> Public scores on 30% of the data are noisy.

Q: The most valuable part of a competition write-up for an interviewer is:
- [ ] The final rank only
- [x] What moved the score, what didn't, and why, with numbers
- [ ] The code length
- [ ] Hyperparameter lists
> It shows judgement, not just effort.

=== 59
## Your ML-from-scratch repo
Building algorithms yourself is the strongest proof you understand them. Package what you've written into a clean GitHub repo: logistic regression with gradient descent (Day 33), a decision stump/tree split (Day 38), boosting (Day 40), k-means (Day 48) and PCA (Day 50).

## Follow the sklearn API
Every estimator has `fit(X, y)` returning `self`, `predict(X)`, and learned attributes ending in an underscore. Matching it means your class works inside sklearn pipelines and CV.

```python
import numpy as np
from sklearn.base import BaseEstimator, ClassifierMixin
from sklearn.model_selection import cross_val_score
from sklearn.datasets import load_breast_cancer
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

class GDLogisticRegression(BaseEstimator, ClassifierMixin):
    def __init__(self, lr=0.1, n_iter=2000):
        self.lr = lr
        self.n_iter = n_iter
    def fit(self, X, y):
        X = np.asarray(X, float); y = np.asarray(y, float)
        self.classes_ = np.unique(y)
        self.coef_ = np.zeros(X.shape[1]); self.intercept_ = 0.0
        for _ in range(self.n_iter):
            p = 1 / (1 + np.exp(-(X @ self.coef_ + self.intercept_)))
            self.coef_ -= self.lr * X.T @ (p - y) / len(y)
            self.intercept_ -= self.lr * np.mean(p - y)
        return self
    def predict_proba(self, X):
        p = 1 / (1 + np.exp(-(np.asarray(X, float) @ self.coef_ + self.intercept_)))
        return np.column_stack([1 - p, p])
    def predict(self, X):
        return (self.predict_proba(X)[:, 1] >= 0.5).astype(int)

X, y = load_breast_cancer(return_X_y=True)
print(f"from-scratch logistic in a sklearn pipeline, CV accuracy: {cross_val_score(make_pipeline(StandardScaler(), GDLogisticRegression()), X, y, cv=5).mean():.3f}")
```

## Repo checklist
| Item | Why |
|---|---|
| `README.md` with a results table comparing yours vs sklearn | proves correctness at a glance |
| `src/` one file per algorithm, docstrings | readable |
| `tests/` with `pytest` tests that compare to sklearn | engineering maturity |
| a notebook with plots (decision boundaries, loss curves) | visual proof |
| `requirements.txt` | anyone can run it |

```python
import numpy as np
from sklearn.linear_model import LinearRegression
def test_gd_linear_regression_matches_sklearn():
    rng = np.random.default_rng(0)
    X = rng.normal(size=(200, 3)); y = X @ np.array([2., -1., .5]) + 3 + rng.normal(0, .1, 200)
    w = np.zeros(3); b = 0.0
    for _ in range(3000):
        err = X @ w + b - y
        w -= 0.05 * X.T @ err / len(y); b -= 0.05 * err.mean()
    sk = LinearRegression().fit(X, y)
    assert np.allclose(w, sk.coef_, atol=1e-3) and abs(b - sk.intercept_) < 1e-3
test_gd_linear_regression_matches_sklearn()
print("test passed")
```

?? Write a class `GDLinearRegression(lr=0.05, n_iter=3000)` with `fit(X, y)` (gradient descent on mean squared error, starting from zeros, learning `coef_` and `intercept_`, returning `self`) and `predict(X)`.
```python starter
import numpy as np
class GDLinearRegression:
    def __init__(self, lr=0.05, n_iter=3000):
        self.lr = lr
        self.n_iter = n_iter
    def fit(self, X, y):
        pass
    def predict(self, X):
        pass
```
```python check
import numpy as np
from sklearn.linear_model import LinearRegression
_r = np.random.default_rng(1); _X = _r.normal(size=(300, 4)); _y = _X @ np.array([1., -2., .5, 3.]) - 1 + _r.normal(0, .2, 300)
_m = GDLinearRegression().fit(_X, _y)
assert _m is not None, "fit must return self"
_s = LinearRegression().fit(_X, _y)
assert np.allclose(_m.coef_, _s.coef_, atol=1e-3) and abs(_m.intercept_ - _s.intercept_) < 1e-3, "coefficients should match sklearn"
assert np.allclose(_m.predict(_X), _s.predict(_X), atol=1e-2), "predict should return X @ coef_ + intercept_"
```
```python solution
import numpy as np
class GDLinearRegression:
    def __init__(self, lr=0.05, n_iter=3000):
        self.lr = lr
        self.n_iter = n_iter
    def fit(self, X, y):
        X = np.asarray(X, float); y = np.asarray(y, float)
        self.coef_ = np.zeros(X.shape[1]); self.intercept_ = 0.0
        for _ in range(self.n_iter):
            err = X @ self.coef_ + self.intercept_ - y
            self.coef_ -= self.lr * X.T @ err / len(y)
            self.intercept_ -= self.lr * err.mean()
        return self
    def predict(self, X):
        return np.asarray(X, float) @ self.coef_ + self.intercept_
```

Q: Why should `fit` return `self`?
- [ ] It's faster
- [x] So calls can be chained, like `model.fit(X, y).predict(X)`, as sklearn does
- [ ] To save memory
- [ ] It's required by Python
> Following conventions makes your code work with the ecosystem.

Q: The strongest evidence that your from-scratch model is correct:
- [ ] It runs without errors
- [x] Automated tests showing it matches sklearn on the same data
- [ ] A long README
- [ ] Many commits
> Tests are proof; claims aren't.

=== 60
## Phase 2 checkpoint
Two parts. Pass both (70%) before Phase 3.

**Part A: timed modelling (60 minutes).** Build a full churn model from raw data to a cost-based decision. Requirements:
1. One sklearn `Pipeline` with a `ColumnTransformer` (numeric impute + scale, categorical one-hot).
2. 5-fold stratified CV ROC-AUC of at least **0.80**.
3. Compare logistic regression with a gradient-boosted model; pick one and justify it in two sentences.
4. Choose a threshold using costs: missing a churner ₹2,000, an unnecessary offer ₹200.

**Part B: 20 theory questions** below. Score 14 or more.

```python
from dsdata import churn
df = churn()
print(df.head())
print(df.dtypes)
```

?? Part A: build a `Pipeline` called `model` (ColumnTransformer + any classifier) using the columns in `num` and `cat`, reaching a 5-fold `StratifiedKFold(5, shuffle=True, random_state=0)` CV ROC-AUC of at least 0.80. Store the CV mean in `cv_auc`.
```python starter
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.model_selection import StratifiedKFold, cross_val_score
from dsdata import churn
df = churn()
num = ["tenure_months", "monthly_charge", "support_calls_90d", "late_payments_6m", "data_gb_month", "age"]
cat = ["plan", "region", "autopay"]
model = None
cv_auc = None
```
```python check
from sklearn.pipeline import Pipeline
from sklearn.model_selection import StratifiedKFold, cross_val_score
assert isinstance(model, Pipeline), "model must be a sklearn Pipeline"
_a = cross_val_score(model, df[num + cat], df["churned"], cv=StratifiedKFold(5, shuffle=True, random_state=0), scoring="roc_auc").mean()
assert cv_auc is not None and abs(cv_auc - _a) < 1e-6, f"cv_auc should be the CV mean ({_a:.4f})"
assert _a >= 0.80, f"CV AUC is {_a:.4f}; you need 0.80. Check you're using all the features"
```
```python solution
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
from dsdata import churn
df = churn()
num = ["tenure_months", "monthly_charge", "support_calls_90d", "late_payments_6m", "data_gb_month", "age"]
cat = ["plan", "region", "autopay"]
pre = ColumnTransformer([("num", Pipeline([("imp", SimpleImputer(strategy="median")), ("sc", StandardScaler())]), num),
                         ("cat", OneHotEncoder(handle_unknown="ignore"), cat)])
model = Pipeline([("pre", pre), ("clf", LogisticRegression(max_iter=1000))])
cv_auc = cross_val_score(model, df[num + cat], df["churned"], cv=StratifiedKFold(5, shuffle=True, random_state=0), scoring="roc_auc").mean()
print(cv_auc)
```

?? Part A, step 4: with out-of-fold probabilities `p` from your model (`cross_val_predict` with the same CV), choose the threshold from `np.arange(0.05, 0.96, 0.01)` that minimises 2000 × missed churners + 200 × false alarms. Store it in `best_t` and the cost in `best_cost`.
```python starter
import numpy as np
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_predict
from dsdata import churn
df = churn()
num = ["tenure_months", "monthly_charge", "support_calls_90d", "late_payments_6m", "data_gb_month", "age"]
cat = ["plan", "region", "autopay"]
pre = ColumnTransformer([("num", Pipeline([("imp", SimpleImputer(strategy="median")), ("sc", StandardScaler())]), num),
                         ("cat", OneHotEncoder(handle_unknown="ignore"), cat)])
model = Pipeline([("pre", pre), ("clf", LogisticRegression(max_iter=1000))])
y = df["churned"].to_numpy()
best_t = best_cost = None
```
```python check
import numpy as np
from sklearn.model_selection import StratifiedKFold, cross_val_predict
_p = cross_val_predict(model, df[num + cat], y, cv=StratifiedKFold(5, shuffle=True, random_state=0), method="predict_proba")[:, 1]
_c = {round(t, 2): 2000 * ((y == 1) & (_p < t)).sum() + 200 * ((y == 0) & (_p >= t)).sum() for t in np.arange(0.05, 0.96, 0.01)}
_b = min(_c, key=_c.get)
assert best_cost is not None and best_cost == _c[_b], f"best_cost should be {_c[_b]}"
assert best_t is not None and abs(best_t - _b) < 0.006, f"best_t should be about {_b}"
```
```python solution
import numpy as np
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_predict
from dsdata import churn
df = churn()
num = ["tenure_months", "monthly_charge", "support_calls_90d", "late_payments_6m", "data_gb_month", "age"]
cat = ["plan", "region", "autopay"]
pre = ColumnTransformer([("num", Pipeline([("imp", SimpleImputer(strategy="median")), ("sc", StandardScaler())]), num),
                         ("cat", OneHotEncoder(handle_unknown="ignore"), cat)])
model = Pipeline([("pre", pre), ("clf", LogisticRegression(max_iter=1000))])
y = df["churned"].to_numpy()
p = cross_val_predict(model, df[num + cat], y, cv=StratifiedKFold(5, shuffle=True, random_state=0), method="predict_proba")[:, 1]
costs = {round(t, 2): 2000 * ((y == 1) & (p < t)).sum() + 200 * ((y == 0) & (p >= t)).sum() for t in np.arange(0.05, 0.96, 0.01)}
best_t = min(costs, key=costs.get); best_cost = costs[best_t]
print(best_t, best_cost)
```

Q: 1. A model is 95% accurate on data with 95% negatives. This means:
- [ ] It's excellent
- [x] It may be no better than always predicting "negative"
- [ ] It overfits
- [ ] It's calibrated
> Always compare against the baseline.

Q: 2. Which split keeps class proportions equal in train and test?
- [ ] Random split
- [x] Stratified split
- [ ] Time split
- [ ] Group split
> stratify=y.

Q: 3. Lasso differs from Ridge because it:
- [x] Can set coefficients exactly to zero
- [ ] Never shrinks coefficients
- [ ] Doesn't need scaling
- [ ] Is non-linear
> L1 penalty.

Q: 4. Logistic regression is linear in:
- [ ] Probability
- [x] Log-odds
- [ ] Odds
- [ ] Accuracy
> The sigmoid converts log-odds to probability.

Q: 5. Recall answers:
- [ ] Of those flagged, how many were right?
- [x] Of all real positives, how many did we catch?
- [ ] How many negatives were right?
- [ ] How calibrated are we?
> TP / (TP + FN).

Q: 6. Feature scaling inside CV should be:
- [ ] Fitted on all data first
- [x] Fitted on each fold's training rows via a Pipeline
- [ ] Skipped
- [ ] Fitted on the test fold
> Prevents contamination.

Q: 7. A decision tree's Gini impurity for a pure node is:
- [x] 0
- [ ] 0.5
- [ ] 1
- [ ] Undefined
> No mixing, no impurity.

Q: 8. Random forests reduce mainly:
- [ ] Bias
- [x] Variance
- [ ] Training time
- [ ] Number of features
> Averaging decorrelated trees.

Q: 9. Each new tree in gradient boosting fits:
- [ ] A bootstrap sample
- [x] The current residuals / negative gradients
- [ ] The original labels
- [ ] Random noise
> Sequential error correction.

Q: 10. The right way to choose the number of boosting rounds:
- [ ] Maximum possible
- [x] Early stopping on validation data
- [ ] Always 100
- [ ] Match the number of features
> Stop when validation stops improving.

Q: 11. Data leakage is most likely when a feature:
- [ ] Has missing values
- [x] Is recorded after the outcome
- [ ] Is categorical
- [ ] Is skewed
> You wouldn't know it at prediction time.

Q: 12. Target encoding must be computed:
- [ ] On all rows at once
- [x] Out-of-fold
- [ ] On the test set
- [ ] Without smoothing
> Otherwise the row's own target leaks.

Q: 13. With 2% positives, the most informative threshold-free metric is:
- [ ] Accuracy
- [ ] ROC-AUC
- [x] PR-AUC
- [ ] R²
> It focuses on the rare class.

Q: 14. `class_weight="balanced"` mainly:
- [ ] Improves ranking a lot
- [x] Shifts predictions toward the rare class, like lowering the threshold
- [ ] Calibrates probabilities
- [ ] Removes rows
> And it distorts calibration.

Q: 15. SHAP values for a row add up to:
- [ ] 1
- [x] That row's prediction minus the base value
- [ ] Zero
- [ ] The number of features
> Additivity.

Q: 16. K-means requires you to choose:
- [x] The number of clusters
- [ ] The labels
- [ ] A learning rate
- [ ] A kernel
> Use elbow, silhouette and usefulness.

Q: 17. PCA components are:
- [ ] The original features ranked
- [x] New uncorrelated directions ordered by variance explained
- [ ] Clusters
- [ ] Random projections
> From the SVD of centred data.

Q: 18. t-SNE is best used for:
- [ ] Features for a model
- [x] Visualising local cluster structure
- [ ] Measuring global distances
- [ ] Regression
> It distorts global geometry.

Q: 19. When CV and public leaderboard disagree, trust:
- [x] CV, if it mirrors the test split
- [ ] The public leaderboard
- [ ] Neither
- [ ] Whichever is higher
> Public boards are small and noisy.

Q: 20. Blending helps most when models are:
- [ ] Identical
- [x] Individually good and weakly correlated
- [ ] Both poor
- [ ] Trained on the test set
> Diversity is the source of ensemble gains.
