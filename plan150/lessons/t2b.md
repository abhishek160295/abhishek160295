=== 43
@key KNN predicts from the most similar rows; always scale features first.
@key Naive Bayes multiplies each feature's evidence; fast and strong on text.
@key SVMs find the widest margin; kernels let them draw curved boundaries.
@key Know these three for interviews even though boosting wins on tabular data.
## In plain words
- **KNN**: "Tell me who your neighbours are and I'll tell you who you are." To classify a new customer, find the 5 most similar past customers and take a vote.
- **Naive Bayes**: a detective adding up clues. Each word in an email ("lottery", "winner", "urgent") shifts the odds of spam a bit; multiply all the shifts together.
- **SVM**: draw the widest possible road between two groups of points. Only the points at the road's edge (the support vectors) decide where it goes.

## In Excel terms
KNN is a lookup: compute a distance column `=SQRT((B2-$B$1)^2+(C2-$C$1)^2)`, sort by it, and take the most common label in the top 5 rows. Naive Bayes is a product of `COUNTIFS` ratios: P(word | spam) for each word, multiplied together with the base rate of spam.

## When each one shines
| Model | Best for | Avoid when |
|---|---|---|
| KNN | small data, recommendation-style "similar items" | many rows (slow) or many features (distances get meaningless) |
| Naive Bayes | text classification, very fast baselines | features strongly dependent; you need calibrated probabilities |
| SVM | small-to-medium data with many features (text, genomics) | > 100k rows; you need probabilities or explanations |

## Going deeper: the curse of dimensionality
In high dimensions, all points become roughly equally far apart, so "nearest" neighbours are hardly nearer than anyone else. KNN and other distance methods degrade; feature selection or dimensionality reduction (Day 50) helps.

## Going deeper: the kernel trick
An RBF kernel measures similarity as exp(−γ × distance²). An SVM using it behaves as if the data were mapped into an infinite-dimensional space where a straight boundary suffices, without ever computing that space. `gamma` controls reach (high = wiggly boundary), `C` controls tolerance of training errors (high = tighter fit). Tune both on a log grid.

@video v:HVXime0nQeI|StatQuest: K-nearest neighbors, Clearly Explained|StatQuest||Voting by similarity in five minutes.
@video v:O2L2Uv9pdDA|Naive Bayes, Clearly Explained!!!|StatQuest||The spam-filter example, step by step.
@video v:efR1C6CvhmE|Support Vector Machines Part 1 (of 3): Main Ideas!!!|StatQuest||Margins, support vectors and soft margins.
@video v:Qc5IyLW_hns|Support Vector Machines Part 3: The Radial (RBF) Kernel|StatQuest||How the kernel draws curved boundaries.

## Interview questions
?! Why must features be scaled for KNN and SVM?
> Both rely on distances or dot products, so a feature with large units dominates. Standardising gives each feature comparable influence.

?! Why is Naive Bayes called naive, and why does it still work?
> It assumes features are independent given the class, which is rarely true. It still ranks classes well because errors in the probabilities often don't change which class scores highest, and it needs very little data.

?! What are support vectors?
> The training points closest to the decision boundary. They alone determine the boundary; removing other points wouldn't change it.

=== 44
@key On tabular data, good features beat fancier algorithms.
@key Ratios capture what a business really cares about (EMI ÷ income, spend per visit).
@key Log-transform skewed amounts; extract month, weekday and recency from dates.
@key A "was missing" flag often carries signal by itself.
## In plain words
A model only sees the columns you give it. Feature engineering is translating your understanding of the business into columns. A loan officer doesn't look at loan amount alone; they look at whether the EMI is affordable on the salary. Give the model that ratio and it suddenly "understands" affordability.

## In Excel terms
This is the part of data science closest to what you already do. Every helper column you've built (`=C2/D2` for a ratio, `=TEXT(A2,"mmm")` for month, `=WEEKDAY(A2)`, `=IF(ISBLANK(E2),1,0)`, `=LN(1+B2)`) is a feature. The difference now is that you measure whether each helper column improves the model's CV score.

## The feature checklist
| Data type | Ideas |
|---|---|
| amounts | log1p, ratios, differences, per-unit values, caps for outliers |
| dates | month, day of week, weekend, holiday (Diwali week!), days since, tenure |
| categories | one-hot (few levels), ordinal (natural order), target encoding (many levels, Day 45), frequency counts |
| missing values | indicator flag + sensible fill |
| text | length, keyword flags, later TF-IDF and embeddings (Phase 4) |
| geography | city tier, distance to the nearest store, region aggregates |

