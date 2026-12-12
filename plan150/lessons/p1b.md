=== 8
## Split, apply, combine
`groupby` splits rows into groups, applies a calculation to each, and combines the results. Almost every business question ("revenue by city", "average fare by hour") is a groupby.

```python
from dsdata import rides
df = rides()
df = df[df["city"].isin(["Delhi", "Mumbai", "Bengaluru", "Pune", "Hyderabad"])]
print(df.groupby("city")["fare_inr"].mean().round(1).sort_values(ascending=False))
```

## Several statistics at once with named aggregation
```python
from dsdata import rides
df = rides()
df = df[df["fare_inr"] > 0]
summary = (df.groupby("city")
             .agg(rides=("ride_id", "count"),
                  revenue=("fare_inr", "sum"),
                  avg_fare=("fare_inr", "mean"),
                  median_km=("distance_km", "median"))
             .round(1)
             .sort_values("revenue", ascending=False))
print(summary)
```

## transform: keep the original rows
`agg` returns one row per group. `transform` returns a value for **every original row**, which you need for "compare each ride to its city's average".

```python
from dsdata import rides
df = rides()
df = df[df["fare_inr"] > 0].copy()
df["city_avg"] = df.groupby("city")["fare_inr"].transform("mean")
df["vs_city"] = (df["fare_inr"] / df["city_avg"] - 1).round(2)
print(df[["city", "fare_inr", "city_avg", "vs_city"]].head())
```

## pivot_table and crosstab
```python
from dsdata import rides
import pandas as pd
df = rides()
df = df[df["fare_inr"] > 0]
print(df.pivot_table(index="city", columns="payment", values="fare_inr", aggfunc="mean").round(0))
print(pd.crosstab(df["city"], df["payment"], normalize="index").round(2))
```

!> Avoid `.apply(lambda ...)` on groups when a built-in (`mean`, `sum`, `count`, `nunique`) exists. Built-ins are vectorised and often 100x faster.

?? Using `rides()` with fares above 0, make `by_pay`: a DataFrame indexed by `payment` with two columns, `rides` (count of ride_id) and `avg_fare` (mean fare_inr, rounded to 1 decimal), sorted by `rides` descending.
```python starter
from dsdata import rides
df = rides()
df = df[df["fare_inr"] > 0]
by_pay = None
print(by_pay)
```
```python check
from dsdata import rides
d = rides(); d = d[d["fare_inr"] > 0]
e = d.groupby("payment").agg(rides=("ride_id", "count"), avg_fare=("fare_inr", "mean")).round(1).sort_values("rides", ascending=False)
assert list(by_pay.columns) == ["rides", "avg_fare"], f"columns should be ['rides', 'avg_fare'], got {list(by_pay.columns)}"
assert list(by_pay.index) == list(e.index), "sort by rides, highest first"
assert (by_pay["avg_fare"] - e["avg_fare"]).abs().max() < 0.06, "avg_fare values are off"
```
```python solution
from dsdata import rides
df = rides()
df = df[df["fare_inr"] > 0]
by_pay = (df.groupby("payment")
            .agg(rides=("ride_id", "count"), avg_fare=("fare_inr", "mean"))
            .round(1)
            .sort_values("rides", ascending=False))
print(by_pay)
```

?? Add a column `pct_of_city` to `df`: each ride's fare as a percentage of its city's **total** fare (use transform). Values within one city should add up to 100.
```python starter
from dsdata import rides
df = rides()
df = df[df["fare_inr"] > 0].copy()
# your code here
```
```python check
s = df.groupby("city")["pct_of_city"].sum()
assert "pct_of_city" in df.columns, "create the pct_of_city column"
assert ((s - 100).abs() < 1e-6).all(), "within each city, pct_of_city should sum to 100"
```
```python solution
from dsdata import rides
df = rides()
df = df[df["fare_inr"] > 0].copy()
df["pct_of_city"] = df["fare_inr"] / df.groupby("city")["fare_inr"].transform("sum") * 100
```

Q: You need each row's value compared with its group mean, keeping every row. Which method?
- [ ] agg
- [x] transform
- [ ] pivot_table
- [ ] value_counts
> transform broadcasts the group result back to the original rows.

