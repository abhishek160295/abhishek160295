=== 22
@key A vector is a row of numbers; a matrix is a block of rows.
@key Dot product = SUMPRODUCT; it measures how similar two vectors are.
@key Data × weights = one prediction per row. That's linear regression.
@key Duplicate features break the maths (multicollinearity).
## In plain words: why linear algebra?
Linear algebra is the maths of **tables of numbers**. Every dataset is a table, and every machine learning model, from regression to ChatGPT, is mostly multiplying tables of numbers together. You don't need to be a mathematician, but you do need three ideas: **vectors, dot products and matrix multiplication**.

## In Excel terms
| Idea | Excel picture |
|---|---|
| **vector** | one row of numbers, e.g. a customer: age, orders, spend |
| **matrix** | a block of cells: many rows × many columns |
| **dot product** | `=SUMPRODUCT(A2:D2, A3:D3)`: multiply pairs, add them up |
| **matrix × vector** | `=SUMPRODUCT(row, weights)` dragged down every row: one prediction per row |
| **transpose** | Paste Special → Transpose: rows become columns |

If you've ever built a weighted score in Excel (score = 0.5·quality + 0.3·price + 0.2·speed for each supplier), you've done matrix-vector multiplication.

## Vectors: arrows and points
A vector of two numbers is a point or arrow on a graph. With 3 numbers it's a point in 3-D space. With 300 numbers you can't picture it, but the maths is identical, and that's the trick of the whole field: intuitions from 2-D carry over to any number of dimensions.

The **length** (norm) of a vector is Pythagoras extended: √(x₁² + x₂² + … + xₙ²). The **distance** between two customers is the length of their difference. K-nearest neighbours, clustering and recommendation systems are built on these distances.

## Dot product = how much two vectors agree
$$ a · b = a₁b₁ + a₂b₂ + … + aₙbₙ = |a| |b| cos θ

Large and positive: they point the same way (similar). Zero: unrelated (at right angles). Negative: opposite. Divide by both lengths and you get **cosine similarity**, the measure behind "customers like you also bought", document search and the embeddings used by LLMs.

## Matrix multiplication = many dot products
Multiplying a data matrix X (n rows × p features) by a weight vector w (p numbers) gives n predictions, each the dot product of one row with the weights. That's linear regression: ŷ = Xw. The shape rule: (n × **p**) times (**p** × k) gives (n × k); the inner sizes must match.

Geometrically, a matrix is a **transformation**: it stretches, rotates or squashes space. This view is what makes eigenvectors (tomorrow) intuitive.

