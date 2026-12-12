=== 15
## Describing data: centre, spread, shape
Before modelling anything, describe it. Three questions: where is the centre, how spread out is it, and what shape is it?

```python
import numpy as np
from dsdata import rides
df = rides()
f = df.loc[df["fare_inr"] > 0, "fare_inr"].dropna()
print(f"mean   {f.mean():8.1f}")
print(f"median {f.median():8.1f}")
print(f"std    {f.std():8.1f}")
q1, q3 = f.quantile([.25, .75])
print(f"IQR    {q3 - q1:8.1f}   (Q1 {q1:.0f}, Q3 {q3:.0f})")
print(f"skew   {f.skew():8.2f}   (> 0 means a long right tail)")
print(f.quantile([.5, .9, .95, .99]).round(0))
```

## Mean vs median: when they disagree
The mean is pulled by extreme values; the median isn't. Salaries, house prices, order values and fares are right-skewed, so the **median** describes the typical case better.

```python
import numpy as np
salaries = np.array([30, 32, 35, 38, 40, 42, 45, 48, 50, 1200])  # thousands; one CEO
print("mean:", salaries.mean(), " median:", np.median(salaries))
```

!> If someone reports the "average" of a skewed metric, ask for the median and the 90th percentile. That one question makes you sound senior.

## The distributions you must know
| Distribution | Models | Example |
|---|---|---|
| Normal | sums of many small effects | heights, measurement error |
| Binomial | successes in n yes/no trials | conversions out of 1,000 visitors |
| Poisson | counts of events in an interval | support calls per hour |
| Exponential | waiting time between events | minutes until the next order |
| Uniform | every value equally likely | random ids, simulations |

```python
import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(0)
data = {
    "Normal(170, 8)": rng.normal(170, 8, 10000),
    "Binomial(n=20, p=.3)": rng.binomial(20, .3, 10000),
    "Poisson(λ=3)": rng.poisson(3, 10000),
    "Exponential(mean 5)": rng.exponential(5, 10000),
}
fig, axes = plt.subplots(1, 4, figsize=(12, 2.6))
for ax, (name, x) in zip(axes, data.items()):
    ax.hist(x, bins=30, color="#333"); ax.set_title(name, fontsize=10); ax.set_yticks([])
plt.tight_layout()
```

## Outliers: two standard rules
- **IQR rule:** outside Q1 − 1.5×IQR or Q3 + 1.5×IQR. Robust, works on skewed data.
- **z-score rule:** more than 3 standard deviations from the mean. Assumes roughly normal data.

```python
from dsdata import rides
df = rides()
km = df["distance_km"]
q1, q3 = km.quantile([.25, .75]); iqr = q3 - q1
iqr_out = (km < q1 - 1.5 * iqr) | (km > q3 + 1.5 * iqr)
z_out = ((km - km.mean()) / km.std()).abs() > 3
print("IQR outliers:", iqr_out.sum(), "  z-score outliers:", z_out.sum())
print(km[z_out].sort_values().tail())
```

An outlier isn't automatically wrong. A 300 km ride is an error; a ₹2,000 airport ride is real. Investigate before deleting.

?? For the array `orders`, compute `mean_v`, `median_v`, `iqr_v` (Q3 − Q1 using `np.percentile`) and `n_outliers` (count outside the 1.5×IQR fences).
```python starter
import numpy as np
orders = np.array([220, 250, 260, 270, 300, 310, 320, 330, 350, 380, 400, 2500, 2900])
mean_v = median_v = iqr_v = n_outliers = None
```
```python check
import numpy as np
assert round(float(mean_v), 2) == 676.15, f"mean_v should be 676.15, got {mean_v}"
assert median_v == 320, f"median_v should be 320, got {median_v}"
assert iqr_v == 110, f"iqr_v should be 110 (Q3 380 minus Q1 270), got {iqr_v}"
assert n_outliers == 2, f"n_outliers should be 2, got {n_outliers}"
```
```python solution
import numpy as np
orders = np.array([220, 250, 260, 270, 300, 310, 320, 330, 350, 380, 400, 2500, 2900])
mean_v = orders.mean()
median_v = np.median(orders)
q1, q3 = np.percentile(orders, [25, 75])
iqr_v = q3 - q1
n_outliers = int(((orders < q1 - 1.5 * iqr_v) | (orders > q3 + 1.5 * iqr_v)).sum())
```

