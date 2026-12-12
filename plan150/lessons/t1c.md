=== 15
@key Describe data by centre, spread and shape.
@key Mean far above median = right skew; report the median.
@key Standard deviation measures typical distance from the mean; IQR is the robust version.
@key Investigate outliers before deleting them: error, fraud or your best customer?
## Why descriptive statistics come first
Before any model or test, you summarise. Three questions describe any numeric variable: **where is the centre, how spread out is it, and what shape is it?** Getting these wrong leads to the most common analytics mistake: reporting an average that describes nobody.

## In Excel terms
| Excel | Python |
|---|---|
| `=AVERAGE(B:B)` | `s.mean()` |
| `=MEDIAN(B:B)` | `s.median()` |
| `=MODE.SNGL(B:B)` | `s.mode()` |
| `=STDEV.S(B:B)` (sample) | `s.std()` (divides by n − 1) |
| `=QUARTILE.INC(B:B, 1)` | `s.quantile(0.25)` |
| Insert → Histogram | `plt.hist(s)` |

## Centre
- **Mean**: the balance point. Uses every value, so a few extreme values drag it.
- **Median**: the middle value. Robust: half the data is below, half above, regardless of outliers.
- **Mode**: the most common value. Useful for categories.

When the mean is far above the median, the distribution is **right-skewed** (a long tail of large values). Income, order values, session lengths, city populations and delivery times are all right-skewed, which is why companies report median and P90.

## Spread
$$ variance  s² = Σ(xᵢ − x̄)² / (n − 1)
$$ std dev   s  = √s²
$$ IQR = Q3 − Q1