## Going deeper: inverse, rank and why OLS can fail
The inverse A⁻¹ "undoes" A, like division undoes multiplication. Only square matrices with full **rank** (no column that's a combination of others) have one. The least-squares solution is

$$ w = (XᵀX)⁻¹ Xᵀ y

If two features carry the same information (price in ₹ and price in $), XᵀX loses rank and the inverse doesn't exist, or exists but is numerically unstable. That's **multicollinearity** in matrix language. Regularisation (Ridge regression, Phase 2) fixes it by adding a small number to the diagonal so the inverse always exists.

@video v:fNk_zzaMoSs|Vectors, what even are they?|3Blue1Brown · Linear algebra 1|10 min|Vectors as arrows and as lists of numbers.
@video v:kYB8IZa5AuE|Linear transformations and matrices|3Blue1Brown · Linear algebra 3|11 min|Matrices as transformations of space.
@video v:XkY2DOUCWMU|Matrix multiplication as composition|3Blue1Brown · Linear algebra 4|10 min|Why the shape rule works.
@video v:LyGKycYT2v0|Dot products and duality|3Blue1Brown · Linear algebra 9|14 min|The geometric meaning of the dot product.

## Check yourself
?! In Excel terms, what is a dot product?
> `SUMPRODUCT` of two equal-length rows: multiply each pair of numbers and add the results.

?! X has 500 rows and 10 columns; w has 10 numbers. What does X @ w give?
> 500 numbers: one prediction per row, each the dot product of that row with the weights.

?! Why does OLS fail if one feature is an exact copy of another?
> XᵀX loses rank, so it has no inverse and the coefficients aren't uniquely defined. Drop one feature or use Ridge regression.

=== 23
@key PCA finds the few main directions your data varies along.
@key Eigenvectors are directions a matrix only stretches.
@key Always scale features before PCA.
@key PCA ignores the target, so it may drop what predicts.
## In plain words: finding the main directions in data
Imagine 64 columns describing each image, or 300 columns describing each customer. Many columns move together (they're correlated), so the data really lives in far fewer "directions". **PCA** finds those main directions and lets you describe each row with, say, 10 numbers instead of 64, while keeping most of the information. It's compression for tables.

## In Excel terms
Picture a scatter chart of two highly correlated columns, height and weight. The points form a long thin cloud. The first principal component is the **trend line through the long direction** of the cloud. The second is at right angles to it, along the thin direction. If the cloud is very thin, you lose little by keeping only the first: one number ("overall size") instead of two.

## Eigenvectors, intuitively
A matrix transforms space: most vectors get both rotated and stretched. **Eigenvectors** are special directions that only get stretched, not rotated. The stretch factor is the **eigenvalue**.

$$ A v = λ v

For a **covariance matrix** (which describes how every pair of columns moves together), the eigenvectors are exactly the principal directions of the data, and each eigenvalue is the variance along its direction. Biggest eigenvalue = direction of greatest spread = first principal component.

## PCA step by step
1. **Centre** each column (subtract its mean). **Scale** too if units differ, otherwise ₹ columns dominate year columns purely because of their units.
2. Find the directions of maximum variance (eigenvectors of the covariance matrix, or the SVD).
3. Sort by variance explained, and keep enough components to retain, say, 90–95% of the variance.
4. **Project** each row onto those directions to get its new, shorter description.

## Going deeper: SVD: how it's actually computed
Every matrix can be factored as X = U Σ Vᵀ (**singular value decomposition**). The rows of Vᵀ are the principal directions; the singular values in Σ measure their importance. SVD is numerically stable and powers PCA, recommender systems (matrix factorisation), image compression and latent semantic analysis.

## Where PCA helps, and where it doesn't
- Helps: visualising high-dimensional data in 2-D, speeding up models, removing noise, dealing with correlated features.
- Doesn't: PCA ignores the target. The directions with the most variance aren't necessarily the ones that predict what you care about. Components are also mixtures of original columns, so they're hard to explain to a business audience.

@video v:PFDu9oVAE-g|Eigenvectors and eigenvalues|3Blue1Brown · Linear algebra 14|17 min|What an eigenvector is, visually.
@video v:HMOI_lkzW08|PCA Main Ideas in Only 5 Minutes|StatQuest|5 min|Start here before the step-by-step video.
@video v:FgakZw6K1QQ|Principal Component Analysis (PCA), Step-by-Step|StatQuest|22 min|PCA worked slowly on a tiny dataset.
@video v:gXbThCXjZFM|Singular Value Decomposition (SVD): Mathematical Overview|Steve Brunton|12 min|Optional depth: how PCA is actually computed.

## Check yourself
?! Explain PCA to a manager in one sentence.
> It finds the few main patterns that most of our columns move along, so we can summarise each customer with a handful of numbers instead of dozens, losing little information.

?! Why must you scale features before PCA?
> PCA looks for the most variance, and variance depends on units. Unscaled, a salary column in rupees dominates everything purely because its numbers are big.

?! What's the first principal component?
> The direction in the data with the largest variance: the eigenvector of the covariance matrix with the largest eigenvalue.

=== 24
@key A derivative is the slope: how fast the output changes.
@key Gradient descent: step against the slope, repeat until the error stops falling.
@key Learning rate too big = loss explodes; too small = slow.
@key The chain rule is how neural networks learn.
## In plain words: calculus is about change
Machine learning models learn by **adjusting their settings a little at a time to reduce their error**. To know which way to adjust, they need to know how the error changes when a setting changes. That rate of change is the **derivative**, and it's all the calculus you need for most of data science.

## In Excel terms
Excel's **Goal Seek** and **Solver** find the input that makes a formula hit a target. Gradient descent is the method inside many such tools: try a value, see whether the error goes up or down, take a step in the direction that lowers it, repeat. If you've ever nudged a cell up and down by hand to make a total match, you've done manual gradient descent.

## The derivative
The derivative of f at x is the slope of the curve at that point: how much f changes per tiny change in x.

$$ f′(x) ≈ ( f(x + h) − f(x) ) / h   for a tiny h
$$ f(x) = x²  →  f′(x) = 2x

At x = 3 the slope is 6: increase x a little and f rises six times as fast. At the bottom of a valley the slope is 0, which is exactly how we find minimums.

## Several inputs: the gradient
A model has many settings (weights). The **partial derivative** with respect to one weight is the slope when only that weight changes. Stack all the partial derivatives and you get the **gradient**: an arrow pointing in the direction of steepest increase. Step the opposite way to go downhill fastest.

## Gradient descent
$$ new weight = old weight − learning rate × gradient

1. Start with any weights (often zeros or small random numbers).
2. Compute predictions and the error (loss).
3. Compute the gradient of the loss with respect to each weight.
4. Take a small step against the gradient.
5. Repeat until the loss stops improving.

The **learning rate** is the step size. Too small: painfully slow. Too large: you overshoot the valley and the loss explodes (often to NaN). Choosing it well is a practical skill you'll keep refining.

## The chain rule: how neural networks learn
When functions are nested, y = f(g(x)), derivatives multiply along the chain:

$$ dy/dx = f′(g(x)) · g′(x)

A neural network is a long chain of simple functions. **Backpropagation** applies the chain rule from the output back to every weight, efficiently. Phase 4 builds this from scratch; today's idea is the foundation.

## Going deeper: convex vs non-convex
For linear regression the loss surface is a single bowl (**convex**), so gradient descent always reaches the one best answer. Neural networks have bumpy surfaces with many valleys. In practice that works out well, but it's why initialisation, learning-rate schedules and optimisers like Adam matter.

@video v:9vKqVkMQHKk|The paradox of the derivative|3Blue1Brown · Calculus 2||What a derivative really is.
@video v:YG15m2VwSjA|Visualizing the chain rule and product rule|3Blue1Brown · Calculus 4||The chain rule that powers backpropagation.
@video v:sDv4f4s2SB8|Gradient Descent, Step-by-Step|StatQuest|23 min|Gradient descent worked by hand on a tiny regression.
@video v:IHZwWFHWa-w|Gradient descent, how neural networks learn|3Blue1Brown · Neural networks 2|21 min|Optional preview of Phase 4.

## Check yourself
?! In plain words, what's a derivative?
> The slope at a point: how fast the output changes when you nudge the input a tiny bit.

?! Why do we subtract the gradient instead of adding it?
> The gradient points uphill (the direction the error increases fastest). We want the error to go down, so we step the opposite way.

?! Your loss jumps to NaN after a few steps. First thing to try?
> Lower the learning rate: the steps are overshooting the minimum and growing until the numbers overflow.

=== 25
@key A chart makes one point; its title states that point.
@key Pick the chart by the question: trend = line, compare = sorted bar.
@key One highlight colour, everything else grey.
@key Bar charts start at zero.
## In plain words: a chart is an argument
You make a chart to make one point quickly. If the reader needs more than five seconds to get it, the chart has failed. The best analysts **write the finding as the title** ("UPI is used for over half of all rides") and design everything else to support that sentence.

## In Excel terms
You already know Insert → Chart. The skills that make charts professional are the same in Excel and Python:
- Choose the chart type by the question, not by what looks impressive.
- Remove default clutter: heavy gridlines, 3-D effects, legends you could replace with labels.
- Sort bars by value, use one highlight colour for what matters, grey for the rest.

## Choosing the chart
| Question | Chart |
|---|---|
| How has it changed over time? | line |
| Which category is biggest? | bar, sorted (horizontal if labels are long) |
| How is it distributed? | histogram, box plot |
| Are two numbers related? | scatter |
| What's the composition? | stacked bar (avoid pies with more than 3 slices) |

## Going deeper: why these rules? How eyes read charts
Research on visual perception (Cleveland and McGill, 1984) ranked how accurately people judge quantities: **position along a common scale** is most accurate, then length, then angle, then area, then colour shade. That's why bar and dot charts beat pie charts and bubble charts for comparisons: you're judging positions, not angles or areas.

**Pre-attentive attributes** (colour, size, position) are noticed before conscious thought, within a fraction of a second. Use one of them, usually a single accent colour, to point at the finding. Everything else stays grey.

## Honest charts
- **Bar charts start at zero**, because the bar's length encodes the value. Line charts may zoom in, since they show change.
- Don't use dual y-axes to imply a relationship: you can make any two lines look correlated by choosing the scales.
- Show uncertainty when it matters (error bars, confidence bands).
- Label units: ₹, %, km, and the time period.

## Going deeper: Matplotlib's model
A **Figure** is the whole image; **Axes** are the individual plots inside it. Professionals use the object style (`fig, ax = plt.subplots()` then `ax.bar(...)`, `ax.set_title(...)`) because it scales to multi-panel figures. Seaborn and Plotly sit on similar ideas with prettier defaults.

@video v:UO98lJQ3QGI|Matplotlib Part 1: Creating and Customizing Our First Plots|Corey Schafer|35 min|Figure, axes, titles and labels.
@video v:nKxLfUrkLE8|Matplotlib Part 2: Bar Charts and Analyzing Data from CSVs|Corey Schafer||Sorted horizontal bars, as in today's lesson.
@video v:8EMW7io4rSI|Storytelling with Data|Cole Nussbaumer Knaflic · Talks at Google|50 min|Optional, longer: the principles behind every rule in today's lesson.
@video v:x-TUV8JzBNY|Data Storytelling: Choosing the Right Chart|Data storytelling lesson||Which chart answers which question.

## Check yourself
?! What should a chart's title say?
> The finding, as a sentence with a number if possible, e.g. "Mumbai rides cost 18% more per km than Pune". Not a label like "Fare by city".

?! Why are pie charts usually worse than bar charts?
> People judge angles and areas much less accurately than positions along a common axis, so small differences between slices are hard to see.

?! When is it OK not to start the y-axis at zero?
> For line charts showing change over time, where the trend is the point. Never for bar charts, because bar length encodes the value.

=== 26
@key Cleaning is most of the job; do it in code so it can be rerun.
@key Never edit raw data; log what every step changes.
@key Judge data quality on completeness, validity, accuracy, consistency, uniqueness and timeliness.
## In plain words: cleaning is most of the job
Real data is messy: misspelt cities, duplicate rows, impossible values, missing entries, dates stored as text. Surveys of data scientists consistently report that preparing data takes the **majority** of project time. The difference between a junior and a senior isn't avoiding this work; it's doing it **reproducibly**, so it can be checked and rerun.

## In Excel terms
In Excel, cleaning means Find & Replace, Remove Duplicates, TRIM/PROPER formulas and manual fixes. The problem: none of it is recorded. Next month, with new data, you have to remember and redo every click, and you'll do it slightly differently. (Power Query is Excel's answer: recorded steps. A Python cleaning pipeline is the same idea, but more powerful and version-controlled.)

| Excel cleaning | pandas |
|---|---|
| TRIM / PROPER | `.str.strip().str.title()` |
| Find & Replace "Bangalore" → "Bengaluru" | `.replace({"Bangalore": "Bengaluru"})` |
| Remove Duplicates | `.drop_duplicates()` |
| Filter out negative fares, delete rows | `df[df["fare"] > 0]` |
| Text to Columns for dates | `pd.to_datetime(...)` |

## The data-quality dimensions
Data teams judge quality along six dimensions. Use them to structure your data-quality report:

| Dimension | Question | Example problem |
|---|---|---|
| Completeness | Is anything missing? | 183 missing ratings |
| Validity | Are values allowed? | negative fares |
| Accuracy | Do values match reality? | a 400 km auto ride |
| Consistency | Same thing, same representation? | "Bangalore" vs "Bengaluru" |
| Uniqueness | Any duplicates? | 45 duplicate rides |
| Timeliness | Is it recent enough? | yesterday's data missing |

## Principles of a professional pipeline
1. **Never edit the raw data.** Read it, transform it, save the clean version separately. Raw data is evidence.
2. **One small function per step**, so each can be tested and explained.
3. **Log what each step changed** (rows before and after), so every number can be traced.
4. **Flag, don't silently delete.** Keep a reason for every removal; someone will ask.
5. **Make it rerunnable** from raw to clean with one command.

!> Your README will start with the data-quality table. It shows employers you don't trust data blindly, the most valuable habit in analytics.

@video v:bDhvCp3_lYw|Data Cleaning in Pandas|Alex The Analyst||A full cleaning walkthrough on a messy file.
@video v:KdmPHEnPJPs|Pandas Part 9: Cleaning Data, Casting Datatypes and Handling Missing Values|Corey Schafer||Types and missing values, the core of today's pipeline.

## Check yourself
?! Why shouldn't you clean data by hand in Excel for a recurring report?
> The steps aren't recorded, so they can't be checked, repeated exactly or applied to next month's data. A coded pipeline is reproducible and reviewable.

?! What goes in a data-quality report?
> Counts of each problem found (missing, invalid, inconsistent, duplicate values), what was done about each, and rows before and after, organised by quality dimension.

=== 27
@key Every finding: question → method → number → caveat.
@key Exploring finds hypotheses; only a pre-planned test confirms them.
@key Prefer medians and robust tests on skewed business data.
## In plain words: from numbers to answers
Analysis isn't making lots of charts. It's answering specific questions with evidence that would convince a sceptical manager. Every finding follows one structure: **question → method → result with a number → caveat**.

## In Excel terms
In Excel you'd build pivot tables for each question, then eyeball the differences. In Python you do the same with `groupby`, then add what Excel makes hard: **is the difference real or just noise?** (a statistical test or a confidence interval), and **how big is it in rupees?**

## Questions before charts
Start from the decision someone needs to make, then list the questions whose answers would change that decision. For the rides project: where to add drivers (city and hour revenue), whether peak pricing is worth it (peak premium and its certainty), and what drives low ratings (speed and payment type). Questions that can't change any decision are trivia; drop them.

## Exploratory vs confirmatory analysis
- **Exploratory**: looking around for patterns. Anything goes, but findings are only **hypotheses**, because if you slice data 50 ways, some slices look interesting by pure chance.
- **Confirmatory**: testing a specific, pre-stated hypothesis with the right test. Only this kind earns the word "significant".

Be explicit about which one each finding is. Senior reviewers will ask.

## Robust choices
Real business data is skewed and full of outliers. Default to robust tools: medians over means for typical values, Mann–Whitney or bootstrap intervals over t-tests when distributions are skewed, and always look at the size of the effect, not just its p-value.

## Caveats are credibility
Every finding has limits: the period covered, missing groups, possible confounders (peak rides may be longer trips, which changes per-km fares), and whether the data is synthetic or a sample. Stating them doesn't weaken your analysis. It's how experienced analysts signal that they know what the data can and can't say.

@video v:Xz0x-8-cgaQ|Bootstrapping, Main Ideas|StatQuest|9 min|Revise the bootstrap before building today's confidence interval.
@video v:xi0vhXFPegw|Exploratory Data Analysis with Pandas Python|Rob Mulla||A working data scientist exploring a new dataset step by step.

## Check yourself
?! What four parts should every written finding have?
> The question, the method, the result with a number (and its uncertainty), and the caveat.

?! You found that Pune users on Tuesdays rate drivers higher. Can you report it as a finding?
> Only as an exploratory hypothesis. It came from slicing many ways, so it may be chance. Test it on new data, or pre-register it, before treating it as real.

=== 29
@key Lead with the answer: finding, money impact, action.
@key Impact estimates need stated assumptions and a range.
@key A README shows the result first; a live Streamlit app proves you can deliver.
## In plain words: if nobody acts, it didn't happen
Your analysis creates value only when someone understands it and makes a decision. Busy managers read the first three lines, so put the answer **first**: what you found, why it matters in money, and what to do.

## The pyramid principle
Barbara Minto's pyramid principle (developed at McKinsey) is the standard for business writing: **start with the answer**, then the few key arguments supporting it, then the detail underneath each. It's the opposite of how school taught us to write (background → method → result), and it's how every executive expects to read.

$$ Answer → 3 supporting findings → evidence for each → appendix

## Turning findings into impact
Translate results into the unit decision-makers care about: rupees, customers, hours. Build a simple, **transparent** estimate:
- State every assumption ("if 10% of off-peak rides shifted to peak…").
- Use conservative numbers (the lower end of your confidence interval).
- Show a range, not false precision.

A rough estimate with clear assumptions beats a precise-looking number nobody can check.

## The README that gets interviews
Recruiters and hiring managers spend about 30 seconds on a project. In that time they need to see: the **business question**, the **result with a number**, the **recommendation**, and evidence of craft (tests, clean code, a data-quality report). Put those at the top. Installation instructions go at the bottom.

## Deploying: making it usable
A notebook on your laptop proves nothing to an employer. A live app with a link does. **Streamlit** turns a Python script into a web app with a few extra lines (dropdowns, metrics, charts), and Streamlit Community Cloud hosts it free from a GitHub repo. That link goes on your resume and your social posts.

@video v:hqRfeFODXo4|The Pyramid Principle|Barbara Minto||The inventor of the pyramid principle explains it herself. The first 5 minutes are enough.
@video v:r5_34YnCmMY|Telling Stories with Data in 3 Steps|Harvard Business Review||Turning findings into a story executives act on.
@video v:ZZ4B0QUHuNc|How to Build Your First Data Science Web App in Python: Streamlit Tutorial 1|Data Professor||From a Python script to a live web app.

## Check yourself
?! What's the pyramid principle?
> Lead with the answer, then the key supporting points, then the detail. Executives read top-down and may stop after the first lines.

?! How do you make an impact estimate credible?
> List the assumptions, use conservative inputs such as the low end of a confidence interval, and give a range rather than one precise-looking number.