?? Support tickets arrive at an average of 4 per hour (Poisson). Simulate 100,000 hours with `np.random.default_rng(3)` and set `p_zero` to the share of hours with **no** tickets, and `p_8plus` to the share with 8 or more.
```python starter
import numpy as np
rng = np.random.default_rng(3)
p_zero = p_8plus = None
```
```python check
assert abs(p_zero - 0.0183) < 0.003, f"p_zero should be about 0.018, got {p_zero}"
assert abs(p_8plus - 0.0511) < 0.004, f"p_8plus should be about 0.051, got {p_8plus}"
```
```python solution
import numpy as np
rng = np.random.default_rng(3)
x = rng.poisson(4, 100_000)
p_zero = (x == 0).mean()
p_8plus = (x >= 8).mean()
```

Q: A dataset of order values has mean ₹900 and median ₹400. What does that tell you?
- [ ] It's symmetric
- [x] It's right-skewed: a few large orders pull the mean up
- [ ] It's left-skewed
- [ ] There's an error in the data
> Mean far above median signals a long right tail.

Q: Which distribution models "number of conversions out of 500 visitors"?
- [ ] Poisson
- [x] Binomial
- [ ] Normal
- [ ] Exponential
> Fixed number of yes/no trials with the same probability: binomial.

Q: Which outlier rule is safer on skewed data?
- [x] IQR fences
- [ ] z-score > 3
- [ ] Both are identical
- [ ] Neither works
> z-scores assume normality and are themselves distorted by outliers.

=== 16
## Probability rules you'll use constantly
- **Complement:** P(not A) = 1 − P(A)
- **And (independent):** P(A and B) = P(A) × P(B)
- **Or:** P(A or B) = P(A) + P(B) − P(A and B)
- **Conditional:** P(A | B) = P(A and B) / P(B), "probability of A given B happened"

```python
p_rain = 0.3
p_late_given_rain, p_late_given_dry = 0.6, 0.1
p_late = p_rain * p_late_given_rain + (1 - p_rain) * p_late_given_dry
print(f"P(late) = {p_late:.2f}")
print(f"P(at least one 6 in 4 rolls) = {1 - (5/6) ** 4:.3f}")
```

## Bayes' theorem
Bayes flips a conditional: from P(evidence | cause) to P(cause | evidence).

```text
P(A | B) = P(B | A) × P(A) / P(B)
```

The famous case: a disease affects 1% of people. A test catches 99% of sick people and wrongly flags 5% of healthy people. You test positive. Chance you're sick?

```python
prior = 0.01
sens = 0.99        # P(positive | sick)
false_pos = 0.05   # P(positive | healthy)
p_pos = sens * prior + false_pos * (1 - prior)
posterior = sens * prior / p_pos
print(f"P(sick | positive) = {posterior:.1%}")
```

Only about 17%. Because the disease is rare, most positives come from the huge healthy group. This **base-rate** effect is behind every fraud-detection and spam-filter trade-off.

## Check it by simulation
When maths feels slippery, simulate. Monte Carlo is a data scientist's superpower.

```python
import numpy as np
rng = np.random.default_rng(1)
n = 1_000_000
sick = rng.random(n) < 0.01
positive = np.where(sick, rng.random(n) < 0.99, rng.random(n) < 0.05)
print(f"Simulated P(sick | positive) = {sick[positive].mean():.1%}")
```

## Expectation and variance
The expected value is the long-run average: sum of value × probability.