Why divide by **n − 1** (Bessel's correction)? The sample mean is computed from the same data, so deviations from it are slightly smaller than deviations from the true population mean. Dividing by n − 1 corrects that bias. The standard deviation is in the original units; the variance is in squared units. The IQR is the robust alternative, unaffected by outliers.

## Shape: the distributions you must recognise
| Distribution | Models | Key fact |
|---|---|---|
| Normal | heights, measurement error, averages of many things | 68–95–99.7% within 1, 2, 3 SD |
| Binomial | number of successes in n yes/no trials (conversions) | mean np, variance np(1−p) |
| Poisson | counts per interval (orders per minute) | mean = variance = λ |
| Exponential | waiting time between events | memoryless |
| Log-normal | incomes, prices, durations | the log is normal; take logs before modelling |
| Power law | followers, city sizes, word frequency | a few huge values dominate; the mean can be meaningless |

!> When a variable spans orders of magnitude (₹50 to ₹50,000), plot and model its **log**. Many skewed variables become nearly normal on a log scale.

## Outliers: error or signal?
The z-score rule (|z| > 3) assumes normality and is itself distorted by the outliers it's looking for. The IQR rule (below Q1 − 1.5·IQR or above Q3 + 1.5·IQR) is robust. But the real question is never the rule; it's **why** the value is extreme. A ₹1,00,000 order may be a data-entry error, fraud, or your most valuable customer. Investigate before deleting.

@video v:qBigTkBLU6g|Histograms, Clearly Explained|StatQuest|4 min|How to read the shape of a distribution.
@video v:SzZ6GpcfoQY|Calculating the Mean, Variance and Standard Deviation, Clearly Explained|StatQuest||Including why we divide by n − 1.
@video v:IFKQLDmRK0Y|Quantiles and Percentiles, Clearly Explained|StatQuest|7 min|Median, quartiles, IQR and P90.
@video v:rzFX5NWojp0|The Normal Distribution, Clearly Explained|StatQuest|5 min|The bell curve and the 68–95–99.7 rule.

## Interview questions
?! Average order value went up 20% but median didn't change. What happened?
> A small number of very large orders pulled the mean up (right skew), while the typical order is unchanged. Look at the distribution and the top orders: it might be a few bulk buyers, a pricing error, or fraud.

?! Why divide by n − 1 in the sample variance?
> Deviations are measured from the sample mean, which is fitted to the same data, so they underestimate the spread around the true mean. Dividing by n − 1 makes the estimator unbiased.

?! Which distribution would you use for the number of orders per minute?
> Poisson, if orders arrive independently at a constant average rate. Check whether variance ≈ mean; if variance is much larger (overdispersion), use a negative binomial.

=== 16
@key Probability is "what share of rows?"; conditional probability narrows the sheet first.
@key Bayes flips P(B|A) into P(A|B) using the base rate.
@key With rare events, most alarms are false alarms.
@key Expected value is the long-run average outcome of a decision.
## Probability: the language of uncertainty
Probability assigns numbers between 0 and 1 to events. Data science uses it everywhere: predicted churn probability, conversion rates, spam scores, the uncertainty around every estimate. Three rules do most of the work:

$$ P(A or B) = P(A) + P(B) − P(A and B)
$$ P(A and B) = P(A) · P(B | A)
$$ independent ⇔ P(A and B) = P(A) · P(B)

## In Excel terms
Probability is "what share of rows?". The probability that a ride is in Pune is `=COUNTIF(city,"Pune")/COUNTA(city)`. A **conditional** probability narrows the sheet first: the probability a ride is cash **given** it's in Pune is `=COUNTIFS(city,"Pune",pay,"cash")/COUNTIF(city,"Pune")`. Bayes' theorem is how you flip that around when you only know it one way.

## Conditional probability and Bayes
P(A | B) means "the probability of A **given that** B happened". It's not the same as P(B | A), and confusing them is called the **prosecutor's fallacy**. Bayes' theorem flips the conditioning:

$$ P(H | E) = P(E | H) · P(H) / P(E)

In words: **posterior = likelihood × prior / evidence**. The prior is what you believed before seeing evidence; the posterior is what you believe after.

## The base-rate effect
A fraud model flags 99% of fraud and wrongly flags only 1% of legitimate transactions. Fraud is 0.1% of transactions. If a transaction is flagged, what's the chance it's fraud?

$$ P(fraud | flag) = 0.99 × 0.001 / (0.99 × 0.001 + 0.01 × 0.999) ≈ 9%

Over 90% of flags are false alarms, because legitimate transactions vastly outnumber fraud. This is why precision collapses on rare-event problems, and why you'll meet precision-recall curves and class imbalance in Phase 2.

## Expectation and variance
The **expected value** is the probability-weighted average outcome: the long-run average if you repeated the situation many times. It's how you compare business decisions under uncertainty: the expected profit of a coupon campaign, the expected cost of a fraud-review policy. Key properties: E[aX + b] = aE[X] + b, and E[X + Y] = E[X] + E[Y] **always**, even when X and Y are dependent. Variance adds only for independent variables.

## Going deeper: simulation as a superpower
When the maths gets hard, simulate: generate many random scenarios and count. With NumPy you can check any probability claim in five lines. Senior data scientists use simulation to sanity-check formulas, estimate power, and model business uncertainty.

@video v:_IgyaD7vOOA|Conditional Probabilities, Clearly Explained|StatQuest||P(A | B) built from a simple table of counts.
@video v:HZGCoVF3YvM|Bayes theorem, the geometry of changing beliefs|3Blue1Brown|15 min|The best visual intuition for Bayes and the base-rate effect.
@video v:KLs_7b7SKi4|Expected Values, Main Ideas|StatQuest||Expected value as a long-run average, with a worked example.

## Interview questions
?! A test for a rare disease (1 in 1,000) is 99% sensitive and 95% specific. You test positive. Probability you have it?
> P = 0.99 × 0.001 / (0.99 × 0.001 + 0.05 × 0.999) ≈ 1.9%. The low base rate means most positives are false positives.

?! Is E[X + Y] = E[X] + E[Y] true when X and Y are dependent?
> Yes. Linearity of expectation holds regardless of dependence. Variance is the one that needs independence (or a covariance term).

?! You roll two dice. What's the probability the sum is at least 10?
> Sums of 10, 11 and 12 occur in 3 + 2 + 1 = 6 of 36 outcomes, so 1/6.

=== 17
@key A sample's answer varies from sample to sample; the standard error measures how much.
@key 4× the data halves the uncertainty (√n).
@key The central limit theorem: averages are roughly normal even if data isn't.
@key The bootstrap: resample your data to see how much a number could move.
## The core problem of statistics
You almost never see the whole population: all customers, all future orders. You see a **sample**, and you compute a statistic (a mean, a conversion rate) that will differ from sample to sample. Inference is about quantifying that variation so you know how much to trust your number.

## In Excel terms
Take 1,000 random rows (`=RAND()`, sort, take the top 1,000) and compute the average. Do it again: you get a slightly different average. Do it 10,000 times and plot those averages: that histogram is the **sampling distribution**, and its spread is the **standard error**. The bootstrap is exactly this, done in Python in a second instead of hours of copy-paste.

## Sampling distributions
Imagine drawing a sample of 1,000 users, computing their mean spend, and repeating that thousands of times. The distribution of those means is the **sampling distribution**. Its standard deviation is the **standard error** (SE):

$$ SE(mean) = σ / √n
$$ SE(proportion) = √( p(1 − p) / n )

The √n is the most important square root in business: to halve your uncertainty you need **four times** the data. That's why A/B tests on small effects need huge samples.

## The central limit theorem
Whatever the shape of the original data (skewed, bimodal, anything with finite variance), the distribution of the **sample mean** becomes approximately **normal** as n grows. That's why normal-based confidence intervals and z-tests work for averages of very non-normal metrics like revenue per user, given enough data.

Caveats: with heavy tails (revenue with whales), "enough data" can mean tens of thousands of observations. And the CLT is about the **mean**, not the individual values.

## Sampling bias: no formula can fix it
The SE measures random error only. If your sample isn't representative, more data just gives you a precise wrong answer. Classic biases:
- **Selection bias**: surveying only app users about app satisfaction.
- **Survivorship bias**: studying only companies that survived.
- **Non-response bias**: unhappy users don't answer the survey.

## The bootstrap
Efron's bootstrap (1979) estimates a sampling distribution **from the sample itself**: resample your data with replacement many times, recompute the statistic each time, and look at the spread. It works for medians, percentiles, ratios and model metrics: things with no simple SE formula. The idea: your sample is your best guess of the population, so sampling from it mimics sampling from the population.

@video v:YAlJCEDH2uY|The Central Limit Theorem, Clearly Explained|StatQuest|7 min|Why averages become normal, even from skewed data.
@video v:Xz0x-8-cgaQ|Bootstrapping, Main Ideas|StatQuest|9 min|Resampling to measure uncertainty.
@video v:A82brFpdr9g|Standard Deviation vs Standard Error, Clearly Explained|StatQuest||The difference that confuses everyone, and why SE shrinks with √n.
@video v:XLCWeSVzHUU|Sampling from a Distribution, Clearly Explained|StatQuest||What a sample is and why each sample gives a different answer.

## Interview questions
?! What does the central limit theorem say and why does it matter for A/B testing?
> The sample mean is approximately normally distributed for large n, whatever the underlying distribution. That's what justifies z-tests and normal confidence intervals for conversion rates and average revenue.

?! How would you get a confidence interval for the median delivery time?
> Bootstrap: resample the delivery times with replacement thousands of times, compute the median each time, and take the 2.5th and 97.5th percentiles of those medians.

?! Your survey of 50,000 users has a tiny standard error. Can you trust it?
> Only if the sample is representative. A tiny SE says nothing about selection or non-response bias. Check who responded versus the full user base.

=== 18
@key A test asks: if nothing were going on, how surprising is this data?
@key The p-value is NOT the probability the result is a fluke.
@key Power is the chance of detecting a real effect; plan sample size for it.
@key Default to Welch's t-test for means and the z-test for conversion rates.
## The logic of a hypothesis test
A hypothesis test is **proof by contradiction with probabilities**. Assume nothing is going on (the **null hypothesis**, H₀: the new checkout has the same conversion as the old). Ask how surprising your data would be if that were true. If it's very surprising, reject H₀.

The **p-value** is: assuming H₀ is true, the probability of seeing data at least as extreme as what you observed.

It is **not**: the probability that H₀ is true, the probability your result is a fluke, or the size of the effect. These misreadings are the most common error in industry and interviews.

## In Excel terms
Excel has `=T.TEST(range1, range2, 2, 3)` (two-tailed, unequal variances = Welch). It returns a p-value. Today you learn what that number actually means, when that test is the wrong one, and why "p < 0.05" alone isn't a decision.

## Going deeper: the test statistic
Most tests share one shape:

$$ test statistic = (observed effect − effect under H₀) / standard error

For two conversion rates: z = (p₂ − p₁) / SE. A z of 2 means the observed difference is two standard errors from zero. Under H₀, |z| > 1.96 happens only 5% of the time, so p < 0.05.

## The two errors and power
| | H₀ true (no effect) | H₀ false (real effect) |
|---|---|---|
| Reject H₀ | **Type I error** (false positive), rate α | correct: probability = **power** |
| Don't reject | correct | **Type II error** (false negative), rate β |

**Power = 1 − β** is the chance of detecting an effect that really exists. Power rises with sample size, effect size and α, and falls with noise. Industry standard: α = 0.05, power = 0.8. Running an underpowered test wastes the experiment: "not significant" then means "we couldn't tell", not "no effect".

## Choosing a test
| Data | Question | Test |
|---|---|---|
| two means, roughly normal or large n | is there a difference? | Welch's t-test |
| two proportions | conversion difference | two-proportion z-test |
| categories × categories | are they related? | chi-square test |
| skewed, small samples, ordinal | do distributions differ? | Mann–Whitney U |
| same users before/after | paired change | paired t-test |
| 3+ groups | any difference? | ANOVA (then pairwise with correction) |

!> Welch's t-test (unequal variances) should be your default over Student's t-test. It's equally good when variances match and much safer when they don't.

@video v:0oc49DyA3hU|Hypothesis Testing and the Null Hypothesis, Clearly Explained|StatQuest||The logic of H₀ without jargon.
@video v:vemZtEM63GY|p-values: What they are and how to interpret them|StatQuest|11 min|What a p-value is, and what it isn't.
@video v:nnBJeb_I-q8|StatQuickie: Which t test to use|StatQuest|5 min|Choosing the right t-test.
@video v:Rsc5znwR5FA|Statistical Power, Clearly Explained|StatQuest|8 min|Why 'not significant' doesn't mean 'no effect'.
@video v:VX_M3tIyiYk|Power Analysis, Clearly Explained|StatQuest|17 min|How big a sample you need before you start.

## Interview questions
?! Explain a p-value to a product manager.
> "If the new design truly made no difference, we'd see a gap this big or bigger only 3% of the time by chance. That's rare, so we believe the difference is real." Then give the effect size and its confidence interval, which is what they actually need.

?! Your test came back p = 0.3. Can you conclude the feature has no effect?
> No. Absence of evidence isn't evidence of absence. Check the power: if the test could only detect a 10% lift and the true effect is 2%, it was never going to be significant. Look at the confidence interval for the range of plausible effects.

?! What increases statistical power?
> Larger samples, larger true effects, less noise (variance reduction such as CUPED, better metrics), and a higher α.

=== 19
@key A confidence interval gives the size of the effect and the uncertainty around it.
@key Significant isn't the same as important: always translate into money.
@key Testing many things guarantees false positives; correct for it.
@key Rank-based tests handle skewed and small data.
## Confidence intervals: the better answer
A p-value answers "is there an effect?". A confidence interval answers the question the business actually asks: **"how big is it, and how sure are we?"**

$$ 95% CI = estimate ± 1.96 × SE

The correct interpretation is about the **procedure**: if we repeated the study many times, 95% of intervals built this way would contain the true value. It's not "a 95% probability the true value is in this particular interval" (that's the Bayesian credible interval). In practice, read it as the range of effect sizes compatible with the data.