Q: `pd.crosstab(a, b, normalize="index")` gives what?
- [ ] Raw counts
- [x] Row percentages: each row sums to 1
- [ ] Column percentages
- [ ] Percent of grand total
> normalize="index" divides by row totals; "columns" by column totals; "all" by the grand total.

Q: Why prefer `groupby(...).mean()` over `groupby(...).apply(lambda g: g.mean())`?
- [ ] apply gives a different answer
- [x] Built-in aggregations are vectorised and much faster
- [ ] apply doesn't work on numbers
- [ ] mean ignores missing values and apply doesn't
> Same result, but the built-in runs in optimised code.

=== 9
## Joins: combining tables
| Join | Keeps | Use it when |
|---|---|---|
| inner | rows matching in both | you only want matched records |
| left | all left rows + matches | enrich a main table (most common) |
| outer | everything from both | reconciling two sources |
| anti-join | left rows with **no** match | "customers who never ordered" |

```python
from dsdata import rides, cities
df = rides()
ref = cities()
merged = df.merge(ref, on="city", how="left", validate="many_to_one")
print(merged[["city", "population_m"]].drop_duplicates().sort_values("city"))
print("rows unmatched:", merged["population_m"].isna().sum())
```

The unmatched rows are the dirty spellings ("Bangalore", "pune "). Joins are where messy keys bite you. `validate="many_to_one"` makes pandas raise an error if the right table has duplicate keys, which would silently multiply your rows.

## The anti-join pattern
```python
import pandas as pd
customers = pd.DataFrame({"cid": [1, 2, 3, 4], "name": ["Aarav", "Diya", "Kabir", "Meera"]})
orders = pd.DataFrame({"cid": [1, 1, 3], "amount": [250, 90, 400]})
m = customers.merge(orders, on="cid", how="left", indicator=True)
never = m.loc[m["_merge"] == "left_only", ["cid", "name"]]
print(never)
```

## concat: stacking tables
```python
import pandas as pd
jan = pd.DataFrame({"city": ["Pune", "Delhi"], "orders": [10, 20]})
feb = pd.DataFrame({"city": ["Pune", "Delhi"], "orders": [15, 18]})
print(pd.concat([jan.assign(month="Jan"), feb.assign(month="Feb")], ignore_index=True))
```

## Reshaping: wide ↔ long
Charts and models usually want **long** (tidy) data: one row per observation.

```python
import pandas as pd
wide = pd.DataFrame({"city": ["Pune", "Delhi"], "Jan": [10, 20], "Feb": [15, 18]})
long = wide.melt(id_vars="city", var_name="month", value_name="orders")
print(long)
print(long.pivot(index="city", columns="month", values="orders"))
```

## Strings and dates
```python
from dsdata import rides
import pandas as pd
df = rides()
df["city"] = df["city"].str.strip().str.title().replace({"Bangalore": "Bengaluru"})
df["payment"] = df["payment"].str.lower()
df["pickup_time"] = pd.to_datetime(df["pickup_time"])
df["hour"] = df["pickup_time"].dt.hour
df["weekday"] = df["pickup_time"].dt.day_name()
print(df["city"].value_counts())
daily = df.set_index("pickup_time").resample("W")["ride_id"].count()
print(daily.head())
```

?? Clean the `city` column of `rides()` so there are exactly 5 cities: strip spaces, use title case, and map "Bangalore" to "Bengaluru". Store the cleaned frame in `df`.
```python starter
from dsdata import rides
df = rides()
# your code here
print(df["city"].value_counts())
```
```python check
assert sorted(df["city"].unique()) == ["Bengaluru", "Delhi", "Hyderabad", "Mumbai", "Pune"], f"cities: {sorted(df['city'].unique())}"
```
```python solution
from dsdata import rides
df = rides()
df["city"] = df["city"].str.strip().str.title().replace({"Bangalore": "Bengaluru"})
print(df["city"].value_counts())
```