```python
values = [0, 100, 1000]
probs = [0.89, 0.10, 0.01]   # a scratch card costing ₹25
ev = sum(v * p for v, p in zip(values, probs))
print(f"Expected winnings: ₹{ev:.0f} vs cost ₹25 -> expected loss ₹{25 - ev:.0f}")
```

## Counting
```python
from math import comb, perm, factorial
print("Ways to pick 3 of 10 features:", comb(10, 3))
print("Ordered podiums from 10 runners:", perm(10, 3))
print("P(two people share a birthday, 23 people):", round(1 - perm(365, 23) / 365 ** 23, 3))
```

?? A fraud model flags 2% of transactions. 0.5% of all transactions are fraud, and the model catches 90% of fraud. Compute `precision`: P(fraud | flagged). Hint: P(flagged and fraud) = 0.005 × 0.9.
```python starter
precision = None
print(precision)
```
```python check
assert abs(precision - 0.225) < 1e-9, f"precision should be 0.225, got {precision}"
```
```python solution
p_fraud = 0.005
recall = 0.9
p_flag = 0.02
precision = p_fraud * recall / p_flag
print(precision)
```

?? Simulate the birthday problem: with `rng = np.random.default_rng(0)`, run 20,000 rooms of 23 people (birthdays 0–364) and set `p_shared` to the fraction of rooms with at least one shared birthday (about 0.507).
```python starter
import numpy as np
rng = np.random.default_rng(0)
p_shared = None
```
```python check
assert abs(p_shared - 0.507) < 0.015, f"p_shared should be about 0.507, got {p_shared}"
```
```python solution
import numpy as np
rng = np.random.default_rng(0)
b = rng.integers(0, 365, size=(20_000, 23))
b.sort(axis=1)
p_shared = (np.diff(b, axis=1) == 0).any(axis=1).mean()
```

Q: P(A) = 0.4, P(B) = 0.5, independent. P(A and B)?
- [ ] 0.9
- [x] 0.2
- [ ] 0.45
- [ ] 0.1
> For independent events, multiply.

Q: Why is P(sick | positive) low for a rare disease even with an accurate test?
- [ ] The test is broken
- [x] False positives from the huge healthy group outnumber true positives
- [ ] Bayes' theorem doesn't apply to medicine
- [ ] Sensitivity is too low
> That's the base-rate effect.

Q: P(at least one success in n tries) is easiest computed as:
- [ ] n × p
- [x] 1 − (1 − p)^n
- [ ] p^n
- [ ] 1 − p^n
> Use the complement: "none succeed" is simple to compute.

=== 17
## Samples estimate populations
You almost never see the whole population. You take a sample and estimate. The **standard error** (SE) says how much the estimate would wobble across samples: SE of a mean = σ / √n.

```python
import numpy as np
rng = np.random.default_rng(0)
population = rng.exponential(300, 1_000_000)   # skewed, like order values
for n in [10, 100, 1000]:
    means = [rng.choice(population, n).mean() for _ in range(2000)]
    print(f"n={n:5d}  spread of sample means (SE) = {np.std(means):6.1f}   theory σ/√n = {population.std() / np.sqrt(n):6.1f}")
```

Ten times more data gives about √10 ≈ 3.2 times less error. This is why A/B tests need large samples.

## The central limit theorem (CLT)
Averages of many independent values are approximately **normal**, whatever the original distribution looks like. That's why t-tests and confidence intervals work on skewed business data.

```python
import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(1)
raw = rng.exponential(300, 100_000)
means = rng.exponential(300, (5000, 50)).mean(axis=1)
fig, ax = plt.subplots(1, 2, figsize=(10, 3))
ax[0].hist(raw, bins=60, color="#999"); ax[0].set_title("Raw order values (skewed)")
ax[1].hist(means, bins=60, color="#e8251a"); ax[1].set_title("Means of 50 orders (normal!)")
plt.tight_layout()
```