## Encoding categories
- **One-hot**: one 0/1 column per category. Safe; explodes with many levels.
- **Ordinal**: map to integers in a meaningful order (tier 1 < 2 < 3). Wrong for unordered categories in linear models.
- Tree models are less sensitive to encoding choice; linear models care a lot.

## Going deeper: what each model needs
- **Linear models** need you to supply non-linearity: logs, bins, splines, interactions.
- **Trees** find thresholds and interactions but struggle with ratios, differences and smooth trends, and can't extrapolate beyond the training range.
- So the same feature can help one model a lot and another not at all. Always test with the model you'll use.

## Going deeper: the golden rule
A feature must be computable **at prediction time** from information available **then**. "Days since last order" is fine if computed as of the prediction date; computed as of today on historical rows, it leaks the future.

@video v:589nCGeWG1w|One-Hot, Label, Target and K-Fold Target Encoding, Clearly Explained!!!|StatQuest||Every way to turn categories into numbers, and when each is safe.

## Interview questions
?! Give an example of a feature you engineered that improved a model.
> In a loan-default model, the EMI-to-income ratio (monthly instalment ÷ monthly income) added more AUC than any tuning, because affordability drives default and is hard for a model to build from raw loan and income columns.

?! How do you handle a date column?
> Extract components the business cares about (month, weekday, holiday flags), recency or tenure relative to the prediction date, and cyclical encodings if needed, all computed as of the prediction moment to avoid leakage.

?! Should you always one-hot encode categorical variables?
> No. One-hot suits few levels; ordered categories can be ordinal; high-cardinality categories suit target or frequency encoding; many tree libraries handle categoricals natively.

=== 45
@key Target encoding replaces a category with its average outcome; compute it out-of-fold.
@key Smoothing pulls rare categories toward the overall average.
@key groupby().transform() compares each row with its peers.
@key Keep a feature only if it improves cross-validated performance.
## In plain words
Suppose you have 900 pincodes. One-hot would create 900 columns. Instead, replace each pincode with "the default rate of loans from that pincode". That's **target encoding**: powerful, but dangerous. If a pincode has just one loan, its "default rate" is that loan's own answer, a perfect leak. So you compute each row's value using **other folds only**, and blend rare categories toward the overall rate.

## In Excel terms
Target encoding is `=AVERAGEIFS(default_col, pincode_col, A2)`, but computed on a different block of rows than the one you're filling (out-of-fold). Peer comparison is `=C2/AVERAGEIFS(C:C, purpose_col, B2)`: this loan versus the average loan of the same purpose. `groupby().transform()` is AVERAGEIFS for every row at once.

## Smoothing formula
$$ encoded = (n × category_mean + m × global_mean) / (n + m)

With n = 2 rows and m = 20, the encoded value is mostly the global mean; with n = 2,000 it's almost the category's own mean. That's empirical Bayes shrinkage, the same idea as regularisation.

## Aggregation features
"Relative to peers" features are some of the strongest in industry:
- transaction amount ÷ customer's average transaction (fraud)
- price ÷ category median price (e-commerce)
- this week's orders ÷ the store's 8-week average (demand)

## Going deeper: feature selection
| Method | Idea | Caveat |
|---|---|---|
| filter (correlation, mutual information) | score each feature alone | misses interactions |
| embedded (Lasso, tree importance) | the model picks | importance ≠ causal |
| wrapper (forward selection, RFE) | add/remove by CV score | expensive; overfits CV |
| drop-column importance | CV with vs without | the honest test |

Mutual information measures how much a feature reduces uncertainty about the target, catching non-linear relationships that correlation misses.

@video v:eJIp_mgVLwE|Mutual Information, Clearly Explained!!!|StatQuest||Measuring how much a feature tells you about the target.

## Interview questions
?! How do you encode a categorical feature with 10,000 levels?
> Target encoding computed out-of-fold with smoothing, frequency encoding, hashing, native categorical support in CatBoost or LightGBM, or learned embeddings for very large data.

?! What's the risk of target encoding and how do you avoid it?
> Leakage: a row's own target influences its encoded value, especially for rare categories. Avoid it with out-of-fold encoding, smoothing toward the global mean, and fitting the encoder only on training data.

?! How do you decide whether to keep a new feature?
> Compare cross-validated performance with and without it on the same folds, across seeds, and consider its cost, stability over time and availability at prediction time.

