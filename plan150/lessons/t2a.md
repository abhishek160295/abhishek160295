=== 31
@key A model is a formula learned from examples: features in, a prediction out.
@key Always judge a model on data it never saw during training: the test set.
@key Beat a dumb baseline first; if you can't, the model is useless.
@key Too simple underfits (bad everywhere); too flexible overfits (great on train, bad on test).
## Welcome to Phase 2: machine learning
Phase 1 taught you to clean, query, chart and test data. Phase 2 teaches computers to **learn patterns from that data and make predictions**: who will churn, which loan will default, what next week's demand will be. This is the core of the data scientist's job and of most interviews.

## In plain words
Imagine a new bank officer learning to judge loans. They study 9,000 old applications where the outcome is known, notice patterns ("big EMI compared to salary often means trouble"), and then judge new applications. Machine learning does exactly this, with maths instead of intuition:

| Officer | Machine learning |
|---|---|
| old applications with known outcomes | **training data** |
| facts on each form (salary, loan, age) | **features** (X) |
| what happened (repaid / defaulted) | **target** or label (y) |
| learning the patterns | **training** / fitting |
| judging a new form | **prediction** |
| a surprise exam on unseen forms | **test set** evaluation |

## In Excel terms
You've already done a tiny version. Adding a trendline to a scatter chart **fits a model** (a straight line) to data. Reading off the line at a new x value is **prediction**. Machine learning generalises this to many columns, curved patterns and yes/no answers, and it checks the result honestly on rows it didn't see.

## The three kinds of machine learning
| Type | You have | Goal | Example |
|---|---|---|---|
| Supervised: **classification** | labelled rows, category target | predict a class | churn yes/no, fraud, spam |
| Supervised: **regression** | labelled rows, number target | predict a quantity | delivery time, house price, demand |
| **Unsupervised** | rows, no target | find structure | customer segments, anomalies |