## The bootstrap
What's the uncertainty of a **median**, or a ratio, where there's no neat formula? Resample your own data with replacement thousands of times and look at the spread.

```python
import numpy as np
from dsdata import rides
df = rides()
x = df.loc[df["fare_inr"] > 0, "fare_inr"].dropna().to_numpy()
rng = np.random.default_rng(42)
boots = np.array([np.median(rng.choice(x, len(x))) for _ in range(3000)])
lo, hi = np.percentile(boots, [2.5, 97.5])
print(f"Median fare ₹{np.median(x):.0f}, 95% bootstrap CI ₹{lo:.0f} to ₹{hi:.0f}")
```

!> The bootstrap is the Swiss Army knife of statistics: when in doubt about a metric's uncertainty, bootstrap it.

?? Bootstrap the **90th percentile** of `x` with 2,000 resamples using `rng = np.random.default_rng(7)`. Store the lower and upper ends of the 95% interval in `lo` and `hi`.
```python starter
import numpy as np
x = np.random.default_rng(1).gamma(2, 150, 800)
rng = np.random.default_rng(7)
lo = hi = None
print(lo, hi)
```
```python check
import numpy as np
xx = np.random.default_rng(1).gamma(2, 150, 800); p90 = np.percentile(xx, 90)
assert lo is not None and lo < p90 < hi, f"The interval ({lo}, {hi}) should contain the sample P90 {p90:.1f}"
assert 15 < hi - lo < 120, f"Interval width {hi - lo:.1f} looks wrong: bootstrap np.percentile(sample, 90)"
```
```python solution
import numpy as np
x = np.random.default_rng(1).gamma(2, 150, 800)
rng = np.random.default_rng(7)
boots = [np.percentile(rng.choice(x, len(x)), 90) for _ in range(2000)]
lo, hi = np.percentile(boots, [2.5, 97.5])
print(lo, hi)
```

?? A metric has a standard deviation of 200. Set `n_needed` to the sample size that gives a standard error of 5 (from SE = σ/√n).
```python starter
n_needed = None
```
```python check
assert n_needed == 1600, f"n_needed should be 1600, got {n_needed}"
```
```python solution
n_needed = int((200 / 5) ** 2)
```

Q: To halve the standard error of a mean, you need:
- [ ] twice the data
- [x] four times the data
- [ ] half the data
- [ ] eight times the data
> SE ∝ 1/√n, so halving it needs 4× n.

Q: The CLT says that:
- [ ] All data is normally distributed
- [x] Means of large enough samples are approximately normal, whatever the data's shape
- [ ] Large samples remove outliers
- [ ] The median equals the mean
> It's about the sampling distribution of the mean, not the raw data.

Q: The bootstrap resamples:
- [ ] Without replacement from the population
- [x] With replacement from your sample
- [ ] New data from the source
- [ ] Only the outliers
> Same size as the sample, drawn with replacement.

=== 18
## The logic of a hypothesis test
1. **Null hypothesis (H0):** no effect. "The new checkout doesn't change conversion."
2. **Alternative (H1):** there is an effect.
3. Compute how surprising your data would be **if H0 were true**. That's the **p-value**.
4. If p < α (usually 0.05), reject H0.

!> The p-value is NOT the probability that H0 is true, and NOT the probability your result is a fluke. It's P(data this extreme | H0 true).

## Errors and power
| | H0 true | H0 false |
|---|---|---|
| Reject H0 | Type I error (α), false alarm | Correct |
| Keep H0 | Correct | Type II error (β), missed effect |

**Power** = 1 − β = the chance of detecting a real effect. Aim for 80%.

## Which test?
| Question | Test |
|---|---|
| Compare a mean to a target | one-sample t-test |
| Compare means of two groups | two-sample (Welch) t-test |
| Same users before vs after | paired t-test |
| Compare two proportions | z-test for proportions |
| Are two categories related? | chi-square test |