=== 46
@key With rare positives, fix the metric and the threshold before anything else.
@key class_weight="balanced" mostly moves the threshold; ranking barely changes.
@key Resampling (SMOTE) must happen inside CV folds and rarely beats threshold tuning.
@key Calibrated probabilities match reality: of cases scored 0.3, about 30% happen.
## In plain words
Fraud is 1 transaction in 500. A model can ignore fraud entirely and still look 99.8% accurate. Handling imbalance isn't about magic tricks; it's about measuring the right thing (catching fraud at an acceptable false-alarm rate) and choosing the right cut-off.

**Calibration** is a separate question: when the model says "30% risk", does it happen 30% of the time? A weather forecaster who says "70% rain" should see rain on about 70% of those days.

## In Excel terms
A reliability check is a PivotTable: bin the predicted probabilities (0–0.1, 0.1–0.2, …) as rows, and show average predicted and average actual as values. On a calibrated model, the two columns match.

## The imbalance toolkit, ranked
1. **Right metric**: PR-AUC, recall at fixed precision, expected cost.
2. **Threshold tuning** on validation data.
3. **Class weights** (`class_weight`, `scale_pos_weight` in XGBoost).
4. **Resampling**: undersample the majority, or oversample/SMOTE the minority, inside each training fold only.
5. **Collect more positives**: often the real fix.

## Going deeper: calibration methods
- **Platt scaling** (sigmoid): fits a logistic curve to the scores. Good with little data.
- **Isotonic regression**: fits any increasing step function. Needs more data; more flexible.
- Use `CalibratedClassifierCV` with cross-validation so calibration is fitted on held-out predictions.
- Check with a reliability curve and the Brier score or log-loss.

Tree ensembles and SVMs are often miscalibrated; logistic regression usually is calibrated. Anything trained with class weights or resampling is miscalibrated by construction, because it has been told positives are more common than they are.

## Going deeper: when calibration matters
Pricing insurance or credit, computing expected losses, combining model outputs with business rules, and showing probabilities to users. Pure ranking tasks (which 100 leads to call first) don't need it.

## Interview questions
?! How would you handle a dataset with 0.5% positives?
> Use a stratified split and PR-AUC or cost-based metrics; start with a strong model and tune the decision threshold; try class weights; consider resampling inside CV folds; check calibration if probabilities are used; and see if more positive examples can be collected.

?! Does SMOTE always help?
> No. It often adds little over class weights and threshold tuning with gradient boosting, can create unrealistic synthetic points, and leaks if applied before splitting.

?! What does it mean for a model to be calibrated, and how do you check it?
> Predicted probabilities match observed frequencies. Check with a reliability diagram and Brier score on held-out data; fix with Platt scaling or isotonic regression.

=== 47
@key Global question (which features matter?) → permutation importance or mean |SHAP|.
@key Shape question (how does risk change with X?) → partial dependence plots.
@key Local question (why this customer?) → that row's SHAP values.
@key Explanations describe the model, not causation in the real world.
## In plain words
A bank must tell a rejected applicant why. A manager wants to know what drives churn. Interpretability tools open the black box:
- **Partial dependence**: "As credit score rises from 600 to 800, predicted default falls from 18% to 6%."
- **SHAP**: "For Priya, the high EMI ratio added +9 points of risk, her credit score took away −4, giving 17%."

## In Excel terms
Partial dependence is a **Data Table** (What-If Analysis): put credit score as the input cell, try 600, 650, …, 850, and record the average predicted risk across all customers. SHAP is like a **waterfall chart** in Excel: start at the average risk, add each feature's push up or down, and land at this customer's prediction.

## SHAP in one paragraph
Shapley values come from cooperative game theory (Lloyd Shapley, Nobel 2012). Features are players who together produce the prediction. A feature's Shapley value is its average extra contribution over every possible order of adding features. It's the only attribution method satisfying a set of fairness properties, including **additivity**: base value + all SHAP values = the prediction. TreeSHAP computes them exactly and fast for tree ensembles.

| Plot (shap library) | Shows |
|---|---|
| beeswarm / summary | every row's SHAP per feature: global importance and direction |
| waterfall | one prediction broken into feature contributions |
| dependence | SHAP of one feature vs its value: the shape of its effect |

## Going deeper: the traps
- **Correlated features**: PDPs create impossible rows (age 22 with 25 years of experience); SHAP splits credit between correlated twins unpredictably. Use ALE plots or group correlated features.
- **Not causal**: a SHAP value says how the model uses a feature, not what would happen if you changed it in the real world. Phase 3 covers causal inference for that.
- **Fairness**: explanations help detect proxies for protected attributes (pincode standing in for community). RBI and global regulators increasingly expect explainable credit models.