(A fourth, reinforcement learning, trains agents by trial and reward. It's rare in data science jobs.)

## The workflow you'll use every time
1. **Frame**: what decision will the prediction drive? What would a wrong answer cost?
2. **Split**: hold back a test set before looking closely at anything.
3. **Baseline**: the simplest guess (most common class, average value).
4. **Model**: start simple (logistic or linear regression), then try stronger models.
5. **Evaluate**: on validation data, with a metric that matches the business cost.
6. **Iterate**: better features beat fancier algorithms.
7. **Report** the test score once, at the end.

## Going deeper: the bias-variance trade-off
Every model's error on new data comes from three sources:

$$ expected error = bias² + variance + irreducible noise

- **Bias**: error from wrong assumptions. A straight line fitted to a curve is wrong no matter how much data you give it. High bias = **underfitting**.
- **Variance**: error from being too sensitive to the particular training sample. A very deep tree changes completely if you swap a few rows. High variance = **overfitting**.
- **Noise**: randomness no model can predict.

Making a model more flexible lowers bias and raises variance. The skill of machine learning is finding the sweet spot, using **regularisation**, **more data**, **simpler features** or **ensembles**. You'll see this trade-off in every model this phase.

!> A model that scores 99% on training data tells you nothing. Only the score on unseen data counts.

@video v:Gv9_4yMHFhI|A Gentle Introduction to Machine Learning|StatQuest||What machine learning is, train vs test, in plain language.
@video v:EuBBz3bI-aA|Machine Learning Fundamentals: Bias and Variance|StatQuest||Underfitting vs overfitting, the idea behind every model choice.

## Interview questions
?! What's the difference between supervised and unsupervised learning?
> Supervised learning has a target to predict (churn, price) and learns from labelled examples. Unsupervised learning has no target and looks for structure such as clusters or anomalies.

?! Why do we need a separate test set?
> To estimate performance on new data honestly. A model evaluated on its own training data looks better than it is, because it may have memorised noise.

?! Explain the bias-variance trade-off with an example.
> A straight line fitted to curved data has high bias: it's systematically wrong. A very deep decision tree has high variance: it changes a lot with small data changes and overfits. As flexibility increases, bias falls and variance rises; we pick the complexity that minimises error on validation data.

=== 32
@key Regression predicts a number; judge it by error on unseen data (MAE, RMSE).
@key Regularisation adds a penalty for big coefficients to stop overfitting.
@key Ridge (L2) shrinks all coefficients; Lasso (L1) can set some exactly to zero.
@key Scale features before regularising; tune the penalty strength (alpha) with CV.
## In plain words
Linear regression draws the best straight line (or flat surface) through your data and uses it to predict. With many features, it can bend itself to fit quirks of the training data that won't repeat. **Regularisation** is a rule that says: "fit the data, but keep the coefficients small unless they really earn their place." It's like a cricket selector who picks proven performers over one-match wonders.

## In Excel terms
`=LINEST()` or a trendline gives you ordinary linear regression. Imagine adding a penalty cell that grows with the size of every coefficient, and asking Solver to minimise **error + penalty** instead of error alone. That's Ridge or Lasso. Excel has no built-in for it; Python does it in one line.

## The two penalties
$$ Ridge:  minimise  Σ(y − ŷ)² + α × Σ βⱼ²
$$ Lasso:  minimise  Σ(y − ŷ)² + α × Σ |βⱼ|

| | Ridge (L2) | Lasso (L1) |
|---|---|---|
| Effect on coefficients | shrinks all smoothly toward 0 | shrinks, and sets some exactly to 0 |
| Feature selection | no | yes, automatic |
| Correlated features | shares weight between them | tends to pick one arbitrarily |
| Use when | many small effects, correlated inputs | you suspect only a few features matter |

**ElasticNet** mixes both and is a safe default when you're unsure.

## Why scaling matters here
The penalty treats every coefficient equally. A feature measured in rupees gets a tiny coefficient (so barely penalised), while one measured in lakhs gets a large one (heavily penalised). Standardising (mean 0, SD 1) puts everyone on the same footing. Always put the scaler and the model in one Pipeline.

## Going deeper: why Lasso gives exact zeros
Picture the constraint shapes. Ridge limits coefficients to a circle; Lasso to a diamond. The best-fit contour usually first touches the diamond **at a corner**, where some coefficients are exactly zero. The circle has no corners, so Ridge coefficients get small but rarely zero.

## Going deeper: regularisation as a prior
Ridge is equivalent to assuming, before seeing data, that coefficients are probably near zero (a Gaussian prior); Lasso assumes a sharper, Laplace-shaped prior. Bigger alpha = stronger belief in "small effects". This Bayesian view explains why regularisation helps most when data is scarce.

@video v:Q81RR3yKn30|Regularization Part 1: Ridge (L2) Regression|StatQuest||How the L2 penalty trades a little bias for much less variance.
@video v:NGf0voTMlcs|Regularization Part 2: Lasso (L1) Regression|StatQuest||Why Lasso can remove useless features entirely.
@video v:Xm2C_gTAl8c|Ridge vs Lasso Regression, Visualized!!!|StatQuest||The circle-vs-diamond picture that explains exact zeros.
@video v:1dKRdX9bfIo|Regularization Part 3: Elastic Net Regression|StatQuest||Combining both penalties.

## Interview questions
?! When would you use Lasso over Ridge?
> When you believe only a few features matter and want automatic feature selection, or need a sparse, explainable model. Ridge is better when many features each contribute a little or features are highly correlated.

?! Why must features be scaled before Ridge or Lasso?
> The penalty is applied equally to all coefficients, but a coefficient's size depends on the feature's units. Without scaling, features with large units are under-penalised and those with small units over-penalised.

?! How do you choose alpha?
> By cross-validation over a log-spaced grid (for example 0.001 to 1000), picking the value with the best validation error, often with RidgeCV or LassoCV.

=== 33
@key Logistic regression predicts a probability with a weighted sum passed through the sigmoid.
@key Coefficients act on log-odds; e^coefficient is the odds multiplier per unit.
@key It's trained by minimising log-loss, which punishes confident wrong answers.
@key The 0.5 threshold is a default, not a rule: costs should set it.
## In plain words
For yes/no questions (will this customer churn?), we want a **probability**. Logistic regression adds up weighted evidence just like linear regression, producing a score that can be any number, then squashes that score into the range 0 to 1 with an S-shaped curve called the **sigmoid**. High score → probability near 1; very negative score → near 0; score 0 → 50%.

## In Excel terms
If you've used `=1/(1+EXP(-A2))` you've written the sigmoid. Logistic regression is: `score = b0 + b1*x1 + b2*x2`, then `probability = 1/(1+EXP(-score))`. Excel's Solver could even fit it by minimising the log-loss column. Python just does it properly and fast.

## Odds and log-odds
- **Odds** = p / (1 − p). A 20% chance is odds of 1 to 4 (0.25).
- **Log-odds** = ln(odds). This is the scale on which the model is linear.

So a coefficient of 0.69 on `support_calls` means: each extra call adds 0.69 to the log-odds, which **multiplies the odds by e^0.69 ≈ 2**. That sentence is exactly what interviewers want to hear.

## Log-loss: the training objective
$$ log-loss = −mean( y × ln(p) + (1 − y) × ln(1 − p) )

If the truth is 1 and you said 0.9, loss is small (0.11). If you said 0.01, loss is huge (4.6). This makes the model careful with confident predictions, and produces well-calibrated probabilities.

## Going deeper: gradient descent
There's no closed-form solution, so the model learns iteratively: start with zero weights, compute predictions, measure how the loss changes with each weight (the **gradient**), step the weights a little downhill, repeat. For log-loss the gradient is beautifully simple:

$$ gradient = Xᵀ (p − y) / n

The **learning rate** sets the step size: too big and it overshoots; too small and it crawls. **Stochastic** gradient descent uses a small random batch of rows per step, which is how neural networks are trained on huge data.

## Going deeper: maximum likelihood
Minimising log-loss is the same as choosing the coefficients that make the observed outcomes **most likely** (maximum likelihood estimation). This connects logistic regression to statistics: its coefficients come with standard errors and p-values (in statsmodels), just like linear regression.

@video v:yIYKR4sgzI8|StatQuest: Logistic Regression|StatQuest||The whole idea in about nine minutes.
@video v:ARfXDSkQf1Y|Odds and Log(Odds), Clearly Explained!!!|StatQuest||The scale on which the model is linear.
@video v:vN5cNN2-HWE|Logistic Regression Details Pt 1: Coefficients|StatQuest||How to read and interpret the coefficients.
@video v:sDv4f4s2SB8|Gradient Descent, Step-by-Step|StatQuest||How models learn by stepping downhill.

## Interview questions
?! Why not use linear regression for a yes/no target?
> It can predict values below 0 or above 1, its errors aren't well-behaved for binary outcomes, and it's sensitive to extreme x values. Logistic regression outputs valid probabilities and is fitted with log-loss.

?! Interpret a logistic regression coefficient of −0.4 on tenure (in years).
> Each extra year of tenure multiplies the odds of churn by e^−0.4 ≈ 0.67, a 33% reduction in odds, holding other features constant.

?! What's the role of the learning rate in gradient descent?
> It scales each update step. Too high can diverge or oscillate; too low converges slowly. Adaptive optimisers and schedules adjust it during training.

=== 34
@key Every classification metric comes from the 4 boxes: TP, FP, FN, TN.
@key Precision: of those flagged, how many were right. Recall: of all real cases, how many we caught.
@key ROC-AUC measures ranking; PR-AUC is more honest when positives are rare.
@key Pick the threshold from business costs, not 0.5.
## In plain words
A model that says "no fraud" for every transaction is 99% accurate if fraud is 1%, and completely useless. **Accuracy hides the errors that matter.** Instead, count the four kinds of outcome and ask which errors are expensive.

## In Excel terms
The confusion matrix is a 2×2 **PivotTable**: rows = actual, columns = predicted, values = count. Precision and recall are simple ratios of its cells, exactly like the `=B2/(B2+C2)` formulas you'd write. Sliding the threshold is like changing the cut-off cell in an `=IF(prob>$F$1,1,0)` column and watching the pivot update.

## Which metric when?
| Situation | Metric | Why |
|---|---|---|
| False alarms are costly (spam filter, legal action) | **precision** | don't flag innocents |
| Misses are costly (cancer screening, fraud) | **recall** | catch every real case |
| Need one balanced number | **F1** | harmonic mean of the two |
| Comparing models' ranking ability | **ROC-AUC** | threshold-free |
| Rare positives (1–5%) | **PR-AUC** (average precision) | ROC-AUC looks rosy on rare classes |
| Probabilities are used directly (pricing, risk) | **log-loss, Brier** | rewards calibration |

## Reading ROC-AUC
AUC = the probability that a randomly chosen positive gets a higher score than a randomly chosen negative. 0.5 = coin flip, 0.7 = useful, 0.8 = good, 0.9+ = excellent or suspicious (check for leakage!).

## Regression metrics
| Metric | Meaning | Note |
|---|---|---|
| MAE | average size of error, in target units | easy to explain: "off by ₹120 on average" |
| RMSE | punishes large errors more | use when big misses are disproportionately bad |
| MAPE | average % error | misleading near zero |
| R² | share of variance explained vs predicting the mean | can be negative on test data |

## Going deeper: choosing a threshold with money
Write the cost of each error. If a missed churner costs ₹2,000 and an offer costs ₹200, the cost-minimising threshold satisfies, for calibrated probabilities:

$$ act when p × 2000 > 200, i.e. p > 200 / 2000 = 0.10

Then confirm it empirically on validation data, as in today's exercise. Presenting a decision as "this threshold saves ₹X lakh a month" is what gets models deployed.

@video v:Kdsp6soqA7o|Machine Learning Fundamentals: The Confusion Matrix|StatQuest||The 2×2 table every metric comes from.
@video v:sunUKFXMHGk|Machine Learning Fundamentals: Sensitivity and Specificity|StatQuest||Recall and its counterpart for negatives.
@video v:4jRBRDbJemM|ROC and AUC, Clearly Explained!|StatQuest||How the curve is drawn and what the area means.

## Interview questions
?! Your fraud model has 99% accuracy. Is it good?
> Not necessarily. If fraud is 1% of transactions, predicting "not fraud" always gives 99%. Look at precision, recall and PR-AUC, and at the business cost of misses versus false alarms.

?! When is ROC-AUC misleading?
> With heavy class imbalance: a large number of true negatives keeps the false positive rate low, so ROC-AUC stays high even when most positive predictions are wrong. PR-AUC reveals this.

?! How would you choose a classification threshold?
> From the costs of false positives and false negatives (and capacity constraints, such as how many cases a team can review), evaluated on validation data, not by defaulting to 0.5.

=== 36
@key One train/test split is noisy; cross-validation averages over k splits.
@key Use stratified folds for classification, group folds for repeated entities, time splits for time.
@key Hyperparameters are settings chosen before training; tune them with CV.
@key Random search beats grid search for the same budget.
## In plain words
Judging a batsman on a single innings is unfair: one lucky or unlucky day. You look at their average over many innings. **Cross-validation** does that for models: split the data into, say, 5 parts, train on 4 and test on the 5th, rotate five times, and average. You get a reliable score and a sense of how much it varies.

## In Excel terms
Imagine five copies of your sheet, each with a different fifth of the rows highlighted as "test". You fit the trendline on the unhighlighted rows, measure error on the highlighted ones, and average the five errors in a summary cell. `cross_val_score` does all five in one line.

## Choosing the splitter
| Your data | Splitter | Mistake it prevents |
|---|---|---|
| independent rows, number target | `KFold(shuffle=True)` | order effects |
| classification | `StratifiedKFold` | folds with unusual class mix |
| several rows per customer, patient, store | `GroupKFold` | the model recognising the same person in train and test |
| time-ordered | `TimeSeriesSplit` | training on the future to predict the past |

## Hyperparameters vs parameters
**Parameters** are learned from data (coefficients, tree splits). **Hyperparameters** are set by you before training (alpha, tree depth, learning rate). You choose them by trying values and comparing CV scores.

## Going deeper: why random search wins
Usually only one or two hyperparameters matter much. A 5×5 grid tests only 5 distinct values of the important one; 25 random trials test 25 distinct values. Bergstra and Bengio (2012) showed random search finds equal or better models with far fewer trials. Smarter still: **Bayesian optimisation** (Optuna) learns from past trials which regions look promising.

## Going deeper: nested cross-validation
If you tune on CV and report that same CV score, it's optimistic: you picked the luckiest setting. **Nested CV** puts the tuning loop inside an outer CV loop, giving an unbiased estimate. In practice, a final untouched test set does the same job more cheaply.

@video v:fSytzGwwBVw|Machine Learning Fundamentals: Cross Validation|StatQuest||k-fold cross-validation in six minutes.

## Interview questions
?! Why use cross-validation instead of a single validation split?
> It uses all data for both training and validation across folds, and averaging reduces the luck of one split, giving a more reliable estimate and a measure of its variability.

?! How would you cross-validate a model predicting next month's sales?
> With time-based splits (TimeSeriesSplit or rolling-origin evaluation): always train on earlier periods and validate on later ones, never shuffling across time.

?! Grid search or random search?
> Random search for most problems: for the same number of trials it explores more values of the parameters that matter. Use Bayesian optimisation when trials are expensive.

=== 37
@key Leakage = information unavailable at prediction time sneaks into training.
@key Ask of every feature: "Would I know this at the moment of prediction?"
@key Fit every preprocessing step inside a Pipeline so CV stays honest.
@key A suspiciously perfect feature or score usually means leakage.
## In plain words
Leakage is like a student who saw the answer key: brilliant in the practice test, lost in the real exam. It's the most common reason models that look great in a notebook fail in production, and interviewers love asking about it.

## Two kinds of leakage
| Kind | What happens | Example |
|---|---|---|
| **Target leakage** | a feature is created after, or because of, the outcome | "refund_issued" when predicting complaints; "account_closed_date" when predicting churn |
| **Train-test contamination** | the test rows influence training | scaling, imputing or selecting features on all data before splitting; duplicate rows across splits |

## In Excel terms
Contamination is like computing `=AVERAGE(B:B)` over the whole column, including the rows you later "hold out", then using that average to fill blanks in the training rows. The held-out rows have quietly shaped your training data. A Pipeline is the equivalent of making every formula reference only the training rows.

## Pipelines and ColumnTransformer
- A **Pipeline** chains steps: impute → scale → model. Calling `fit` fits each step on the training rows only; `predict` applies them in order.
- A **ColumnTransformer** sends numeric columns through one mini-pipeline and categorical columns through another.
- The fitted pipeline is **one object** you can save and deploy: no risk of forgetting a preprocessing step in production.

## Going deeper: subtle leaks seen in real projects
- **Time leakage**: features computed with future data (a 30-day average that includes days after the prediction date).
- **Group leakage**: the same customer in train and test; the model memorises customers, not patterns.
- **ID leakage**: row IDs or timestamps correlated with the target because of how data was collected.
- **Tuning leakage**: choosing the model by test score many times.
- **Preprocessing leakage** in text: fitting a vocabulary or TF-IDF on all documents.

Defences: split first, build features with explicit "as-of" dates, group-aware CV, and treat any AUC above about 0.95 on a hard problem as a bug until proven otherwise.

## Interview questions
?! What is data leakage? Give two examples.
> Using information during training that won't be available at prediction time. Examples: a feature recorded after the outcome (a cancellation reason when predicting churn), or scaling and feature selection fitted on the whole dataset before cross-validation.

?! Your model has 0.99 AUC on a problem where 0.75 is typical. What do you do?
> Suspect leakage. Check feature importances for a dominant feature, verify each feature's timestamp against the prediction moment, check for duplicates and group overlap across splits, and confirm preprocessing is inside the pipeline.

?! Why are pipelines important?
> They guarantee every preprocessing step is fitted only on training folds during CV, prevent train/production mismatch, and package the whole model into one deployable object.

=== 38
@key A decision tree is a flowchart of yes/no questions learned from data.
@key It chooses each split to make the groups purer (lower Gini or entropy).
@key Trees need no scaling and capture interactions, but overfit when grown deep.
@key Control trees with max_depth, min_samples_leaf or pruning.
## In plain words
A doctor's triage chart asks: "Fever above 102? → Yes: breathing difficulty? → …". A decision tree learns such a chart from data. At each step it picks the question that best separates the outcomes. It's the most intuitive model, and the building block of the two most powerful tabular methods (random forests and gradient boosting).

## In Excel terms
A decision tree is a learned **nested IF**: `=IF(calls>3, IF(tenure<6,"churn","stay"), IF(late>1,"churn","stay"))`. You'd never guess the best thresholds by hand; the tree finds them by trying every possible split.

## How splits are chosen
**Gini impurity** of a group = 1 − Σ (share of each class)². Pure group → 0; 50/50 → 0.5. For each feature and each possible threshold, compute the weighted Gini of the two resulting groups; take the split with the biggest drop. Repeat inside each group. (**Entropy** is an alternative measure that gives almost identical trees. For regression trees, the criterion is variance, or squared error.)

## Strengths and weaknesses
| Strengths | Weaknesses |
|---|---|
| easy to explain and draw | overfits if grown deep |
| no scaling needed; handles mixed types | unstable: small data change → different tree |
| captures interactions and thresholds automatically | step-shaped predictions; poor at smooth trends |
| fast | greedy: each split is best locally, not globally |

## Going deeper: controlling complexity
- `max_depth`: hard limit on questions in a row.
- `min_samples_leaf`: every leaf must hold at least this many rows, so no leaf represents a single customer.
- `ccp_alpha` (cost-complexity pruning): grow fully, then cut back branches whose improvement doesn't justify their size. Choose alpha by CV.

The instability is the key insight: a single tree has **high variance**. Averaging many varied trees (forests) or adding many small corrective trees (boosting) fixes it.

@video v:_L39rN6gz7Y|Decision and Classification Trees, Clearly Explained!!!|StatQuest||How a tree picks each question using Gini impurity.
@video v:g9c66TUylZ4|Regression Trees, Clearly Explained!!!|StatQuest||Trees that predict numbers.
@video v:D0efHEJsfHo|How to Prune Regression Trees, Clearly Explained!!!|StatQuest||Cost-complexity pruning to stop overfitting.

## Interview questions
?! How does a decision tree decide where to split?
> For every feature and candidate threshold it computes how much the split reduces impurity (Gini or entropy for classification, variance for regression), weighted by group sizes, and greedily picks the best split, then repeats in each child.

?! Why do decision trees overfit and how do you prevent it?
> Unrestricted, they keep splitting until leaves are pure, memorising noise. Limit depth, require a minimum leaf size, prune with cost-complexity, or use ensembles.

?! Do trees need feature scaling?
> No. Splits depend only on the order of values, so any monotonic transformation of a feature gives the same tree.

=== 39
@key A random forest averages many decorrelated trees to cut variance.
@key Each tree sees a bootstrap sample of rows and a random subset of features per split.
@key Out-of-bag rows give a free validation score.
@key Prefer permutation importance over impurity importance for honest rankings.
## In plain words
Ask one expert and you get their blind spots. Ask 500 independent experts and average their answers, and individual mistakes cancel out. A random forest grows hundreds of trees, each trained on a slightly different version of the data, and averages their votes. It's accurate, hard to break and needs little tuning, which makes it a superb default.

## In Excel terms
Think of 500 sheets, each built from a random resample of your rows (some rows twice, some missing), each with its own nested-IF tree. The final prediction cell is `=AVERAGE()` across the 500 sheets' predictions.

## The two sources of randomness
1. **Bootstrap rows** (bagging): each tree trains on n rows sampled with replacement, about 63% unique rows.
2. **Random features**: at each split, only a random subset of features is considered (`max_features`, typically √p for classification). This stops one strong feature from making every tree identical.

Averaging B trees with pairwise correlation ρ and variance σ² gives variance ρσ² + (1 − ρ)σ²/B. More trees shrink the second term; feature randomness shrinks ρ. That formula **is** the random forest.

## Out-of-bag (OOB) score
Each row is left out of about 37% of the trees. Predict each row using only those trees, and you have a validation score without a separate split.

## Going deeper: feature importance done right
- **Impurity importance** (`feature_importances_`): total Gini reduction from each feature. Fast, but biased toward continuous and high-cardinality features, and computed on training data.
- **Permutation importance**: shuffle one column in validation data and measure how much the score drops. Model-agnostic and honest, but correlated features share (and can hide) importance: shuffle one and the model leans on its twin.

@video v:J4Wdy0Wc_xQ|StatQuest: Random Forests Part 1 - Building, Using and Evaluating|StatQuest||Bootstrapping, random features and out-of-bag error.

## Interview questions
?! Why does a random forest outperform a single decision tree?
> Averaging many trees reduces variance. Bootstrapped rows and random feature subsets make the trees different from each other, so their errors partly cancel, while each tree stays low-bias.

?! What is the out-of-bag error?
> The error measured on each row using only trees that didn't see it in their bootstrap sample. It approximates validation error without a holdout set.

?! Does adding more trees cause overfitting?
> No. More trees only reduce the variance of the average until it plateaus; the cost is compute time.

=== 40
@key Boosting builds small trees one after another, each fixing the errors left so far.
@key A small learning rate plus many trees generalises best.
@key Gradient boosting fits each tree to the negative gradient of the loss.
@key LightGBM, XGBoost and CatBoost dominate tabular data; HistGradientBoosting is sklearn's version.
## In plain words
A forest is a committee voting independently. Boosting is a relay of specialists: the first makes a rough guess, the second studies only what the first got wrong and corrects part of it, the third corrects what's still wrong, and so on. Hundreds of small, humble corrections add up to an extremely accurate model.

## In Excel terms
Column B is the target. Column C starts as the average of B. Column D = B − C (the residuals). Fit a tiny two-level IF to predict D, then update C = C + 0.1 × that prediction. Recompute D. Repeat 300 times. That's gradient boosting for regression, exactly what today's exercise codes.

## Why "gradient"?
For squared error, the residual y − ŷ is exactly the negative gradient of the loss. For other losses (log-loss for classification, absolute error, ranking losses), each new tree fits the negative gradient instead. The same algorithm then optimises any differentiable loss.

## Forest vs boosting
| | Random forest | Gradient boosting |
|---|---|---|
| Trees | deep, independent | shallow, sequential |
| Mostly reduces | variance | bias |
| Tuning | forgiving | needs learning rate, trees, depth |
| More trees | never hurts | eventually overfits: use early stopping |
| Typical accuracy on tabular data | very good | usually best |

## Going deeper: the modern libraries
- **XGBoost**: second-order gradients, regularised leaves, the library that won Kaggle in 2015–17.
- **LightGBM**: bins features into histograms and grows leaf-wise; very fast on big data.
- **CatBoost**: ordered target statistics for categorical features and symmetric trees; strong defaults.
- **sklearn HistGradientBoosting**: LightGBM-style, native missing values and categoricals; runs in this browser lab.

On structured/tabular data these still beat deep learning in most benchmarks (Grinsztajn et al., 2022).

## Going deeper: AdaBoost, the ancestor
AdaBoost reweights rows: misclassified rows get more weight so the next stump focuses on them. Gradient boosting generalised this idea to any loss.

@video v:LsK-xG1cLYA|AdaBoost, Clearly Explained|StatQuest||The original boosting idea: focus on the mistakes.
@video v:3CC4N4z3GJc|Gradient Boost Part 1: Regression Main Ideas|StatQuest||Trees fitted to residuals, step by step.
@video v:2xudPOBz-vs|Gradient Boost Part 2: Regression Details|StatQuest||Where the 'gradient' comes from.
@video v:jxuNLH5dXCs|Gradient Boost Part 3: Classification|StatQuest||Boosting for yes/no targets with log-odds.

## Interview questions
?! What's the difference between bagging and boosting?
> Bagging trains models independently on bootstrap samples and averages them, reducing variance (random forest). Boosting trains models sequentially, each correcting the previous ensemble's errors, reducing bias (gradient boosting, AdaBoost).

?! Why use a small learning rate in gradient boosting?
> Each tree then corrects only a fraction of the error, so the ensemble moves cautiously and generalises better. It needs more trees, chosen by early stopping.

?! Why does gradient boosting usually beat neural networks on tabular data?
> Trees handle heterogeneous features, irregular decision boundaries, missing values and uninformative features well with little preprocessing; neural networks need more data and tuning and are biased toward smooth functions.

=== 41
@key Tune the learning rate with early stopping first; it sets the scale for everything else.
@key Early stopping picks the number of trees from validation loss.
@key Then tune tree size, minimum leaf size and regularisation with random or Bayesian search.
@key Tuning adds less than good features and correct validation.
## In plain words
Tuning boosting is like adjusting a recipe: the learning rate is the heat, the number of trees is cooking time, tree size is how much each ingredient is chopped. Turn the heat down and you need more time. **Early stopping** means tasting as you go and taking the pot off the stove when it stops improving.

## The priority list
| Step | Setting | Typical range |
|---|---|---|
| 1 | learning rate + early stopping | 0.01–0.1 |
| 2 | leaves / depth | 15–63 leaves, depth 3–8 |
| 3 | minimum samples per leaf | 20–300 |
| 4 | L2 regularisation | 0–10 |
| 5 | row and column subsampling | 0.6–1.0 |

## In Excel terms
A **Data Table** (What-If Analysis) that tries combinations of two input cells and records the output is a grid search. Random search is like filling those inputs with `=RAND()`-based values for 30 rows instead of a neat grid. Both need a validation score as the output cell, never the training score.

## Going deeper: Bayesian optimisation (Optuna)
Instead of guessing blindly, Optuna's TPE sampler models which regions of the search space gave good scores and samples more there. It also **prunes** unpromising trials early. On a laptop:

$$ def objective(trial):
$$     params = {"learning_rate": trial.suggest_float("lr", 0.01, 0.2, log=True), ...}
$$     return cross_val_score(LGBMClassifier(**params), X, y, cv=5, scoring="roc_auc").mean()
$$ optuna.create_study(direction="maximize").optimize(objective, n_trials=100)

## Going deeper: don't overtune
Every comparison on the same CV folds slightly overfits those folds. Differences smaller than the fold-to-fold standard deviation are noise. Re-check the winner with a different CV seed before trusting it.

@video v:OtD8wVaFm6E|XGBoost Part 1: Regression|StatQuest||How XGBoost's regularised trees are built.

## Interview questions
?! How do you choose the number of trees in gradient boosting?
> With early stopping: train with a large maximum, monitor a validation metric, and stop when it hasn't improved for a set number of rounds.

?! Which hyperparameters matter most in LightGBM or XGBoost?
> The learning rate (with early-stopped number of trees), tree complexity (num_leaves or max_depth), minimum child samples, regularisation, and subsampling of rows and columns.

?! What is Bayesian optimisation and why use it for tuning?
> It builds a probabilistic model of score versus hyperparameters from past trials and chooses the next trial where improvement is most likely, finding good settings in fewer trials than grid or random search.