```python
from scipy import stats
from dsdata import rides
df = rides()
df = df[df["fare_inr"] > 0]
pune = df.loc[df["city"] == "Pune", "fare_inr"].dropna()
delhi = df.loc[df["city"] == "Delhi", "fare_inr"].dropna()
t, p = stats.ttest_ind(pune, delhi, equal_var=False)
print(f"Pune mean ₹{pune.mean():.0f}, Delhi mean ₹{delhi.mean():.0f}, t = {t:.2f}, p = {p:.4f}")
```

## Proportions and chi-square
```python
from statsmodels.stats.proportion import proportions_ztest
from dsdata import ab_test
df = ab_test()
g = df.groupby("group")["converted"].agg(["sum", "count"])
z, p = proportions_ztest(g["sum"], g["count"])
print(g.assign(rate=(g["sum"] / g["count"]).round(4)))
print(f"z = {z:.2f}, p = {p:.4f}")
```

```python
import pandas as pd
from scipy.stats import chi2_contingency
from dsdata import rides
df = rides()
df["city"] = df["city"].str.strip().str.title().replace({"Bangalore": "Bengaluru"})
df["payment"] = df["payment"].str.lower()
table = pd.crosstab(df["city"], df["payment"])
chi2, p, dof, _ = chi2_contingency(table)
print(table)
print(f"chi2 = {chi2:.1f}, dof = {dof}, p = {p:.3f}  ->  {'related' if p < .05 else 'no evidence of a relationship'}")
```

## Plain-English reporting
"Variant converted at 4.95% vs 4.40% for control (p = 0.06). The difference is not statistically significant at 5%, so we can't yet conclude the new checkout is better. A longer test would give more power."

?? Ten users' task times before and after a redesign are below. Run a **paired** t-test with `scipy.stats.ttest_rel` and store the p-value in `p`. Set `significant` to True if p < 0.05.
```python starter
from scipy import stats
before = [41, 38, 45, 50, 39, 44, 47, 52, 40, 43]
after  = [36, 35, 44, 45, 37, 40, 41, 48, 38, 41]
p = None
significant = None
```
```python check
from scipy import stats
pe = stats.ttest_rel([41, 38, 45, 50, 39, 44, 47, 52, 40, 43], [36, 35, 44, 45, 37, 40, 41, 48, 38, 41]).pvalue
assert abs(p - pe) < 1e-9, "Use ttest_rel(before, after) and take .pvalue"
assert significant is True, "p is below 0.05, so significant should be True"
```
```python solution
from scipy import stats
before = [41, 38, 45, 50, 39, 44, 47, 52, 40, 43]
after  = [36, 35, 44, 45, 37, 40, 41, 48, 38, 41]
p = stats.ttest_rel(before, after).pvalue
significant = bool(p < 0.05)
```

?? Using `ab_test()`, test whether **Android** users convert at a different rate from **iOS** users with `proportions_ztest`. Store the p-value in `p_dev`.
```python starter
from statsmodels.stats.proportion import proportions_ztest
from dsdata import ab_test
df = ab_test()
p_dev = None
```
```python check
from statsmodels.stats.proportion import proportions_ztest
from dsdata import ab_test
d = ab_test(); g = d[d.device.isin(["android", "ios"])].groupby("device")["converted"].agg(["sum", "count"])
pe = proportions_ztest(g["sum"], g["count"])[1]
assert p_dev is not None and abs(p_dev - pe) < 1e-9, f"Expected p about {pe:.4f}"
```
```python solution
from statsmodels.stats.proportion import proportions_ztest
from dsdata import ab_test
df = ab_test()
g = df[df["device"].isin(["android", "ios"])].groupby("device")["converted"].agg(["sum", "count"])
z, p_dev = proportions_ztest(g["sum"], g["count"])
```

Q: p = 0.03 means:
- [ ] There's a 3% chance the null hypothesis is true
- [x] If there were no effect, data this extreme would appear about 3% of the time
- [ ] The effect is 3%
- [ ] There's a 97% chance the variant is better
> It's a statement about the data under H0, not about H0 itself.