A 95% CI that excludes zero corresponds to p < 0.05. The CI tells you more: a lift of +0.1% to +0.3% and a lift of +0.1% to +25% are both significant, but they mean very different things for a launch decision.

## In Excel terms
`=CONFIDENCE.NORM(0.05, stdev, n)` gives the "±" part of a 95% confidence interval for a mean. Everything today is about reading that ± properly, and about why testing 20 slices of a pivot table will always find something "significant".

## Statistical vs practical significance
With millions of users, a 0.01% lift can be highly significant and completely worthless. With 200 users, a 15% lift can be non-significant and still worth investigating. Always pair significance with **effect size**: the absolute difference, the relative lift, or a standardised measure such as **Cohen's d** (difference in means divided by the pooled SD; 0.2 small, 0.5 medium, 0.8 large). Then translate it into money.

## Multiple testing
Test 20 metrics with α = 0.05 and no real effects, and you expect one "significant" result by chance:

$$ P(at least one false positive) = 1 − 0.95²⁰ ≈ 64%

Corrections:
- **Bonferroni**: use α / m for each of m tests. Simple, conservative.
- **Holm**: a step-down version of Bonferroni, uniformly more powerful.
- **Benjamini–Hochberg**: controls the **false discovery rate** (the share of your "discoveries" that are false), better when you screen many metrics or features.