@video v:9OFMRiAVH-w|Shapley Values Explained|StatQuest||The game-theory idea behind SHAP, worked by hand.

## Interview questions
?! How would you explain a gradient boosting model's prediction to a loan applicant?
> Compute SHAP values for that application, show the top factors pushing risk up and down in plain language ("your EMI is 55% of monthly income"), and translate them into actionable reasons, while noting these describe the model, not guaranteed causal effects.

?! What's the difference between permutation importance and SHAP?
> Permutation importance is a global measure: how much performance drops when a feature is shuffled. SHAP gives per-row, signed contributions that add up to each prediction and can be aggregated for global importance.

?! What are the limitations of partial dependence plots?
> They average over the data and assume the feature can vary independently of the others, so with correlated features they evaluate unrealistic combinations; they also hide heterogeneous effects (use ICE curves to see them).

=== 48
@key Clustering finds groups in unlabelled data, such as customer segments.
@key K-means alternates two steps: assign points to the nearest centre, move centres to the mean.
@key Scale features first; choose k with the elbow, silhouette and business sense.
@key A segment is only useful if you can describe it and act on it.
## In plain words
A retail chain has 2 million customers and no labels. Clustering groups them by behaviour: "weekend family shoppers", "price-sensitive monthly stock-up", "premium impulse buyers". Marketing then designs a different offer for each group.

## In Excel terms
K-means by hand: pick 3 starting centre rows. Add a column with each customer's distance to each centre, and a column `=MATCH(MIN(...),...)` for the nearest. Recompute each centre as `=AVERAGEIF()` of its members. Repeat until the assignment column stops changing. Python does this for millions of rows in seconds.

## Choosing k
- **Elbow**: inertia (within-cluster squared distance) always falls as k grows; look for the bend.
- **Silhouette**: for each point, (distance to the nearest other cluster − distance to its own) ÷ the larger of the two; average over points. Near 1 = well separated, near 0 = overlapping.
- **Business test**: can you name each segment in five words and act on it differently? If not, change k or features.

## The family of methods
| Method | Strength | Weakness |
|---|---|---|
| K-means | fast, simple | assumes round, similar-size clusters; needs k |
| Hierarchical | dendrogram shows structure at every level | slow beyond ~10k rows |
| DBSCAN | any shape; labels outliers as noise; no k | struggles with varying density; needs eps tuned |
| Gaussian mixture | soft membership, elliptical clusters | needs k; can be unstable |

## Going deeper: making segments useful
1. Choose features that reflect **behaviour you can act on** (recency, frequency, monetary value: RFM), not demographics alone.
2. Scale, and consider log transforms for spend.
3. Profile each cluster: size, mean of each feature, and outcomes like churn and revenue.
4. Check **stability**: rerun with different seeds or a bootstrap sample; segments that change aren't real.
5. Give each segment a name and a recommended action.

@video v:4b5d3muPQmA|StatQuest: K-means clustering|StatQuest||The assign-update loop and choosing k.
@video v:7xHsRkOdVwo|StatQuest: Hierarchical Clustering|StatQuest||Dendrograms and how clusters merge.
@video v:RDZUdRSDOok|Clustering with DBSCAN, Clearly Explained!!!|StatQuest||Density-based clusters of any shape.

## Interview questions
?! How do you choose the number of clusters in k-means?
> Combine the elbow plot of inertia, the silhouette score, cluster stability across seeds, and whether the resulting segments are interpretable and actionable for the business.

?! What are the limitations of k-means?
> It needs k in advance, assumes roughly spherical, similar-sized clusters, is sensitive to scaling, outliers and initialisation (use k-means++ and multiple starts), and only finds convex clusters.

?! How would you evaluate a customer segmentation with no labels?
> Internal metrics (silhouette), stability under resampling, distinct and interpretable profiles, and above all business validation: do the segments respond differently to campaigns or differ in churn and revenue?

=== 50
@key PCA rotates data onto new axes ordered by how much variance they capture.
@key Always scale before PCA; keep enough components for ~90–95% of the variance.
@key t-SNE and UMAP are for pictures only; distances between clusters mean little.
@key Isolation Forest flags points that are easy to isolate as anomalies.
## In plain words
Imagine photographing a 3D object. From a good angle, one 2D photo shows almost everything; from a bad angle, you miss key detail. **PCA** finds the best angles for your data: new axes that capture the most variation, so 30 columns can often be summarised by 5 without losing much.