Q: Same users measured before and after a change. Which test?
- [ ] Two-sample t-test
- [x] Paired t-test
- [ ] Chi-square
- [ ] z-test for proportions
> Paired tests use each user as their own control, which removes between-user noise.

Q: A Type II error is:
- [ ] Rejecting a true null
- [x] Missing a real effect
- [ ] Using the wrong test
- [ ] A p-value above 1
> Low power means many Type II errors.

=== 19
## Confidence intervals
A 95% CI is a range built so that, across many repeated samples, 95% of such intervals would contain the true value. Report intervals, not just p-values: they show **size** and **uncertainty** together.

```python
import numpy as np
from scipy import stats
from dsdata import rides
df = rides()
x = df.loc[df["fare_inr"] > 0, "fare_inr"].dropna()
m, se = x.mean(), x.std(ddof=1) / np.sqrt(len(x))
lo, hi = stats.t.interval(0.95, len(x) - 1, loc=m, scale=se)
print(f"Mean fare ₹{m:.1f}, 95% CI ₹{lo:.1f} to ₹{hi:.1f}")
```

## Statistical vs practical significance
With a million users, a 0.01% difference can be "significant" yet worthless. With 200 users, a 10% gain can be "not significant" yet worth testing longer. Always ask: **how big is the effect, and does it matter for the business?**

**Effect size** measures magnitude independent of sample size. Cohen's d = difference in means / pooled standard deviation (0.2 small, 0.5 medium, 0.8 large).

```python
import numpy as np
rng = np.random.default_rng(0)
a, b = rng.normal(100, 15, 50_000), rng.normal(100.4, 15, 50_000)
from scipy import stats
p = stats.ttest_ind(a, b).pvalue
d = (b.mean() - a.mean()) / np.sqrt((a.var(ddof=1) + b.var(ddof=1)) / 2)
print(f"p = {p:.5f} (significant!)  but Cohen's d = {d:.3f} (tiny)")
```

## Multiple testing: the p-hacking trap
Test 20 metrics with no real effects at α = 0.05 and you expect one false "win". Corrections:
- **Bonferroni:** use α / m. Very strict.
- **Benjamini–Hochberg (BH):** controls the false discovery rate. The industry default.

```python
import numpy as np
from scipy import stats
from statsmodels.stats.multitest import multipletests
rng = np.random.default_rng(3)
pvals = [stats.ttest_ind(rng.normal(0, 1, 200), rng.normal(0, 1, 200)).pvalue for _ in range(20)]
pvals[0] = stats.ttest_ind(rng.normal(0, 1, 200), rng.normal(0.4, 1, 200)).pvalue   # one real effect
raw = sum(p < .05 for p in pvals)
bonf = multipletests(pvals, method="bonferroni")[0].sum()
bh = multipletests(pvals, method="fdr_bh")[0].sum()
print(f"'Significant' raw: {raw}   Bonferroni: {bonf}   BH: {bh}")
```

## Non-parametric tests
When data is very skewed or ordinal (ratings 1–5), use rank-based tests: **Mann–Whitney U** instead of the two-sample t-test. A **permutation test** makes no assumptions at all: shuffle the labels and see how often a difference this big appears by chance.

```python
import numpy as np
rng = np.random.default_rng(0)
a, b = rng.exponential(300, 120), rng.exponential(360, 120)
obs = b.mean() - a.mean()
pool = np.concatenate([a, b])
diffs = []
for _ in range(5000):
    rng.shuffle(pool)
    diffs.append(pool[120:].mean() - pool[:120].mean())
p = (np.abs(diffs) >= abs(obs)).mean()
print(f"Observed difference {obs:.1f}, permutation p = {p:.4f}")
```