**p-hacking** is the informal version: trying many slices, metrics, outlier rules or stopping times until something is significant. The defence is pre-registration: decide the primary metric, sample size and analysis before you look.

## Going deeper: non-parametric tests
Rank-based tests (Mann–Whitney, Wilcoxon, Kruskal–Wallis) replace values with ranks, so outliers and skew don't break them. They test whether one distribution tends to produce larger values, not specifically whether means differ. Use them for small, skewed or ordinal data (ratings from 1 to 5).

@video v:TqOeMYtOc1w|Confidence Intervals, Clearly Explained|StatQuest||Built on the bootstrap you learned on Day 17.
@video v:HDCOUXE3HMM|p-hacking: What it is and how to avoid it|StatQuest|14 min|Multiple testing and why it fools smart people.
@video v:K8LQSvtjcEo|False Discovery Rates (FDR), Clearly Explained|StatQuest||The Benjamini–Hochberg idea from today's lesson.

## Interview questions
?! Interpret a 95% CI of [1.2%, 3.8%] for a conversion lift.
> The data are consistent with a true lift between 1.2 and 3.8 percentage points. It excludes zero, so it's significant at 5%. Even the low end may be worth shipping; compute the revenue impact at both ends.

?! A PM checked 15 metrics and one is significant at p = 0.04. Ship?
> Not on that basis. With 15 tests you'd expect about 0.75 false positives. Apply a correction (Holm or BH), check whether it was the pre-registered primary metric, and look for a plausible mechanism. Otherwise treat it as a hypothesis for a follow-up test.