**Anomaly detection** asks: which rows don't look like the others? A transaction of ₹4 lakh at 3 a.m. from a new device on an account that usually spends ₹2,000 stands out.

## In Excel terms
There's no PCA button in Excel, but the idea relates to something you know: a **composite index** such as a weighted score of several columns. PCA finds the weights for you, choosing those that spread customers out the most. The first component is often an interpretable index like "overall size" or "engagement".

## PCA facts to remember
- Components are linear combinations of the scaled features, uncorrelated with each other.
- The explained variance ratio tells you how much each keeps.
- Uses: compression, removing multicollinearity, noise reduction, visualisation.
- Cost: the new features are harder to explain.

## Going deeper: the SVD connection
For centred data X = U Σ Vᵀ: the rows of Vᵀ are the principal directions, and Σ² / (n − 1) gives each component's variance. You built SVD intuition on Day 18; PCA is its most famous application.

## Going deeper: anomaly detection methods
| Method | Idea |
|---|---|
| z-score / IQR rules | far from the typical value on one feature (Day 15) |
| Isolation Forest | random splits isolate anomalies quickly |
| Local Outlier Factor | lower local density than its neighbours |
| Reconstruction error (PCA, autoencoders) | hard to rebuild from the main patterns |
| Supervised model | when you have labelled fraud: usually the strongest |

In practice anomalies are investigated by people, so precision on the top of the ranked list matters most.

@video v:HMOI_lkzW08|StatQuest: PCA main ideas in only 5 minutes!!!|StatQuest||The whole idea, fast.
@video v:FgakZw6K1QQ|StatQuest: Principal Component Analysis (PCA), Step-by-Step|StatQuest||How components and explained variance are computed.
@video v:NEaUSP4YerM|StatQuest: t-SNE, Clearly Explained|StatQuest||How t-SNE keeps neighbours together.
@video v:eN0wFzBA4Sc|UMAP Dimension Reduction, Main Ideas!!!|StatQuest||The faster, more structure-preserving alternative.

## Interview questions
?! What does PCA do and when would you use it?
> It finds orthogonal directions of maximum variance and projects the data onto the top few. Use it to compress many correlated features, reduce noise, remove multicollinearity, speed up models, or visualise high-dimensional data.

