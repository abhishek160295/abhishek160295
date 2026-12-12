=== 8
@key groupby is the pivot table: split into groups, calculate, combine.
@key agg gives one row per group; transform keeps every row (great for features).
@key An average of averages is wrong unless groups are the same size.
@key Simpson's paradox: a trend can reverse when groups are combined.
## Split-apply-combine
Hadley Wickham named the pattern behind every groupby: **split** the data into groups by a key, **apply** a function to each group, **combine** the results. Once you see it, you see it everywhere: SQL `GROUP BY`, Excel pivot tables, Spark aggregations and MapReduce are all the same idea.

pandas offers three kinds of "apply", and choosing the right one is the skill:

| Method | Returns | Use for |
|---|---|---|
| `agg` | one row per group | summaries: revenue per city |
| `transform` | same shape as the input | per-row features: each ride's share of its city's revenue, z-score within group |
| `filter` | a subset of the original rows | keep groups meeting a condition: cities with 100+ rides |
| `apply` | anything | last resort: flexible but slow |

## In Excel terms: this is the pivot table
Every time you've built a pivot table (rows = city, values = sum of fare) you've done split-apply-combine. `df.groupby("city")["fare"].sum()` is that pivot table in one line. `AVERAGEIF` and `COUNTIF` are single-group versions of the same idea.

| Excel | pandas |
|---|---|
| Pivot table: rows = city, values = sum of fare | `df.groupby("city")["fare"].sum()` |
| `=AVERAGEIF(city_col,"Pune",fare_col)` | `df.groupby("city")["fare"].mean()["Pune"]` |
| Pivot with columns = hour | `df.pivot_table(index="city", columns="hour", values="fare", aggfunc="sum")` |
| a helper column "fare ÷ city total" | `df["fare"] / df.groupby("city")["fare"].transform("sum")` |

## Going deeper: why transform is a feature-engineering superpower
Many of the best features in real models are **"this row compared with its group"**: a customer's spend vs the average in their city, a transaction amount vs that user's usual amount (fraud), a driver's rating vs the city median. `groupby(...).transform("mean")` gives you the group value aligned to every row in one line, ready for subtraction or division.

## Going deeper: aggregation pitfalls
- **NaN keys are dropped by default.** Rows with a missing city silently vanish from `groupby("city")`. Use `dropna=False` to see them.
- **Mean of means is not the overall mean** unless groups are the same size. To average rates across groups, weight by group size, or recompute from totals.
- **Simpson's paradox**: a trend can reverse when you aggregate. A treatment can look better in every subgroup yet worse overall because the groups differ in size. Always ask what's driving the mix.

## Pivot tables and crosstabs
`pivot_table` is groupby on two keys with one key spread across columns: perfect for "city × hour" heatmaps. `crosstab` counts combinations of two categorical columns, and with `normalize="index"` gives row percentages, which is how you start a chi-square analysis.

@video v:txMdrV1Ut64|Pandas Part 8: Grouping and Aggregating|Corey Schafer|49 min|groupby and agg on real survey data. The pivot table, in code.
@video v:ebEkn-BiW5k|Simpson's Paradox|MinutePhysics||Why an overall average can point the opposite way to every group.

## Interview questions
?! What's the difference between `agg` and `transform`?
> `agg` reduces each group to one row. `transform` returns a result with the same index as the original, broadcasting the group value to every row, so you can create per-row features like "spend minus city average".

?! Explain Simpson's paradox with a business example.
> A new checkout converts better than the old one on both mobile and desktop, but worse overall, because most of its traffic came from mobile, which converts lower for both. The mix of segments, not the checkout, drives the aggregate. Always break results down by key segments.

=== 9
@key merge is VLOOKUP done properly; a left merge keeps every row.
@key Always check row counts after a join: duplicate keys multiply rows.
@key An anti-join finds what's missing: customers who never ordered.
@key Convert dates with pd.to_datetime and clean text before joining.
## The theory of joins
A join combines two tables by matching **keys**. Before any join, answer two questions:
1. **What's the grain of each table?** (What does one row represent: a user, an order, an order line?)
2. **What's the relationship?** One-to-one, one-to-many, or many-to-many.