?? Using the small tables below, make `never_ordered`: a list of the **names** of customers with no orders (anti-join).
```python starter
import pandas as pd
customers = pd.DataFrame({"cid": [1, 2, 3, 4, 5], "name": ["Aarav", "Diya", "Kabir", "Meera", "Rohan"]})
orders = pd.DataFrame({"cid": [1, 3, 3, 5], "amount": [250, 90, 400, 120]})
never_ordered = []
```
```python check
assert sorted(never_ordered) == ["Diya", "Meera"], f"got {never_ordered}"
```
```python solution
import pandas as pd
customers = pd.DataFrame({"cid": [1, 2, 3, 4, 5], "name": ["Aarav", "Diya", "Kabir", "Meera", "Rohan"]})
orders = pd.DataFrame({"cid": [1, 3, 3, 5], "amount": [250, 90, 400, 120]})
never_ordered = customers.loc[~customers["cid"].isin(orders["cid"]), "name"].tolist()
```

?? From `rides()`, parse `pickup_time` as a datetime and make `by_hour`: a Series of ride counts per hour of day (0–23), indexed by hour and sorted by hour.
```python starter
from dsdata import rides
import pandas as pd
df = rides()
by_hour = None
print(by_hour)
```
```python check
assert len(by_hour) == 24, "There should be 24 hours"
assert list(by_hour.index) == list(range(24)), "Index should be the hours 0 to 23, in order"
assert by_hour.sum() == len(rides()), "Counts should add up to all rides"
```
```python solution
from dsdata import rides
import pandas as pd
df = rides()
df["pickup_time"] = pd.to_datetime(df["pickup_time"])
by_hour = df["pickup_time"].dt.hour.value_counts().sort_index()
print(by_hour)
```

Q: You left-join orders (many rows per city) to a city table that accidentally has Pune twice. What happens?
- [ ] pandas raises an error
- [x] Pune orders are silently duplicated
- [ ] The second Pune row is ignored
- [ ] Pune orders are dropped
> Duplicate keys multiply rows. Use `validate="many_to_one"` to catch it.

Q: Which reshapes wide columns (Jan, Feb, Mar) into rows?
- [x] melt
- [ ] pivot
- [ ] concat
- [ ] merge
> melt goes wide → long; pivot goes long → wide.

Q: Which finds rows in A with no match in B?
- [ ] inner join
- [ ] outer join
- [x] left join with indicator=True, keep "left_only"
- [ ] concat
> That's the anti-join. `~A.key.isin(B.key)` is a shortcut.

=== 10
## Why SQL matters most
In most data jobs, more of your day is spent in SQL than in Python. Interviews almost always include a SQL round. The practice tables on this page live in SQLite:

| Table | Columns |
|---|---|
| employees | id, name, dept, salary, manager_id, hire_date |
| users | user_id, signup_date, city |
| orders | order_id, user_id, order_date, amount, category |
| logins | user_id, login_date |

```sql
SELECT * FROM orders LIMIT 5;
```

## The core clauses
```sql
SELECT category,
       COUNT(*)              AS orders,
       ROUND(SUM(amount), 0) AS revenue,
       ROUND(AVG(amount), 1) AS avg_order
FROM orders
WHERE order_date >= '2026-03-01'
GROUP BY category
HAVING COUNT(*) > 50
ORDER BY revenue DESC;
```

## The order SQL actually runs in
You write `SELECT` first, but the database runs it almost last. This explains most beginner errors (like using an alias in WHERE).

```text
1. FROM / JOIN    pick the tables
2. WHERE          filter rows
3. GROUP BY       form groups
4. HAVING         filter groups
5. SELECT         compute columns and aliases
6. ORDER BY       sort (aliases work here)
7. LIMIT          cut
```

!> WHERE filters rows before grouping; HAVING filters groups after. "Cities with more than 100 orders" needs HAVING.

## Useful extras
```sql
SELECT DISTINCT city FROM users ORDER BY city;
```

```sql
SELECT name, salary,
       CASE WHEN salary >= 180000 THEN 'senior'
            WHEN salary >= 120000 THEN 'mid'
            ELSE 'junior' END AS band
FROM employees
ORDER BY salary DESC
LIMIT 8;
```