?? Compute a 95% CI for the conversion rate with the normal approximation: rate ± 1.96 × √(rate × (1 − rate) / n), for 230 conversions out of 4,000 visitors. Store `lo` and `hi`.
```python starter
import math
conv, n = 230, 4000
lo = hi = None
```
```python check
assert abs(lo - 0.05028) < 1e-4 and abs(hi - 0.06472) < 1e-4, f"Expected about (0.0503, 0.0647), got ({lo}, {hi})"
```
```python solution
import math
conv, n = 230, 4000
r = conv / n
se = math.sqrt(r * (1 - r) / n)
lo, hi = r - 1.96 * se, r + 1.96 * se
```

?? Given `pvals` from 8 tests, apply Benjamini–Hochberg with `multipletests(..., method="fdr_bh")` and set `n_sig` to how many remain significant.
```python starter
from statsmodels.stats.multitest import multipletests
pvals = [0.001, 0.008, 0.012, 0.041, 0.049, 0.20, 0.35, 0.80]
n_sig = None
```
```python check
assert n_sig == 3, f"BH should keep 3 significant, got {n_sig}"
```
```python solution
from statsmodels.stats.multitest import multipletests
pvals = [0.001, 0.008, 0.012, 0.041, 0.049, 0.20, 0.35, 0.80]
n_sig = int(multipletests(pvals, method="fdr_bh")[0].sum())
```

Q: A test on 2 million users shows p < 0.001 for a 0.02% lift. The right conclusion?
- [ ] Ship it, it's highly significant
- [x] It's real but probably too small to matter; weigh it against cost
- [ ] The test is broken
- [ ] Run it longer
> Significance isn't importance. Look at effect size and business value.

Q: You test 30 metrics and 2 are significant at 0.05. Best next step?
- [ ] Report both as wins
- [x] Apply a multiple-testing correction like Benjamini–Hochberg
- [ ] Drop the 28 others from the report
- [ ] Lower α to 0.10
> With 30 tests you'd expect about 1.5 false positives by chance.

Q: Which test suits 1–5 star ratings in two groups?
- [ ] Two-sample t-test
- [x] Mann–Whitney U
- [ ] Paired t-test
- [ ] z-test
> Ordinal data with few levels violates t-test assumptions; rank tests handle it.

=== 20
## Correlation
Correlation measures how strongly two variables move together, from −1 to +1. **Pearson** captures linear relationships; **Spearman** (ranks) captures any monotonic one and resists outliers.

```python
from dsdata import rides
df = rides()
df = df[(df["fare_inr"] > 0) & (df["distance_km"] < 60)]
print(df[["distance_km", "duration_min", "fare_inr", "driver_rating"]].corr().round(2))
print("Spearman fare~km:", round(df["fare_inr"].corr(df["distance_km"], method="spearman"), 3))
```

!> Correlation is not causation. Ice-cream sales correlate with drownings because summer drives both. Phase 3 teaches how to get at causation properly.

## Linear regression (OLS)
OLS fits `y = b0 + b1·x1 + b2·x2 + …` by minimising the sum of squared errors. Each coefficient is "the change in y for one unit of x, **holding the others constant**".

```python
import statsmodels.formula.api as smf
from dsdata import rides
df = rides()
df = df[(df["fare_inr"] > 0) & (df["distance_km"] < 60)].copy()
df["city"] = df["city"].str.strip().str.title().replace({"Bangalore": "Bengaluru"})
model = smf.ols("fare_inr ~ distance_km + C(city)", data=df).fit()
print(model.summary().tables[1])
print(f"R² = {model.rsquared:.3f}")
```

## Reading the output
| Field | Meaning |
|---|---|
| coef | effect of one unit of x on y, others held constant |
| std err | uncertainty of the coefficient |
| P>abs(t) | p-value for "this coefficient is 0" |
| [0.025 0.975] | 95% CI for the coefficient |
| R² | share of y's variance explained (0 to 1) |
| Adj. R² | R² penalised for adding useless predictors |

`C(city)[T.Mumbai] = 70` means a Mumbai ride costs about ₹70 more than a **Bengaluru** ride (the baseline category) of the same distance.