| Relationship | Effect of joining |
|---|---|
| one-to-one | row count unchanged |
| one-to-many | rows multiply to the "many" side (expected) |
| many-to-many | rows explode: every match pairs with every match (usually a bug) |

!> The most common silent error in analytics is a join that duplicates rows, inflating revenue. Check row counts before and after every join, or use `validate="one_to_many"` in `pd.merge`, which raises an error if the relationship is wrong.

## In Excel terms: this is VLOOKUP, done properly
`=VLOOKUP(A2, Customers!A:D, 3, FALSE)` pulls a customer's city into the orders sheet. `pd.merge(orders, customers, on="customer_id", how="left")` does the same for every column at once, with no column-number mistakes, and it can match on several keys. `#N/A` in Excel is `NaN` after a left merge: no match was found.

| Excel | pandas / SQL |
|---|---|
| VLOOKUP / XLOOKUP | left merge / LEFT JOIN |
| `#N/A` for missing matches | NaN / NULL |
| Copy one sheet under another | `pd.concat([a, b])` / UNION ALL |
| Paste Special → Transpose-style reshaping | `melt` and `pivot` |

!> VLOOKUP returns only the **first** match. A merge returns **every** match, which is why duplicate keys multiply rows. That's the source of the classic inflated-revenue bug.

## Join types
- **Inner**: only keys present in both tables.
- **Left**: every row of the left table; unmatched right columns become NULL/NaN. The workhorse of analytics: "all users, plus their orders if any".
- **Outer**: every row from both sides.
- **Anti-join** (left join, then keep rows where the right side is missing): "users who never ordered", "products never sold". pandas: `merge(..., how="left", indicator=True)` then filter `_merge == "left_only"`.

## Going deeper: tidy data
Hadley Wickham's tidy-data principles: **each variable is a column, each observation is a row, each type of observational unit is a table**. Most cleaning is converting messy data into this shape. Wide format (one column per month) is good for humans and spreadsheets; long format (a month column and a value column) is good for groupby, plotting and modelling. `melt` goes wide → long; `pivot` goes long → wide.

## Dates and strings
Dates are where analyses quietly break: time zones, mixed formats, and timestamps stored as text. Convert with `pd.to_datetime` immediately, keep everything in one time zone (usually UTC, displayed in IST), and derive features with the `.dt` accessor: hour, weekday, month, whether it's a weekend. For text, `.str` gives vectorised string methods. Standardise case and whitespace **before** joining or grouping, or "Delhi" and "delhi " become different cities.

@video v:iYWKfUOtGaw|How do I merge DataFrames in pandas?|Data School · Kevin Markham|22 min|Inner, left, right and outer merges: VLOOKUP done properly.
@video v:UFuo7EHI8zc|Pandas Part 10: Working with Dates and Time Series Data|Corey Schafer||to_datetime, the .dt accessor and resampling.

## Interview questions
?! After joining orders to customers, total revenue went up. What happened?
> The join duplicated order rows: the customer table probably had multiple rows per customer (many-to-many or a non-unique key). Check key uniqueness, count rows before and after, and deduplicate or aggregate before joining.

?! How do you find customers who never placed an order?
> An anti-join: left join customers to orders and keep rows where the order key is NULL. In SQL, `NOT EXISTS` is equivalent and safe with NULLs, unlike `NOT IN`.

=== 10
@key SQL asks a database a question in words: SELECT what, FROM where, WHERE which rows.
@key SQL runs in this order: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT.
@key WHERE filters rows; HAVING filters groups.
@key COUNT(*) counts rows; COUNT(col) skips blanks.
## Why SQL is the most important skill on this list
Most company data lives in relational databases and warehouses (Postgres, MySQL, BigQuery, Snowflake, Redshift). SQL is the one language every data role uses, and it's tested in nearly every data science interview, often in the first round. A data scientist who can't write SQL fluently depends on others for every number.

## In Excel terms: SQL is asking the sheet a question in words
A database table is like a sheet that lives on a server and may have a billion rows. Instead of scrolling and clicking, you write the question as a sentence:

| Excel action | SQL |
|---|---|
| choose which columns to see | `SELECT name, fare` |
| pick the sheet | `FROM rides` |
| Filter | `WHERE city = 'Pune'` |
| Pivot rows | `GROUP BY city` |
| filter on the pivot's totals | `HAVING SUM(fare) > 10000` |
| Sort | `ORDER BY fare DESC` |
| show only the top 10 | `LIMIT 10` |

## The relational model in one paragraph
Data is stored in **tables** (relations) of rows and columns. Each table has a **primary key** that uniquely identifies a row. Tables reference each other through **foreign keys** (an order's `user_id` points to a user). **Normalisation** splits data into tables so each fact is stored once, which avoids inconsistencies. Analytics warehouses often **denormalise** into wide "fact" and "dimension" tables (a star schema) so queries need fewer joins.

## Declarative thinking
SQL is **declarative**: you describe *what* you want, not *how* to get it. The database's **query optimiser** decides the execution plan: which index to use, which join algorithm, what order. That's why the logical order of a query differs from how you write it:

$$ FROM → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT

This order explains classic errors: you can't use a SELECT alias in WHERE (SELECT hasn't run yet), and you can't filter an aggregate in WHERE (grouping hasn't happened). That's what HAVING is for.

## Going deeper: indexes, briefly
An index is a sorted lookup structure (usually a B-tree) on one or more columns, like the index of a book. It turns a full table scan, O(n), into a search, O(log n). Filtering and joining on indexed columns is fast; wrapping an indexed column in a function (`WHERE YEAR(order_date) = 2025`) can prevent the index from being used. Use a range instead: `WHERE order_date >= '2025-01-01' AND order_date < '2026-01-01'`.

## COUNT and NULL
`COUNT(*)` counts rows. `COUNT(column)` counts **non-NULL** values in that column. `COUNT(DISTINCT column)` counts unique non-NULL values. Most aggregates (`SUM`, `AVG`) ignore NULLs, so `AVG(rating)` is the average among rated rides only, which may not be what the business wants.

@video v:zsjvFFKOm3c|SQL Explained in 100 Seconds|Fireship|2 min|What SQL and relational databases are, in under two minutes.

## Interview questions
?! Why can't you use a SELECT alias in the WHERE clause?
> WHERE is logically evaluated before SELECT, so the alias doesn't exist yet. Repeat the expression, or wrap the query in a CTE or subquery and filter outside.

?! WHERE vs HAVING?
> WHERE filters rows before grouping; HAVING filters groups after aggregation, so it can use aggregates like `COUNT(*) > 5`.

?! What's the difference between `COUNT(*)`, `COUNT(col)` and `COUNT(DISTINCT col)`?
> All rows; rows where col isn't NULL; and the number of distinct non-NULL values of col.

=== 11
@key INNER JOIN keeps matches; LEFT JOIN keeps every row from the left table.
@key NULL isn't a value: use IS NULL, never = NULL.
@key NOT IN breaks if the list contains NULL; use NOT EXISTS.
@key A self-join compares a table with itself, like employees and their managers.
## Going deeper: join algorithms (what the database actually does)
Knowing how joins execute helps you write fast queries and answer senior-level questions:
- **Nested loop join**: for each row of one table, look up matches in the other. Fast when one side is small and the other has an index on the key.
- **Hash join**: build a hash table on the smaller table's key, then stream the larger table through it. The default for big analytic joins.
- **Merge join**: both inputs sorted on the key, then walked together like a zipper. Great when data is already sorted or indexed.

You don't choose the algorithm; the optimiser does. But `EXPLAIN` shows you which it chose, and a missing index or a function on a join key is often why a query is slow.