?? Count how many users signed up in each city. Return columns `city` and `users`, sorted by `users` descending.
```sql starter
SELECT city
FROM users;
```
```sql solution
SELECT city, COUNT(*) AS users
FROM users
GROUP BY city
ORDER BY users DESC;
```

?? Find categories whose **average** order amount is above 440. Return `category` and `avg_amount` (rounded to 1 decimal).
```sql starter
SELECT category, AVG(amount) AS avg_amount
FROM orders
GROUP BY category;
```
```sql solution
SELECT category, ROUND(AVG(amount), 1) AS avg_amount
FROM orders
GROUP BY category
HAVING AVG(amount) > 440;
```

?? Show the 5 largest orders placed in May 2026: `order_id`, `user_id`, `amount`, largest first.
```sql starter
SELECT * FROM orders;
```
```sql solution
SELECT order_id, user_id, amount
FROM orders
WHERE order_date >= '2026-05-01' AND order_date < '2026-06-01'
ORDER BY amount DESC
LIMIT 5;
```

Q: Which clause filters groups after aggregation?
- [ ] WHERE
- [x] HAVING
- [ ] GROUP BY
- [ ] ORDER BY
> WHERE runs before grouping, so it can't see aggregates like COUNT(*).

Q: In which clause can you use a column alias defined in SELECT?
- [ ] WHERE
- [ ] GROUP BY in every database
- [x] ORDER BY
- [ ] HAVING in every database
> ORDER BY runs after SELECT. Some databases allow aliases in GROUP BY or HAVING, but don't rely on it.

Q: `COUNT(*)` vs `COUNT(col)`: what's the difference?
- [ ] None
- [x] COUNT(col) skips NULLs in that column
- [ ] COUNT(*) skips NULL rows
- [ ] COUNT(col) counts distinct values
> COUNT(DISTINCT col) counts distinct values.

=== 11
## Joins in SQL
```sql
SELECT o.order_id, o.amount, u.city
FROM orders o
JOIN users u ON u.user_id = o.user_id
LIMIT 5;
```

`JOIN` means inner join. `LEFT JOIN` keeps every row from the left table and fills NULLs where there's no match.

```sql
SELECT u.city, COUNT(o.order_id) AS orders, ROUND(SUM(o.amount), 0) AS revenue
FROM users u
LEFT JOIN orders o ON o.user_id = u.user_id
GROUP BY u.city
ORDER BY revenue DESC;
```

## Self-join: a table joined to itself
The classic interview question: employees who earn more than their manager.

```sql
SELECT e.name AS employee, e.salary, m.name AS manager, m.salary AS manager_salary
FROM employees e
JOIN employees m ON m.id = e.manager_id
WHERE e.salary > m.salary;
```

## Subqueries
A query inside a query. Use it to compare against an aggregate.

```sql
SELECT name, dept, salary
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees)
ORDER BY salary DESC;
```

A **correlated** subquery references the outer row, e.g. "earns more than the average of **their own** department":

```sql
SELECT e.name, e.dept, e.salary
FROM employees e
WHERE e.salary > (SELECT AVG(salary) FROM employees x WHERE x.dept = e.dept)
ORDER BY e.dept;
```

## NULL behaviour
NULL means unknown. `NULL = NULL` is not true, so use `IS NULL`. Aggregates skip NULLs. `COALESCE(a, b)` returns the first non-NULL.

```sql
SELECT name, manager_id, COALESCE(manager_id, 0) AS mgr
FROM employees
WHERE manager_id IS NULL;
```

?? Return the `name` of every employee who has **no manager**, alphabetically.
```sql starter
SELECT name FROM employees WHERE manager_id = NULL;
```
```sql solution
SELECT name FROM employees WHERE manager_id IS NULL ORDER BY name;
```

?? For each city, how many users placed **zero** orders? Return `city` and `inactive_users`, sorted by city. (Every user in this data has orders, so you should still get one row per city with 0, using a LEFT JOIN.)
```sql starter
SELECT u.city
FROM users u;
```
```sql solution
SELECT u.city, SUM(CASE WHEN o.user_id IS NULL THEN 1 ELSE 0 END) AS inactive_users
FROM users u
LEFT JOIN (SELECT DISTINCT user_id FROM orders) o ON o.user_id = u.user_id
GROUP BY u.city
ORDER BY u.city;
```