?! Can you use t-SNE output as features for a model?
> Generally no. t-SNE is non-parametric (it can't transform new points consistently), stochastic, and distorts global distances; it's designed for visualisation.

?! How would you detect fraudulent transactions without labels?
> Engineer behavioural features (amount relative to the customer's history, time, device, location change), apply unsupervised detectors such as Isolation Forest or LOF, rank by anomaly score for human review, and use the reviewed cases to build a supervised model.

=== 51
@key Treat a competition like a real project: understand the data, metric and split first.
@key Build a CV that mirrors the test split, and trust it over the public leaderboard.
@key Submit a simple baseline early to confirm CV and leaderboard agree.
@key Log every experiment with its CV score.
## In plain words
Kaggle competitions are the gym for data scientists: a fixed dataset, a clear metric and a leaderboard. This week you run the full workflow on an offline loan-default competition built into the lab. The habits matter more than the rank: a trustworthy validation setup, one change at a time, and a written log.

## How leaderboards work
| Part | What it is | Lesson |
|---|---|---|
| public leaderboard | score on a small part of the test set, shown during the competition | noisy; easy to overfit |
| private leaderboard | score on the rest, revealed at the end | decides the final ranking |
| "shake-up" | ranks change a lot between public and private | happens to people who tuned to the public board |

## In Excel terms
Your experiment log is a simple sheet: date, change made, CV mean, CV std, public score, notes. Sorting it by CV mean at the end tells you what worked. Many Grandmasters literally keep this spreadsheet.

## Going deeper: adversarial validation
Are train and test drawn from the same distribution? Train a classifier to tell train rows from test rows. If it can (AUC well above 0.5), the sets differ, and the features it uses are the ones that shifted. Then make your CV look like the test set (for example, validate on the most test-like training rows).

## Interview questions
?! What's the first thing you do in a new modelling problem or competition?
> Understand the target, metric and how the test data relates to training data (time, groups), then build a validation scheme that mirrors it and a quick baseline, before any heavy feature engineering or tuning.

?! Why can a high public leaderboard score be misleading?
> It's computed on a small subset of the test data, so it's noisy, and repeated submissions effectively tune to it. The private score on the rest of the data can be much lower.

=== 52
@key Put all feature engineering in one function applied to both train and test.
@key Use the same CV folds for every experiment so scores are comparable.
@key Change one thing at a time and record its effect.
@key Gains smaller than the fold-to-fold spread are probably noise.
## In plain words
A good kitchen has a written recipe so every plate tastes the same. A `make_features()` function is your recipe: the same steps for the training data and the test data, every time. Combined with a fixed CV setup, every experiment becomes one line and one number.

## In Excel terms
It's like having one "Feature" sheet whose formulas reference a raw-data sheet. Paste new raw data (the test set) into the raw sheet and every helper column recalculates identically. No copy-paste mistakes between versions.

## An experiment loop that works
1. Hypothesis: "Affordability drives default."
2. Feature: EMI ÷ monthly income.
3. Measure: CV mean and std on fixed folds.
4. Decide: keep it if the gain clearly exceeds noise.
5. Log it, then the next hypothesis.

## Going deeper: measuring noise
Repeat CV with 3 different seeds. If a change wins on all three, it's real. The standard error of a 5-fold mean is roughly std ÷ √5. Gains below about one standard error deserve suspicion.

## Interview questions
?! How do you make sure train and test get the same preprocessing?
> Encapsulate feature engineering in a single function or sklearn Pipeline, fit any learned statistics on training data only, and apply the identical transform to test or production data.

?! A new feature improves CV by 0.001. Do you keep it?
> Only if the gain is consistent across folds and seeds relative to the noise level, and the feature is cheap, stable and available at prediction time. Otherwise simplicity wins.

=== 53
@key Tune only after features and validation are solid.
@key Coarse random search first, then refine around the best region.
@key Use the same CV splits for every trial.
@key A tuned simple model is a valuable ensemble partner.
## In plain words
Tuning is the polish, not the paint. After you have good features and trustworthy CV, a search over learning rate, tree size and regularisation typically adds a small, real gain. Don't spend hours here before features are done.

## In Excel terms
Like using Solver to fine-tune a few input cells after the model's structure is right. Solver can't fix a model that uses the wrong formulas.

## Going deeper: what to expect
On most tabular problems, going from default to tuned gradient boosting adds about 0.005–0.02 AUC. A great feature can add 0.02–0.05. Ensembling adds 0.002–0.01. Spend time in that order.

## Interview questions
?! How do you avoid overfitting during hyperparameter tuning?
> Use cross-validation with fixed folds, limit the number of trials relative to data size, re-check the winner on a different CV seed or untouched holdout, and prefer simpler settings when scores are tied.

?! You have one day for a model. How would you split your time?
> Most on understanding the data, validation and features; a short random search for tuning; a quick ensemble at the end; and time to document results and risks.

=== 54
@key The best features come from asking how the real-world process works.
@key Interaction flags help linear models; trees build interactions themselves.
@key Different models make different mistakes, which ensembles exploit.
@key Keep only features that clearly earn their place.
## In plain words
Think like a credit officer. Who defaults? Young borrowers stretching to repay a big EMI; people with past defaults; risky purposes like personal or business loans. Turn each piece of domain knowledge into a feature and let CV judge it.

## In Excel terms
An interaction flag is `=IF(AND(age<26, emi_ratio>0.4),1,0)`. A score band is `=IF(score<650,1,0)`. These are exactly the rules an underwriter would write in a policy sheet; you're giving them to the model.

## Going deeper: where features come from
- **Domain experts**: ask the credit team what they look at.
- **Error analysis**: look at the rows your model gets most wrong. What do they have in common?
- **External data**: holidays, city tier, macro indicators.
- **Aggregates**: history of the same customer, peers, region.

Error analysis is the most underrated habit: sort validation rows by loss, read the top 50, and write down patterns.

## Interview questions
?! How do you come up with new features?
> From domain knowledge, error analysis of the worst predictions, aggregates over customer history and peer groups, and external data, each validated by cross-validation.

?! Why might a feature help logistic regression but not gradient boosting?
> Boosting can learn thresholds and interactions itself, so an explicit interaction or binned feature adds little; a linear model can't create them, so the same feature adds a lot.

=== 55
@key Ensembles average out the mistakes of different models.
@key Out-of-fold predictions let you evaluate and blend honestly.
@key Diversity matters: blend good models that are weakly correlated.
@key Rank averaging suits AUC; stacking trains a simple model on OOF predictions.
## In plain words
A panel of three doctors with different specialities beats the best single doctor, as long as they don't all think the same way. Blending a linear model and a tree model works because they see the data differently.

## In Excel terms
Put each model's predictions in adjacent columns. A blend is `=0.4*RANK(B2,B:B)+0.6*RANK(C2,C:C)`. Choose the weight by checking AUC on out-of-fold predictions, like trying weights in a Data Table.

## The ensemble menu
| Technique | How | When |
|---|---|---|
| averaging | mean of probabilities | quick, robust |
| rank averaging | mean of ranks | ranking metrics like AUC |
| weighted blend | weights tuned on OOF | 2–5 diverse models |
| stacking | meta-model (logistic regression) on OOF predictions | many models; risk of overfitting |
| seed averaging | same model, several seeds | cheap stability gain |

## Going deeper: why OOF predictions are essential
A model's predictions on its own training rows are overconfident. If you blend those, the weights favour the most overfit model. Out-of-fold predictions come from models that never saw each row, so they behave like test predictions. Stacking without them is a classic leak.

## Interview questions
?! Why do ensembles work?
> Different models make partly independent errors; averaging reduces variance and cancels some errors, as long as the models are individually good and not highly correlated.

?! What is stacking, and what's the main pitfall?
> Training a meta-model on base models' predictions. The pitfall is training the meta-model on in-sample predictions; it must use out-of-fold predictions, or it overfits.

?! When would you not use an ensemble in production?
> When latency, cost, maintenance or explainability matter more than a small accuracy gain, for example a regulated credit model that must be explained to customers.

=== 57
@key Diagnose with two numbers: training error and validation error.
@key Both high: bias. Train low, validation high: variance.
@key Know when to use each model and each metric, and why.
@key Answer out loud in a structure: definition, example, trade-off.
## In plain words
Today is interview practice. ML interviews in India (product companies, banks, startups) test the same core ideas again and again: bias-variance, overfitting, regularisation, metrics, trees vs boosting, leakage and validation. Being able to explain them simply, with an example, is what separates candidates.

## The answer structure that works
1. **Define** it in one sentence.
2. **Example** from a real problem (churn, loans, fraud).
3. **Trade-off** or when it fails.
4. **What you'd do** in practice.

## The diagnosis table
| Train error | Validation error | Diagnosis | Fixes |
|---|---|---|---|
| high | high | underfitting (bias) | more features, more flexible model, less regularisation |
| low | high | overfitting (variance) | more data, regularisation, simpler model, ensembles |
| low | low, but production is bad | leakage or data drift | audit features, time-based validation, monitoring |

## Model selection cheat sheet
| Situation | First choice |
|---|---|
| tabular, need top accuracy | gradient boosting |
| need explainability, regulated | logistic regression with good features, or a shallow tree |
| very small data | regularised linear model |
| text | TF-IDF + logistic regression, then transformers |
| images, audio | deep learning (Phase 4) |
| no labels | clustering, anomaly detection |

@video v:EuBBz3bI-aA|Machine Learning Fundamentals: Bias and Variance|StatQuest||Rewatch before practising your answers out loud.
@video v:vMh0zPT0tLI|Stochastic Gradient Descent, Clearly Explained!!!|StatQuest||A frequent follow-up: how models train on huge data.

## Interview questions
?! Walk me through how you'd build a churn model.
> Clarify the decision and cost of errors; define churn and the prediction window; build features as of a cutoff date; split by time; baseline with logistic regression, then gradient boosting; evaluate with PR-AUC and cost at a tuned threshold; explain with SHAP; and plan monitoring and an A/B test of the retention action.

?! How do you handle missing data?
> Understand why it's missing (random or informative); for models, impute (median, or model-based) inside the pipeline and add missing-indicator flags; tree libraries can handle it natively; never impute using test data.

?! What's the difference between L1 and L2 regularisation?
> Both penalise coefficient size. L1 (absolute values) produces sparse models with exact zeros; L2 (squares) shrinks smoothly and handles correlated features better.

?! How would you explain overfitting to a business stakeholder?
> It's like a student who memorises past papers rather than learning the subject: perfect on old questions, poor on new ones. We guard against it by always testing the model on data it hasn't seen.

=== 58
@key Choose final submissions by CV, not by public leaderboard.
@key A write-up turns a competition into a portfolio piece.
@key Show what moved the score, what didn't, and why, with numbers.
@key Honest "what didn't work" sections signal seniority.
## In plain words
Today you see the private leaderboard and write up what you learned. The write-up is the part that gets you interviews: a hiring manager reading "the EMI-to-income ratio added 0.04 AUC, while heavy tuning added only 0.002" learns more about your judgement than from any rank.

## In Excel terms
Your experiment log from the week becomes the results table in the write-up: sort by date, keep the changes that mattered, and add a "gain" column `=C3-C2`.

## What great write-ups include
1. Problem and metric in two lines.
2. Validation strategy and how well it tracked the leaderboard.
3. A table of the changes that moved the score.
4. What didn't work.
5. Final model and why.
6. Lessons you'd reuse.

## Going deeper: reading winning solutions
Kaggle discussion forums hold the write-ups of winning teams. Reading 5–10 of them for tabular competitions teaches more practical ML than most courses: notice how often the winning edge is a validation insight or one domain feature, not a fancy model.

## Interview questions
?! Tell me about a project where your first approach didn't work.
> Use the write-up: the hypothesis, the CV evidence that it didn't help, what you tried next and why, and the quantified final result. Interviewers look for evidence-driven iteration.

?! How do you decide when a model is "good enough"?
> When further gains are within noise or don't change the business decision, compared with the cost of more work; tie it to the business metric, not just the ML metric.

=== 59
@key Code algorithms from scratch to prove you understand them.
@key Follow the sklearn API: fit returns self, predict, learned attributes end in _.
@key Tests that compare your output with sklearn are the strongest proof.
@key A clean README with a results table makes the repo readable in 60 seconds.
## In plain words
Anyone can call `model.fit()`. Writing gradient descent, a tree split, boosting, k-means and PCA yourself, and showing they match sklearn, proves you know what happens inside. It's also excellent interview preparation: "implement logistic regression from scratch" is a common question.

## In Excel terms
It's like rebuilding a built-in Excel function with plain formulas to show you understand it, for example computing `=SLOPE()` by hand with `SUMPRODUCT`, then showing both cells give the same answer. Your tests are that side-by-side check, automated.

## Repo structure
```text
ml-from-scratch/
├── README.md            results table: yours vs sklearn
├── requirements.txt
├── src/
│   ├── logistic.py      GDLogisticRegression
│   ├── tree.py          gini, best_split, DecisionStump
│   ├── boosting.py      GradientBoostingRegressor (squared loss)
│   ├── kmeans.py
│   └── pca.py
├── tests/
│   └── test_against_sklearn.py
└── notebooks/
    └── demo.ipynb       plots: loss curves, boundaries, clusters
```

## Going deeper: writing good tests
- Use a fixed random seed so tests are repeatable.
- Compare with `np.allclose` and a sensible tolerance, not exact equality.
- Test edge cases: one feature, constant column, already-converged data.
- Run them automatically on every push with GitHub Actions (a 10-line YAML file).

## Interview questions
?! Implement logistic regression from scratch. What are the key steps?
> Initialise weights; repeat: compute the linear score, apply the sigmoid, compute the gradient Xᵀ(p − y)/n, update the weights by the learning rate times the gradient; stop at convergence. Add an intercept and optional L2 penalty.

?! How would you test a machine learning implementation?
> Compare outputs with a trusted library on fixed-seed data, check properties (loss decreases, probabilities are between 0 and 1, predictions have the right shape), test edge cases, and run the tests automatically in CI.

=== 60
@key Checkpoint: build a full pipeline to AUC ≥ 0.80 and choose a cost-based threshold.
@key Answer 20 theory questions and score 14 or more.
@key Explain every choice in plain words, as you would to a manager.
@key If you miss the gate, revisit the days behind the questions you missed.
## How to take this checkpoint
Set a 60-minute timer for Part A and work without looking back at earlier days. Then answer Part B in one sitting, saying each answer out loud before choosing. Your score is saved.

## What "passing" means
- Part A: a single Pipeline, CV AUC of at least 0.80, a model choice justified in two sentences, and a threshold chosen from costs.
- Part B: 14 of 20.

## Model-choice justification: an example
"Logistic regression reached 0.83 CV AUC and boosting 0.84; I chose logistic regression because the 0.01 gain is within fold noise, and the retention team needs to understand why a customer is flagged."

## If you don't pass
Look at which questions you missed and revisit those days: metrics (Day 34), validation and leakage (Days 36–37), trees and ensembles (Days 38–41), features (Days 44–45), imbalance and interpretability (Days 46–47), unsupervised learning (Days 48, 50). Then retake the checkpoint the next day.

## Interview questions
?! Summarise Phase 2 in one minute.
> I learned to frame prediction problems, validate them honestly with cross-validation and leakage-safe pipelines, model with linear models, trees, forests and gradient boosting, engineer domain features, handle imbalance and calibration, explain models with SHAP, find structure with clustering and PCA, and run a full competition from baseline to ensemble with a written post-mortem.