## In Excel terms
An INNER JOIN is VLOOKUP keeping only rows that found a match; a LEFT JOIN keeps every row and shows NULL (Excel's `#N/A`) where nothing matched. A self-join is like doing a VLOOKUP from a sheet into a copy of itself, e.g. looking up each employee's manager's salary in the same employee list.

## Three-valued logic: NULL is not a value
In SQL, a comparison with NULL is neither true nor false; it's **UNKNOWN**, and WHERE keeps only TRUE rows.

| Expression | Result |
|---|---|
| `NULL = NULL` | UNKNOWN (use `IS NULL`) |
| `5 <> NULL` | UNKNOWN |
| `x NOT IN (1, 2, NULL)` | never TRUE, so returns no rows |

!> `NOT IN` with a subquery that can return NULL silently returns zero rows. Prefer `NOT EXISTS` or a LEFT JOIN anti-join.

`COALESCE(a, b)` returns the first non-NULL value: the standard way to turn missing into 0 or "unknown" for reporting.

## Going deeper: correlated subqueries vs joins
A **correlated subquery** refers to the outer query and conceptually runs once per outer row ("employees earning more than their department's average"). Modern optimisers often rewrite them as joins, but a window function (`AVG(salary) OVER (PARTITION BY dept)`) is usually clearer and faster. Knowing all three formulations, and when each reads best, is what interviewers look for.

## Self-joins
A self-join treats one table as two: employees and their managers, consecutive events by the same user, pairs of products bought together. The trick is aliasing (`e` and `m`) and being precise about the join condition to avoid pairing a row with itself or counting pairs twice (`a.id < b.id`).

@video v:2HVMiPPuPIM|SQL Joins Tutorial for Beginners: Inner, Left, Right, Full Outer Join|SQL tutorial||Every join type drawn and run, the VLOOKUP of SQL.

## Interview questions
?! Why might `WHERE id NOT IN (SELECT user_id FROM orders)` return no rows?
> If any `user_id` in orders is NULL, then `id NOT IN (..., NULL)` evaluates to UNKNOWN for every row. Use `NOT EXISTS` or filter NULLs in the subquery.

?! Find employees who earn more than their manager.
> Self-join employees `e` to employees `m` on `e.manager_id = m.id` and filter `e.salary > m.salary`.

=== 12
@key Window functions calculate across rows without collapsing them.
@key PARTITION BY = per group; ORDER BY inside OVER = running calculations.
@key ROW_NUMBER, RANK and DENSE_RANK differ only in how they treat ties.
@key CTEs (WITH) name each step so long queries stay readable.
## Why window functions exist
GROUP BY collapses rows. Often you need the aggregate **and** the detail: each order alongside the user's total, each day's sales alongside the 7-day average, each employee's rank within their department. Window functions compute over a set of rows related to the current row **without collapsing them**.

$$ function(...) OVER (PARTITION BY group ORDER BY sort ROWS BETWEEN frame)

- **PARTITION BY** splits rows into independent windows (like GROUP BY, but rows survive).
- **ORDER BY** defines the order inside each window, needed for ranking, running totals and LAG/LEAD.
- **Frame** (`ROWS BETWEEN 6 PRECEDING AND CURRENT ROW`) chooses which rows feed the calculation: a 7-row moving window.

## In Excel terms
Window functions do what you'd do in Excel with a helper column that looks at other rows: a running total (`=SUM($B$2:B2)` dragged down), a rank (`=RANK(B2, B$2:B$100)`), or the previous row's value (`=B1` next to `B2`). In SQL, `SUM() OVER`, `RANK() OVER` and `LAG()` do these for millions of rows, separately for each group, without breaking when rows are added.

| Excel | SQL window function |
|---|---|
| `=SUM($B$2:B2)` running total | `SUM(x) OVER (ORDER BY date)` |
| `=RANK(B2, B$2:B$100)` | `RANK() OVER (ORDER BY x DESC)` |
| previous row `=B1` | `LAG(x) OVER (ORDER BY date)` |
| same, restarted for each customer | add `PARTITION BY customer_id` |

## Going deeper: the default frame trap
When you add ORDER BY inside OVER without a frame, the default frame is `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`. That gives a **running** total, not a partition total, and with `RANGE`, tied ORDER BY values are included together. Be explicit with `ROWS BETWEEN` when it matters.

## Ranking functions compared
For salaries 100, 90, 90, 80:

| Function | Result |
|---|---|
| ROW_NUMBER | 1, 2, 3, 4 (ties broken arbitrarily) |
| RANK | 1, 2, 2, 4 (gaps after ties) |
| DENSE_RANK | 1, 2, 2, 3 (no gaps) |

"Second highest salary" means DENSE_RANK = 2. "Exactly one row per group" means ROW_NUMBER = 1 with a deterministic tie-breaker.

## CTEs and query design
A CTE (`WITH name AS (...)`) names a step of your logic. Writing queries as a chain of small, named CTEs is how senior analysts keep 100-line queries readable and debuggable: you can `SELECT * FROM step_2` to inspect any stage. Recursive CTEs walk hierarchies such as org charts or category trees.

## Where window functions can't go
Window functions are evaluated after WHERE, GROUP BY and HAVING, so you can't filter on them directly. Compute them in a CTE, then filter in the outer query. This is the most common window-function error in interviews.

@video v:Ww71knvhQ-s|SQL Window Functions: RANK, DENSE_RANK, ROW_NUMBER, LEAD, LAG|techTFQ|25 min|Every window function in today's lesson, with examples.
@video v:QNfnuK-1YYY|SQL WITH Clause: writing queries with CTEs|techTFQ||Naming your steps with WITH, exactly as in today's lesson.

## Interview questions
?! Find the second-highest salary in each department.
> Use `DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC)` in a CTE and filter rank = 2 outside. DENSE_RANK handles ties correctly.

?! Why does my SUM() OVER (PARTITION BY user ORDER BY date) give a running total instead of the user's total?
> Adding ORDER BY changes the default frame to "start of partition up to the current row". Remove ORDER BY for a partition total, or specify `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`.

?! Can you use a window function in WHERE?
> No. It's evaluated after WHERE. Compute it in a subquery or CTE, then filter.

=== 13
@key A cohort groups users by when they started; retention shows who stays.
@key Funnels measure drop-off between ordered steps.
@key Streaks: date minus ROW_NUMBER is constant within a run of days.
@key Report medians and P90 for skewed metrics.
## The analytics queries interviews actually ask
Product analytics interviews at consumer companies rotate through a small set of patterns: **retention cohorts, funnels, DAU/WAU/MAU, streaks (gaps and islands), top-N per group, period-over-period growth, and medians/percentiles**. Mastering these seven covers most SQL rounds.

## In Excel terms
A retention cohort is a pivot table: rows = signup month, columns = months since signup, values = share of users still active. A funnel is a row of COUNTIFs, one per step, each divided by the step before. Building them in SQL means they refresh automatically every day instead of being rebuilt by hand.

## Cohort analysis: the theory
A **cohort** is a group of users who share a starting event in the same period (signed up in January). Retention measures what share of the cohort is still active N periods later. Cohorts separate two effects that raw totals mix together: **growth** (new users arriving) and **stickiness** (old users staying). A product can grow fast while retention collapses; total actives hide it, cohorts reveal it.

Reading a retention table: rows are cohorts, columns are months since joining. Look **down a column** to see whether newer cohorts retain better (product improving); look **along a row** to see how quickly a cohort decays and whether the curve flattens (a healthy product has a retention plateau).

## Funnels
A funnel measures conversion through ordered steps (visit → add to cart → checkout → pay). Key decisions: **user-level or session-level**, **strict order or any order**, and **time window** (did they pay within 7 days?). The biggest drop-off step is where product work has the most leverage.

## Gaps and islands
To find streaks of consecutive days, subtract a row number from the date. Within one unbroken streak both increase by 1 each day, so the difference stays constant and identifies the "island".

$$ date − ROW_NUMBER() OVER (PARTITION BY user ORDER BY date)  = constant within a streak

## Going deeper: percentiles
Means are distorted by outliers; product metrics (session length, order value, delivery time) are usually reported as medians and P90/P95. Many warehouses offer `PERCENTILE_CONT`; when not, the window-function method from today's lesson (row numbers and counts) works everywhere.

@video v:Ww71knvhQ-s|SQL Window Functions: RANK, DENSE_RANK, ROW_NUMBER, LEAD, LAG|techTFQ|25 min|Revise ROW_NUMBER and LAG: cohorts, streaks and funnels are built on them.

## Interview questions
?! How would you tell whether a product's retention is improving?
> Build monthly signup cohorts and compare the same "month N" retention across cohorts, e.g. month-3 retention for January vs April cohorts. Raw active-user counts can't show this because they mix new and old users.

?! Find users with a login streak of at least 5 consecutive days.
> Deduplicate to one row per user per day, compute `day − ROW_NUMBER()` per user ordered by day to get a streak id, group by user and streak id, and keep groups with `COUNT(*) >= 5`.