?? List each employee's `name`, `dept` and their manager's name as `manager` (employees without a manager should appear with NULL). Sort by `name`.
```sql starter
SELECT e.name, e.dept
FROM employees e;
```
```sql solution
SELECT e.name, e.dept, m.name AS manager
FROM employees e
LEFT JOIN employees m ON m.id = e.manager_id
ORDER BY e.name;
```

Q: Why does `WHERE manager_id = NULL` return no rows?
- [ ] It's a syntax error
- [x] Comparing anything to NULL gives unknown, never true
- [ ] There are no NULLs
- [ ] SQLite doesn't support NULL
> Always use IS NULL / IS NOT NULL.

Q: Users LEFT JOIN orders, then COUNT(o.order_id) per user. A user with no orders gets:
- [ ] NULL
- [x] 0
- [ ] 1
- [ ] they're excluded
> COUNT(column) skips the NULL from the unmatched join. COUNT(*) would wrongly give 1.

Q: A correlated subquery is one that:
- [ ] Runs once for the whole query
- [x] References a column from the outer query, so it's evaluated per row
- [ ] Uses a JOIN
- [ ] Must be in the FROM clause
> That's why "above my own department's average" needs one (or a window function).

=== 12
## CTEs: name your steps
A CTE (`WITH name AS (...)`) is a named, temporary result. It turns nested spaghetti into readable steps.

```sql
WITH user_totals AS (
  SELECT user_id, COUNT(*) AS orders, SUM(amount) AS spend
  FROM orders
  GROUP BY user_id
)
SELECT CASE WHEN orders >= 6 THEN 'loyal' WHEN orders >= 3 THEN 'regular' ELSE 'new' END AS segment,
       COUNT(*) AS users, ROUND(AVG(spend), 0) AS avg_spend
FROM user_totals
GROUP BY segment
ORDER BY avg_spend DESC;
```

## Window functions: calculations across rows without collapsing them
`GROUP BY` collapses rows. A window function (`... OVER (...)`) computes across related rows but **keeps every row**.

```sql
SELECT name, dept, salary,
       ROUND(AVG(salary) OVER (PARTITION BY dept), 0) AS dept_avg,
       salary - ROUND(AVG(salary) OVER (PARTITION BY dept), 0) AS diff
FROM employees
ORDER BY dept, salary DESC;
```

## Ranking: ROW_NUMBER vs RANK vs DENSE_RANK
| salary | ROW_NUMBER | RANK | DENSE_RANK |
|---|---|---|---|
| 200 | 1 | 1 | 1 |
| 200 | 2 | 1 | 1 |
| 150 | 3 | 3 | 2 |

```sql
SELECT dept, name, salary,
       ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC) AS rn,
       RANK()       OVER (PARTITION BY dept ORDER BY salary DESC) AS rnk,
       DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS drnk
FROM employees
ORDER BY dept, rn;
```

## LAG and LEAD: compare with the previous row
```sql
WITH monthly AS (
  SELECT strftime('%Y-%m', order_date) AS month, ROUND(SUM(amount), 0) AS revenue
  FROM orders GROUP BY 1
)
SELECT month, revenue,
       LAG(revenue) OVER (ORDER BY month) AS prev_month,
       ROUND(100.0 * (revenue - LAG(revenue) OVER (ORDER BY month)) / LAG(revenue) OVER (ORDER BY month), 1) AS mom_pct
FROM monthly;
```

## Running totals
```sql
SELECT order_date, amount,
       ROUND(SUM(amount) OVER (ORDER BY order_date, order_id), 2) AS running_revenue
FROM orders
WHERE user_id = 1;
```

!> "Top N per group" is the most common window question: ROW_NUMBER() OVER (PARTITION BY group ORDER BY value DESC), then filter rn <= N in an outer query.