## Check the residuals
Residuals (actual − predicted) should look like random noise around zero. Patterns mean the model is missing something.

```python
import statsmodels.formula.api as smf
import matplotlib.pyplot as plt
from dsdata import rides
df = rides()
df = df[(df["fare_inr"] > 0) & (df["distance_km"] < 60)]
m = smf.ols("fare_inr ~ distance_km", data=df).fit()
fig, ax = plt.subplots(figsize=(7, 3))
ax.scatter(m.fittedvalues, m.resid, s=4, alpha=.4, color="#333")
ax.axhline(0, color="#e8251a"); ax.set_xlabel("Predicted fare"); ax.set_ylabel("Residual")
ax.set_title("Residuals vs fitted: look for patterns", loc="left")
plt.tight_layout()
```

The fan shape (bigger errors for bigger fares) is **heteroscedasticity**. Fixes include modelling log(fare) or using robust standard errors.

?? Fit `smf.ols("duration_min ~ distance_km", data=df)` on the filtered rides. Store the slope (coefficient of distance_km) in `slope` and R² in `r2`.
```python starter
import statsmodels.formula.api as smf
from dsdata import rides
df = rides()
df = df[(df["fare_inr"] > 0) & (df["distance_km"] < 60)]
slope = r2 = None
print(slope, r2)
```
```python check
import statsmodels.formula.api as smf
from dsdata import rides
d = rides(); d = d[(d["fare_inr"] > 0) & (d["distance_km"] < 60)]
m = smf.ols("duration_min ~ distance_km", data=d).fit()
assert abs(slope - m.params["distance_km"]) < 1e-9, "slope should be model.params['distance_km']"
assert abs(r2 - m.rsquared) < 1e-9, "r2 should be model.rsquared"
```
```python solution
import statsmodels.formula.api as smf
from dsdata import rides
df = rides()
df = df[(df["fare_inr"] > 0) & (df["distance_km"] < 60)]
m = smf.ols("duration_min ~ distance_km", data=df).fit()
slope, r2 = m.params["distance_km"], m.rsquared
print(slope, r2)
```

?? Pearson can be fooled by one outlier. Set `pearson` and `spearman` for x and y below (use pandas `.corr`). Spearman should stay high.
```python starter
import pandas as pd
x = pd.Series([1, 2, 3, 4, 5, 6, 7, 8, 9, 100])
y = pd.Series([2, 4, 5, 4, 6, 7, 8, 9, 10, 1])
pearson = spearman = None
print(pearson, spearman)
```
```python check
assert pearson < 0, f"pearson should be negative here, got {pearson}"
assert spearman > 0.4, f"spearman should be clearly positive, got {spearman}"
```
```python solution
import pandas as pd
x = pd.Series([1, 2, 3, 4, 5, 6, 7, 8, 9, 100])
y = pd.Series([2, 4, 5, 4, 6, 7, 8, 9, 10, 1])
pearson = x.corr(y)
spearman = x.corr(y, method="spearman")
print(pearson, spearman)
```

Q: A coefficient of 12.4 on distance_km in a fare model means:
- [ ] Every ride costs ₹12.4
- [x] Each extra km adds about ₹12.4, holding the other variables constant
- [ ] 12.4% of fare is explained by distance
- [ ] Distance causes fare to rise 12.4 times
> It's a marginal effect, conditional on the other predictors.

Q: R² = 0.85 tells you:
- [ ] The model is 85% accurate
- [x] 85% of the variance in y is explained by the model
- [ ] 85% of coefficients are significant
- [ ] The model will work on new data
> R² measures fit on this data, not causality or future performance.

Q: Residuals fan out as predictions grow. This is:
- [ ] Multicollinearity
- [x] Heteroscedasticity
- [ ] Overfitting
- [ ] Autocorrelation
> Non-constant error variance. Try a log transform or robust standard errors.