=== 20
@key Correlation measures linear association, not causation. Always plot.
@key Regression coefficient = change in y per unit of x, holding the rest constant.
@key R² always rises with more variables; judge models on new data.
@key Check residual plots before trusting regression output.
## Correlation
Pearson's r measures the strength of a **linear** relationship, from −1 to +1. It's the covariance scaled by both standard deviations, so it has no units.

$$ r = cov(X, Y) / (σₓ σᵧ)

Limitations you must state in interviews:
- It only sees **linear** patterns: a perfect U-shape can have r ≈ 0.
- It's sensitive to outliers. **Spearman's** ρ (correlation of ranks) is robust and captures any monotonic relationship.
- r² is the share of variance in Y explained by a linear function of X.
- **Correlation isn't causation**: confounders, reverse causality and coincidence all produce correlation. Phase 3 covers how to get at causation.

Anscombe's quartet (four datasets with identical r, means and regression line but completely different pictures) is the permanent reminder: **always plot**.

## In Excel terms
`=CORREL(A:A, B:B)` gives Pearson's r. Adding a trendline to a scatter chart (with "Display R-squared") is simple linear regression. `=LINEST()` or the Analysis ToolPak's Regression gives coefficients, standard errors and p-values. Python's `statsmodels` gives the same table, scales to many variables, and adds the diagnostics you need to trust it.

## Linear regression (OLS)
Ordinary least squares finds the line (or hyperplane) minimising the sum of squared residuals:

$$ y = β₀ + β₁x₁ + … + βₚxₚ + ε
$$ minimise Σ (yᵢ − ŷᵢ)²

Each coefficient βⱼ is the expected change in y for a one-unit change in xⱼ **holding the other variables constant**. That "holding constant" is what makes multiple regression powerful, and what makes coefficients change when you add or remove correlated variables.

## Going deeper: the assumptions (LINE)
- **L**inearity: the relationship really is linear in the parameters.
- **I**ndependence: errors aren't correlated (violated by time series and repeated users).
- **N**ormality of errors: matters for small-sample p-values, not for the estimates.
- **E**qual variance (homoscedasticity): violated when errors fan out as values grow. Use robust (HC) standard errors or model log(y).

You check them with residual plots: residuals vs fitted values should look like a shapeless cloud.

## Going deeper: reading regression output
- **Coefficient**: effect size in the units of y.
- **Standard error, t, p-value**: is the coefficient distinguishable from zero?
- **R²**: share of variance explained. It always rises when you add variables; **adjusted R²** penalises complexity.
- **Multicollinearity**: when predictors are highly correlated, coefficients become unstable and their SEs inflate. Check the variance inflation factor (VIF > 5–10 is a warning).

!> For prediction you care about out-of-sample error. For explanation you care about unbiased coefficients and their uncertainty. Phase 2 is about the first; Phase 3 is about the second.

@video v:xZ_z8KWkhXE|Pearson's Correlation, Clearly Explained|StatQuest||What r and r² really mean.
@video v:nk2CQITm_eo|Linear Regression, Clearly Explained|StatQuest||Least squares, R² and the regression p-value.
@video v:bMccdk8EdGo|R-squared, Clearly Explained|StatQuest||What R² measures and its limits.
@video v:EkAQAi3a4js|Multiple Regression, Clearly Explained|StatQuest||Several predictors at once, and 'holding others constant'.

## Interview questions
?! Ice-cream sales correlate with drowning deaths. Explain.
> A confounder, hot weather, drives both. Correlation can come from confounding, reverse causation or chance; establishing causation needs an experiment or a causal design.

?! What does a coefficient of 12.5 on distance_km mean in a fare regression?
> Holding the other variables constant, each extra kilometre is associated with ₹12.5 higher fare on average.

?! R² went up when I added a random noise column. Why?
> R² never decreases when you add a variable, because OLS can always use it to fit noise. Use adjusted R² or, better, held-out error to judge whether a variable helps.