?? Return the **top 2 earners in each department**: `dept`, `name`, `salary`. Sort by dept, then salary descending.
```sql starter
SELECT dept, name, salary
FROM employees;
```
```sql solution
SELECT dept, name, salary
FROM (
  SELECT dept, name, salary,
         ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC) AS rn
  FROM employees
)
WHERE rn <= 2
ORDER BY dept, salary DESC;
```

?? For each user, find their **first order date** and **first order amount**: columns `user_id`, `first_date`, `first_amount`, for user_id 1 to 5 only, sorted by user_id.
```sql starter
SELECT user_id, MIN(order_date) AS first_date
FROM orders
GROUP BY user_id;
```
```sql solution
SELECT user_id, order_date AS first_date, amount AS first_amount
FROM (
  SELECT user_id, order_date, amount,
         ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY order_date, order_id) AS rn
  FROM orders
)
WHERE rn = 1 AND user_id <= 5
ORDER BY user_id;
```

?? Monthly revenue with a running total: columns `month` (YYYY-MM), `revenue` (rounded to 0) and `cumulative` (running sum of the rounded revenue), ordered by month.
```sql starter
SELECT strftime('%Y-%m', order_date) AS month
FROM orders;
```
```sql solution
WITH m AS (
  SELECT strftime('%Y-%m', order_date) AS month, ROUND(SUM(amount), 0) AS revenue
  FROM orders GROUP BY 1
)
SELECT month, revenue, SUM(revenue) OVER (ORDER BY month) AS cumulative
FROM m
ORDER BY month;
```

Q: Salaries 300, 300, 250. What does DENSE_RANK give the 250?
- [ ] 3
- [x] 2
- [ ] 1
- [ ] 4
> DENSE_RANK leaves no gaps after ties; RANK would give 3.

Q: What does a window function do that GROUP BY doesn't?
- [ ] Filters rows
- [x] Computes across related rows while keeping every row
- [ ] Sorts the output
- [ ] Removes duplicates
> That's why you can show each salary next to its department average.

Q: Why can't you write `WHERE rn <= 2` in the same SELECT that defines rn?
- [ ] rn is a reserved word
- [x] Window functions are computed in SELECT, after WHERE runs
- [ ] SQLite doesn't support it, other databases do
- [ ] You need HAVING instead
> Wrap it in a subquery or CTE, then filter outside.

=== 13
## Cohort retention: the most-asked analytics query
A **cohort** is a group of users who started in the same period. Retention asks: of the users who signed up in January, what share were active 1, 2, 3 months later?

```sql
WITH cohort AS (
  SELECT user_id, strftime('%Y-%m', signup_date) AS cohort_month FROM users
),
activity AS (
  SELECT DISTINCT user_id, strftime('%Y-%m', order_date) AS active_month FROM orders
),
joined AS (
  SELECT c.cohort_month, a.user_id,
         (CAST(substr(a.active_month, 1, 4) AS INT) * 12 + CAST(substr(a.active_month, 6, 2) AS INT))
       - (CAST(substr(c.cohort_month, 1, 4) AS INT) * 12 + CAST(substr(c.cohort_month, 6, 2) AS INT)) AS month_n
  FROM cohort c JOIN activity a ON a.user_id = c.user_id
)
SELECT cohort_month,
       COUNT(DISTINCT CASE WHEN month_n = 0 THEN user_id END) AS m0,
       ROUND(100.0 * COUNT(DISTINCT CASE WHEN month_n = 1 THEN user_id END) / COUNT(DISTINCT CASE WHEN month_n = 0 THEN user_id END), 1) AS m1_pct,
       ROUND(100.0 * COUNT(DISTINCT CASE WHEN month_n = 2 THEN user_id END) / COUNT(DISTINCT CASE WHEN month_n = 0 THEN user_id END), 1) AS m2_pct,
       ROUND(100.0 * COUNT(DISTINCT CASE WHEN month_n = 3 THEN user_id END) / COUNT(DISTINCT CASE WHEN month_n = 0 THEN user_id END), 1) AS m3_pct
FROM joined
GROUP BY cohort_month
ORDER BY cohort_month;
```

The trick is converting dates to a **month number** (year × 12 + month) so you can subtract.

## Gaps and islands: consecutive days
"Find users who logged in 3+ days in a row." Subtract a row number from the date: consecutive dates give the **same** difference, which forms a group (an "island").

```sql
WITH d AS (
  SELECT DISTINCT user_id, login_date FROM logins
),
g AS (
  SELECT user_id, login_date,
         julianday(login_date) - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date) AS grp
  FROM d
)
SELECT user_id, MIN(login_date) AS streak_start, MAX(login_date) AS streak_end, COUNT(*) AS days
FROM g
GROUP BY user_id, grp
HAVING COUNT(*) >= 3
ORDER BY days DESC
LIMIT 10;
```

## Funnels
```sql
SELECT COUNT(*) AS signed_up,
       SUM(CASE WHEN n >= 1 THEN 1 ELSE 0 END) AS ordered_once,
       SUM(CASE WHEN n >= 2 THEN 1 ELSE 0 END) AS ordered_twice,
       SUM(CASE WHEN n >= 5 THEN 1 ELSE 0 END) AS ordered_5_plus
FROM (SELECT u.user_id, COUNT(o.order_id) AS n
      FROM users u LEFT JOIN orders o ON o.user_id = u.user_id
      GROUP BY u.user_id);
```

## Median without a MEDIAN function
```sql
WITH r AS (
  SELECT amount, ROW_NUMBER() OVER (ORDER BY amount) AS rn, COUNT(*) OVER () AS n FROM orders
)
SELECT ROUND(AVG(amount), 2) AS median_amount
FROM r
WHERE rn IN ((n + 1) / 2, (n + 2) / 2);
```

?? **Second-highest salary.** Return a single column `second_salary` with the second-highest **distinct** salary in the company.
```sql starter
SELECT MAX(salary) AS second_salary FROM employees;
```
```sql solution
SELECT MAX(salary) AS second_salary
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);
```

?? Find users with a login streak of **4 or more** consecutive days. Return `user_id` and `longest_streak` (their longest streak length), sorted by longest_streak descending, then user_id.
```sql starter
SELECT user_id, COUNT(*) AS longest_streak
FROM logins
GROUP BY user_id;
```
```sql solution
WITH d AS (SELECT DISTINCT user_id, login_date FROM logins),
g AS (
  SELECT user_id, julianday(login_date) - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date) AS grp
  FROM d
),
s AS (SELECT user_id, grp, COUNT(*) AS len FROM g GROUP BY user_id, grp)
SELECT user_id, MAX(len) AS longest_streak
FROM s
GROUP BY user_id
HAVING MAX(len) >= 4
ORDER BY longest_streak DESC, user_id;
```

?? Repeat-purchase rate by city: for each city, the percentage of users with **2 or more** orders. Columns `city`, `repeat_pct` (rounded to 1), sorted by repeat_pct descending.
```sql starter
SELECT city FROM users;
```
```sql solution
WITH n AS (
  SELECT u.city, u.user_id, COUNT(o.order_id) AS orders
  FROM users u LEFT JOIN orders o ON o.user_id = u.user_id
  GROUP BY u.city, u.user_id
)
SELECT city, ROUND(100.0 * SUM(CASE WHEN orders >= 2 THEN 1 ELSE 0 END) / COUNT(*), 1) AS repeat_pct
FROM n
GROUP BY city
ORDER BY repeat_pct DESC;
```

Q: In gaps-and-islands, why subtract ROW_NUMBER from the date?
- [ ] To sort the dates
- [x] Consecutive dates produce the same difference, which labels each streak
- [ ] To remove duplicates
- [ ] To convert dates to numbers
> 1 Mar − 1, 2 Mar − 2, 3 Mar − 3 are all the same value: one island.

Q: Cohort retention month 1 for the January cohort means:
- [ ] Users who signed up in February
- [x] Share of January sign-ups who were active in February
- [ ] Share of all users active in February
- [ ] January users' total orders
> Always measured relative to the cohort's own start.

Q: Why use `100.0 *` instead of `100 *` in a percentage?
- [x] Integer division would truncate the result to a whole number (often 0)
- [ ] 100.0 is faster
- [ ] SQL requires decimals
- [ ] To round the result
> In SQLite and many databases, integer / integer = integer.
