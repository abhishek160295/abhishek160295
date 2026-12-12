=== 1
## How this plan works
Everything you need is on this page. Each day has a lesson like this one: short explanations, code you can run and edit, exercises that check your answer automatically, and a quiz. If you get stuck, the tutor at the bottom knows the lesson and answers in plain language.

- **Run** any code block. Change it and run it again: breaking things is how you learn.
- **Exercises** turn green when your answer is right. Use "Hint from Claude" before "Show solution".
- **Quiz** answers are saved. Every 7th day, a review mixes the week's questions together.
- The first time you press Run, Python takes 10–30 seconds to load. After that it's instant.

!> Rule for all 150 days: type the code yourself. Reading code feels like learning; typing and fixing it is learning.

## Your first Python
Python runs top to bottom. `print()` shows a value. A variable is a name pointing to a value. Press Run.

```python
name = "Abhishek"
days = 150
hours_per_day = 4.5
print("Hello,", name)
print(f"{days} days x {hours_per_day} hours = {days * hours_per_day} hours of practice")
```

The `f` before the quotes makes an **f-string**: anything inside `{}` is calculated and inserted. You'll use f-strings every day.

## The basic types
| Type | Example | Used for |
|---|---|---|
| int | `42` | counts, ids |
| float | `3.14` | measurements, money |
| str | `"Delhi"` | text |
| bool | `True` | yes/no flags |
| None | `None` | "no value yet" |

```python
values = [42, 3.14, "Delhi", True, None]
for v in values:
    print(repr(v), "is a", type(v).__name__)
print(7 / 2, 7 // 2, 7 % 2, 2 ** 10)
```

`/` always gives a float, `//` is whole-number division, `%` is the remainder, `**` is power.

## Making decisions and repeating
```python
orders = [250, 1200, 80, 640, 3100]
total = 0
for amount in orders:
    if amount >= 1000:
        label = "big"
    elif amount >= 200:
        label = "medium"
    else:
        label = "small"
    total += amount
    print(f"₹{amount:>5} -> {label}")
print("Total:", total, "| Average:", round(total / len(orders), 1))
```

Indentation (4 spaces) is how Python knows what belongs inside the `for` and `if`. `range(5)` gives 0,1,2,3,4. `while` repeats while a condition is true.

## Git in five commands
You'll keep your projects on GitHub. These are the only commands you need this month:

```text
git init                      # start tracking a folder
git add .                     # stage all changes
git commit -m "Day 1: setup"  # save a snapshot with a message
git remote add origin <url>   # link to your GitHub repo (once)
git push -u origin main       # upload
```

!> Commit every day with a clear message. Your GitHub activity graph becomes visible proof of consistency.

?? Write code that creates a variable `total_hours` equal to 150 days times 4.5 hours, and a variable `weeks` equal to 150 divided by 7, rounded to 1 decimal place with `round()`.
```python starter
total_hours = 
weeks = 
print(total_hours, weeks)
```
```python check
assert total_hours == 675, f"total_hours should be 675, got {total_hours}"
assert weeks == 21.4, f"weeks should be 21.4, got {weeks}"
```
```python solution
total_hours = 150 * 4.5
weeks = round(150 / 7, 1)
print(total_hours, weeks)
```

?? FizzBuzz, the classic first interview question. Build a list `out` for numbers 1 to 15: "Fizz" if divisible by 3, "Buzz" if divisible by 5, "FizzBuzz" if by both, otherwise the number itself.
```python starter
out = []
for i in range(1, 16):
    # your code here
    pass
print(out)
```
```python check
assert len(out) == 15, "out should have 15 items"
assert out[2] == "Fizz" and out[4] == "Buzz" and out[14] == "FizzBuzz", "Check the Fizz/Buzz rules (test FizzBuzz first)"
assert out[0] == 1 and out[6] == 7, "Plain numbers should stay as int, not str"
```
```python solution
out = []
for i in range(1, 16):
    if i % 15 == 0:
        out.append("FizzBuzz")
    elif i % 3 == 0:
        out.append("Fizz")
    elif i % 5 == 0:
        out.append("Buzz")
    else:
        out.append(i)
print(out)
```

Q: What does `7 // 2` return?
- [ ] 3.5
- [x] 3
- [ ] 4
- [ ] 1
> `//` is floor division: it drops the fractional part. `7 % 2` gives the remainder, 1.

Q: What is printed by `print(f"{2 + 3} apples")`?
- [ ] {2 + 3} apples
- [x] 5 apples
- [ ] 2 + 3 apples
- [ ] an error
> Inside an f-string, anything in braces is evaluated first.

Q: Which Git command saves a snapshot of your staged changes?
- [ ] git add
- [x] git commit
- [ ] git push
- [ ] git init
> `add` stages, `commit` saves the snapshot locally, `push` uploads it to GitHub.

=== 2
## Lists: ordered and changeable
A list holds items in order. Indexes start at 0, and negative indexes count from the end.

```python
cities = ["Delhi", "Mumbai", "Pune", "Chennai"]
print(cities[0], cities[-1])
print(cities[1:3])        # slice: from 1 up to (not including) 3
cities.append("Kochi")
cities.insert(0, "Jaipur")
cities.remove("Pune")
print(cities, len(cities))
print(sorted(cities), "Delhi" in cities)
```

## Tuples, sets and dicts
| Structure | Looks like | Key property | Use it for |
|---|---|---|---|
| list | `[1, 2, 2]` | ordered, changeable | sequences |
| tuple | `(28.6, 77.2)` | ordered, fixed | records, coordinates |
| set | `{1, 2}` | unique, fast lookup | dedupe, membership |
| dict | `{"city": "Pune"}` | key → value | lookups, JSON |

```python
user = {"name": "Riya", "city": "Pune", "orders": 12}
print(user["city"], user.get("age", "not given"))
user["orders"] += 1
for key, value in user.items():
    print(key, "=", value)

tags = ["sql", "python", "sql", "ml", "python"]
print(set(tags))                 # duplicates removed
print(len(tags), len(set(tags)))
```

## Comprehensions
A comprehension builds a list (or dict or set) in one readable line.

```python
prices = [120, 450, 80, 990, 305]
with_gst = [round(p * 1.18, 2) for p in prices]
expensive = [p for p in prices if p > 300]
squares = {n: n ** 2 for n in range(1, 6)}
print(with_gst)
print(expensive)
print(squares)
```

## Why the right structure matters: speed
Checking `x in a_list` scans every item (slow, O(n)). Checking `x in a_set` uses hashing (fast, O(1)). With a million items, the difference is enormous.

```python
import time
n = 200_000
as_list = list(range(n))
as_set = set(as_list)
t = time.perf_counter(); _ = [x in as_list for x in range(n - 200, n)]; tl = time.perf_counter() - t
t = time.perf_counter(); _ = [x in as_set for x in range(n - 200, n)]; ts = time.perf_counter() - t
print(f"list: {tl:.4f}s   set: {ts:.6f}s   set is ~{tl / ts:,.0f}x faster")
```

## Interview pattern: counting with a dict
Most "find the most frequent / find duplicates / group these" questions are solved with a dictionary.

```python
from collections import Counter
words = "the cat and the dog and the bird".split()
counts = {}
for w in words:
    counts[w] = counts.get(w, 0) + 1
print(counts)
print(Counter(words).most_common(2))
```

?? **Two Sum.** Given `nums` and `target`, set `answer` to the pair of indexes `[i, j]` (i < j) whose values add up to target. Use a dict so it runs in one pass.
```python starter
nums = [2, 7, 11, 15, 1, 8]
target = 9
answer = None
# your code here
print(answer)
```
```python check
assert answer is not None, "answer is still None"
assert list(answer) in ([0, 1], [4, 5]), f"{answer} doesn't add up to 9 (indexes [0, 1] do)"
```
```python solution
nums = [2, 7, 11, 15, 1, 8]
target = 9
answer = None
seen = {}
for i, x in enumerate(nums):
    if target - x in seen:
        answer = [seen[target - x], i]
        break
    seen[x] = i
print(answer)
```

?? **Group anagrams.** Make `groups`, a list of lists where words that are anagrams of each other are together. Hint: sorted letters make a good dict key.
```python starter
words = ["eat", "tea", "tan", "ate", "nat", "bat"]
groups = []
print(groups)
```
```python check
norm = sorted(sorted(g) for g in groups)
assert norm == [["ate", "eat", "tea"], ["bat"], ["nat", "tan"]], f"Got {groups}"
```
```python solution
words = ["eat", "tea", "tan", "ate", "nat", "bat"]
buckets = {}
for w in words:
    key = "".join(sorted(w))
    buckets.setdefault(key, []).append(w)
groups = list(buckets.values())
print(groups)
```

?? **Dedupe but keep order.** From `ids`, make `unique_ids` with duplicates removed but the first-seen order kept.
```python starter
ids = [5, 3, 5, 1, 3, 9, 1, 7]
unique_ids = []
print(unique_ids)
```
```python check
assert unique_ids == [5, 3, 1, 9, 7], f"Expected [5, 3, 1, 9, 7], got {unique_ids}"
```
```python solution
ids = [5, 3, 5, 1, 3, 9, 1, 7]
seen = set()
unique_ids = []
for x in ids:
    if x not in seen:
        seen.add(x)
        unique_ids.append(x)
print(unique_ids)
```

Q: `cities = ["A", "B", "C", "D"]`. What is `cities[1:3]`?
- [ ] ["A", "B", "C"]
- [x] ["B", "C"]
- [ ] ["B", "C", "D"]
- [ ] ["C", "D"]
> Slices include the start index and exclude the end index.

Q: You need to check membership millions of times. Which structure?
- [ ] list
- [ ] tuple
- [x] set
- [ ] string
> Sets (and dict keys) use hashing, so lookup is O(1) on average instead of scanning.

Q: What does `user.get("age", 0)` return if "age" is not a key?
- [ ] KeyError
- [ ] None
- [x] 0
- [ ] "age"
> `.get()` returns the default instead of raising an error.

Q: Which is a valid dict comprehension?
- [x] {n: n * 2 for n in range(3)}
- [ ] [n: n * 2 for n in range(3)]
- [ ] {n * 2 for n: range(3)}
- [ ] dict(n * 2 for n in range(3))
> Curly braces with `key: value` make a dict comprehension.

=== 3
## Functions: name a piece of logic
A function takes inputs (parameters), does work, and **returns** a result. Good functions do one thing and have a clear name.

```python
def gst(amount: float, rate: float = 0.18) -> float:
    """Return the GST on an amount. rate defaults to 18%."""
    return round(amount * rate, 2)

print(gst(1000))
print(gst(1000, rate=0.05))
print(gst.__doc__)
```

The `: float` and `-> float` parts are **type hints**. Python doesn't enforce them, but they document intent and let editors catch bugs.

## *args and **kwargs
`*args` collects extra positional arguments into a tuple; `**kwargs` collects named ones into a dict.

```python
def summary(*numbers, **options):
    total = sum(numbers)
    if options.get("as_percent"):
        return f"{total}%"
    return total

print(summary(10, 20, 30))
print(summary(10, 20, as_percent=True))
```

## Lambda, map, filter, sorted with a key
A `lambda` is a tiny unnamed function, handy as a `key` for sorting.

```python
orders = [("Riya", 540), ("Kabir", 1200), ("Meera", 90)]
print(sorted(orders, key=lambda o: o[1], reverse=True))
print(list(map(lambda o: o[0].upper(), orders)))
print(list(filter(lambda o: o[1] > 100, orders)))
```

!> In real code, comprehensions are usually clearer than map and filter: `[o[0].upper() for o in orders]`.

## Pure functions and clean code
A **pure** function's output depends only on its inputs and it changes nothing outside itself. Pure functions are easy to test, which is why data pipelines are built from them.

Five rules that make your code look senior:
1. Names say what things are: `monthly_revenue`, not `x2`.
2. One function, one job. If you write "and" in its description, split it.
3. No magic numbers: `GST_RATE = 0.18` at the top.
4. Return values; don't print inside helper functions.
5. Follow PEP 8: snake_case names, 4-space indents, lines under ~100 characters.

## Testing with assert
`assert condition, "message"` stops with an error if the condition is false. pytest runs files full of these automatically; here you can use them directly.

```python
def clean_city(s: str) -> str:
    return s.strip().title()

assert clean_city("  delhi ") == "Delhi"
assert clean_city("NEW DELHI") == "New Delhi"
print("All tests passed")
```

?? Write `clean_phone(s)` that removes spaces, dashes and a leading "+91", and returns the last 10 digits as a string. `clean_phone("+91 98765-43210")` should return "9876543210".
```python starter
def clean_phone(s):
    pass

print(clean_phone("+91 98765-43210"))
```
```python check
assert clean_phone("+91 98765-43210") == "9876543210", f"got {clean_phone('+91 98765-43210')!r}"
assert clean_phone("98765 43210") == "9876543210"
assert clean_phone("09876543210") == "9876543210", "Keep only the last 10 digits"
```
```python solution
def clean_phone(s):
    digits = "".join(ch for ch in s if ch.isdigit())
    return digits[-10:]

print(clean_phone("+91 98765-43210"))
```

?? Write `top_n(scores, n)` that takes a dict of name → score and returns a list of the `n` names with the highest scores, highest first.
```python starter
def top_n(scores, n):
    pass

print(top_n({"a": 50, "b": 90, "c": 70, "d": 85}, 2))
```
```python check
assert top_n({"a": 50, "b": 90, "c": 70, "d": 85}, 2) == ["b", "d"], f"got {top_n({'a': 50, 'b': 90, 'c': 70, 'd': 85}, 2)}"
assert top_n({"x": 1}, 1) == ["x"]
```
```python solution
def top_n(scores, n):
    return [name for name, _ in sorted(scores.items(), key=lambda kv: kv[1], reverse=True)[:n]]

print(top_n({"a": 50, "b": 90, "c": 70, "d": 85}, 2))
```

?? Write `flatten(nested)` that turns a list of lists into one flat list, e.g. `[[1, 2], [3], [], [4, 5]]` becomes `[1, 2, 3, 4, 5]`. Use a comprehension.
```python starter
def flatten(nested):
    pass
```
```python check
assert flatten([[1, 2], [3], [], [4, 5]]) == [1, 2, 3, 4, 5]
assert flatten([]) == []
```
```python solution
def flatten(nested):
    return [x for sub in nested for x in sub]
```

Q: What does `def f(a, b=2): return a * b` return for `f(5)`?
- [ ] 5
- [x] 10
- [ ] an error, b is missing
- [ ] 7
> b has a default of 2, so f(5) is 5 × 2.

Q: Inside `def f(*args)`, what type is `args`?
- [ ] list
- [x] tuple
- [ ] dict
- [ ] set
> `*args` packs extra positional arguments into a tuple; `**kwargs` makes a dict.

Q: Why are pure functions preferred in data pipelines?
- [ ] They run faster
- [x] Same input always gives the same output, so they are easy to test and reuse
- [ ] They use less memory
- [ ] Python requires them
> No hidden side effects means predictable, testable steps.

=== 4
## Classes: bundle data with behaviour
A class is a blueprint. Objects made from it carry their own data (attributes) and actions (methods).

```python
class Wallet:
    def __init__(self, owner, balance=0.0):
        self.owner = owner
        self.balance = balance

    def pay(self, amount):
        if amount > self.balance:
            raise ValueError(f"Insufficient balance: {self.balance} < {amount}")
        self.balance -= amount
        return self.balance

    def __repr__(self):
        return f"Wallet({self.owner!r}, ₹{self.balance:,.2f})"

w = Wallet("Riya", 500)
w.pay(120)
print(w)
```

## Dataclasses: classes without the boilerplate
For classes that mainly hold data, `@dataclass` writes `__init__`, `__repr__` and `__eq__` for you.

```python
from dataclasses import dataclass, field

@dataclass
class Order:
    order_id: int
    city: str
    amount: float
    items: list = field(default_factory=list)

    @property
    def with_gst(self) -> float:
        return round(self.amount * 1.18, 2)

o = Order(101, "Pune", 450.0, ["milk", "bread"])
print(o, o.with_gst)
print(o == Order(101, "Pune", 450.0, ["milk", "bread"]))
```

## Inheritance in one example
```python
class Model:
    def fit(self, X, y):
        raise NotImplementedError
    def describe(self):
        return f"I am {type(self).__name__}"

class MeanModel(Model):
    def fit(self, X, y):
        self.mean_ = sum(y) / len(y)
        return self
    def predict(self, X):
        return [self.mean_] * len(X)

m = MeanModel().fit([[1], [2], [3]], [10, 20, 30])
print(m.describe(), m.predict([[4], [5]]))
```

This is exactly how scikit-learn is designed: every model has `fit` and `predict`, and fitted values end with `_`.

## Errors: handle what you expect, fail loudly on what you don't
```python
def safe_ratio(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return None
    finally:
        pass  # runs either way: close files, release resources

print(safe_ratio(10, 2), safe_ratio(1, 0))

for raw in ["42", "4.5", "abc"]:
    try:
        print(int(raw))
    except ValueError as e:
        print("Could not convert:", e)
```

!> Never write a bare `except:` that hides every error. Catch the specific error you expect.

## Files: CSV and JSON
`with open(...)` is a **context manager**: it closes the file even if an error happens.

```python
import csv, json
rows = [{"city": "Delhi", "orders": 120}, {"city": "Pune", "orders": 45}]
with open("cities.csv", "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=["city", "orders"])
    w.writeheader(); w.writerows(rows)
with open("cities.csv") as f:
    print(f.read())

api_response = '{"user": {"id": 7, "name": "Kabir"}, "orders": [{"id": 1, "amt": 250}, {"id": 2, "amt": 90}]}'
data = json.loads(api_response)
flat = [{"user_id": data["user"]["id"], "order_id": o["id"], "amount": o["amt"]} for o in data["orders"]]
print(flat)
```

?? Create a dataclass `Product` with fields `name` (str), `price` (float) and `qty` (int, default 1), plus a property `total` that returns price × qty. Then make `p = Product("Pen", 20.0, 3)`.
```python starter
from dataclasses import dataclass

# your class here

p = None
```
```python check
assert p is not None, "Create p = Product('Pen', 20.0, 3)"
assert p.total == 60.0, f"total should be 60.0, got {p.total}"
assert Product("Book", 300.0).total == 300.0, "qty should default to 1"
```
```python solution
from dataclasses import dataclass

@dataclass
class Product:
    name: str
    price: float
    qty: int = 1

    @property
    def total(self):
        return self.price * self.qty

p = Product("Pen", 20.0, 3)
```

?? Write `parse_amounts(values)` that converts each string to a float and **skips** anything that can't be converted (like "abc" or ""). `parse_amounts(["10", "2.5", "abc", "", "7"])` returns `[10.0, 2.5, 7.0]`.
```python starter
def parse_amounts(values):
    pass
```
```python check
assert parse_amounts(["10", "2.5", "abc", "", "7"]) == [10.0, 2.5, 7.0], f"got {parse_amounts(['10', '2.5', 'abc', '', '7'])}"
```
```python solution
def parse_amounts(values):
    out = []
    for v in values:
        try:
            out.append(float(v))
        except ValueError:
            continue
    return out
```

?? Flatten this nested API JSON into `rows`: one dict per order with keys `user_id`, `city`, `order_id`, `amount`.
```python starter
import json
raw = '{"users": [{"id": 1, "city": "Pune", "orders": [{"id": 10, "amount": 250}, {"id": 11, "amount": 90}]}, {"id": 2, "city": "Delhi", "orders": [{"id": 12, "amount": 400}]}]}'
data = json.loads(raw)
rows = []
print(rows)
```
```python check
assert len(rows) == 3, f"Expected 3 rows (one per order), got {len(rows)}"
assert rows[2] == {"user_id": 2, "city": "Delhi", "order_id": 12, "amount": 400}, f"Last row is {rows[2]}"
```
```python solution
import json
raw = '{"users": [{"id": 1, "city": "Pune", "orders": [{"id": 10, "amount": 250}, {"id": 11, "amount": 90}]}, {"id": 2, "city": "Delhi", "orders": [{"id": 12, "amount": 400}]}]}'
data = json.loads(raw)
rows = [{"user_id": u["id"], "city": u["city"], "order_id": o["id"], "amount": o["amount"]}
        for u in data["users"] for o in u["orders"]]
print(rows)
```

Q: What does `@dataclass` generate automatically?
- [ ] A database table
- [x] `__init__`, `__repr__` and `__eq__`
- [ ] Type checking at runtime
- [ ] A JSON serializer
> Dataclasses remove boilerplate; they don't enforce types.

Q: Why use `with open(...) as f:`?
- [ ] It reads faster
- [x] The file is closed automatically, even if an error occurs
- [ ] It's required for CSV files
- [ ] It locks the file for other users
> `with` is a context manager: cleanup is guaranteed.

Q: Why is a bare `except:` dangerous?
- [ ] It's a syntax error
- [x] It silently hides every error, including bugs you didn't expect
- [ ] It's slower
- [ ] It only catches ValueError
> Catch the specific exception you expect so real bugs still surface.

=== 5
## Why NumPy
A Python list stores pointers to separate objects; a NumPy array stores raw numbers in one block of memory. Operations run in optimised C over the whole array at once: this is **vectorisation**, and it's 10–100x faster than loops.

```python
import numpy as np
a = np.array([12, 7, 3, 25, 9])
print(a * 2, a + 100, a ** 2)
print(a.mean(), a.std(), a.max(), a.argmax())
print(a.dtype, a.shape, a.ndim)
```

## Creating arrays
```python
import numpy as np
print(np.zeros(3), np.ones((2, 3)), np.arange(0, 10, 2), np.linspace(0, 1, 5))
rng = np.random.default_rng(42)       # always seed: reproducible results
print(rng.integers(1, 7, 10))          # dice rolls
print(rng.normal(170, 8, 5).round(1))  # heights
m = np.arange(12).reshape(3, 4)
print(m)
```

## Axis: the concept that confuses everyone
In a 2D array, `axis=0` goes **down** the rows (one result per column) and `axis=1` goes **across** the columns (one result per row).

```python
import numpy as np
sales = np.array([[10, 20, 30],    # store A: Mon, Tue, Wed
                  [5, 15, 25]])    # store B
print("per day  (axis=0):", sales.sum(axis=0))
print("per store (axis=1):", sales.sum(axis=1))
```

## Boolean masks and fancy indexing
```python
import numpy as np
fares = np.array([120, 640, 85, 990, 300, 45])
mask = fares > 200
print(mask, fares[mask])
print(fares[(fares > 50) & (fares < 500)])   # use & and |, with brackets
fares[fares < 60] = 60                          # minimum fare rule
print(fares, np.where(fares > 500, "high", "normal"))
```

## Broadcasting
When shapes differ, NumPy stretches the smaller one if dimensions are compatible (equal, or one of them is 1). This is how you standardise every column in one line.

```python
import numpy as np
X = np.array([[1.0, 200], [2.0, 300], [3.0, 400]])
z = (X - X.mean(axis=0)) / X.std(axis=0)   # (3,2) minus (2,) broadcasts per column
print(z.round(3))
```

## Loop vs vectorised
```python
import numpy as np, time
x = np.random.default_rng(0).random(1_000_000)
mu, sd = x.mean(), x.std()
t = time.perf_counter(); z1 = [(v - mu) / sd for v in x]; loop = time.perf_counter() - t
t = time.perf_counter(); z2 = (x - mu) / sd; vec = time.perf_counter() - t
print(f"loop {loop:.3f}s  vectorised {vec:.4f}s  -> {loop / vec:,.0f}x faster")
```

?? Write `zscore(x)` and `minmax(x)` using only NumPy operations (no loops). `zscore` subtracts the mean and divides by the standard deviation; `minmax` scales to the range 0 to 1.
```python starter
import numpy as np

def zscore(x):
    pass

def minmax(x):
    pass

print(zscore(np.array([1, 2, 3])), minmax(np.array([10, 15, 20])))
```
```python check
import numpy as np
x = np.array([2.0, 4, 4, 4, 5, 5, 7, 9])
assert np.allclose(zscore(x), (x - 5) / 2), "zscore is wrong: mean is 5, std is 2 for this array"
assert np.allclose(minmax(np.array([10, 15, 20])), [0, 0.5, 1]), "minmax should map min->0 and max->1"
```
```python solution
import numpy as np

def zscore(x):
    return (x - x.mean()) / x.std()

def minmax(x):
    return (x - x.min()) / (x.max() - x.min())

print(zscore(np.array([1, 2, 3])), minmax(np.array([10, 15, 20])))
```

?? From the 2D array `scores` (rows = students, columns = 3 subjects), compute `subject_avg` (one value per subject), `student_total` (one per student) and `top_student` (the row index with the highest total).
```python starter
import numpy as np
scores = np.array([[78, 85, 90],
                   [92, 70, 88],
                   [60, 95, 75],
                   [88, 91, 94]])
subject_avg = None
student_total = None
top_student = None
```
```python check
import numpy as np
assert np.allclose(subject_avg, [79.5, 85.25, 86.75]), "subject_avg: mean down the rows (axis=0)"
assert list(student_total) == [253, 250, 230, 273], "student_total: sum across columns (axis=1)"
assert int(top_student) == 3, "top_student should be the index of the max total"
```
```python solution
import numpy as np
scores = np.array([[78, 85, 90], [92, 70, 88], [60, 95, 75], [88, 91, 94]])
subject_avg = scores.mean(axis=0)
student_total = scores.sum(axis=1)
top_student = student_total.argmax()
```

?? Simulate 100,000 rolls of two dice with `np.random.default_rng(1)`. Set `p_seven` to the fraction of rolls where the sum is 7 (it should be close to 1/6).
```python starter
import numpy as np
rng = np.random.default_rng(1)
p_seven = None
print(p_seven)
```
```python check
assert p_seven is not None and abs(p_seven - 1/6) < 0.01, f"p_seven should be about 0.1667, got {p_seven}"
```
```python solution
import numpy as np
rng = np.random.default_rng(1)
rolls = rng.integers(1, 7, size=(100_000, 2))
p_seven = (rolls.sum(axis=1) == 7).mean()
print(p_seven)
```

Q: For a 2D array, what does `arr.sum(axis=0)` give?
- [x] One sum per column
- [ ] One sum per row
- [ ] The total of all values
- [ ] An error
> axis=0 collapses the rows, leaving one value per column.

Q: Which is the correct way to combine two conditions in a NumPy mask?
- [ ] a > 1 and a < 5
- [x] (a > 1) & (a < 5)
- [ ] a > 1 & a < 5
- [ ] (a > 1) and (a < 5)
> Use `&` / `|` with parentheses. `and` fails on arrays.

Q: Why do we seed random generators?
- [ ] To make numbers more random
- [x] So results are reproducible every run
- [ ] To make code faster
- [ ] It's required by NumPy
> Same seed, same numbers: essential for reproducible analysis and fair model comparisons.

=== 6
## Series and DataFrame
pandas is NumPy with labels. A **Series** is one labelled column; a **DataFrame** is a table of Series sharing an index. From today you'll use the built-in `rides()` dataset: 3,000+ city rides with real-world mess in it.

```python
from dsdata import rides
df = rides()
print(df.shape)
print(df.head())
print(df.dtypes)
```

!> Notice `pickup_time` is stored as text (object), not as a date. Spotting wrong types is step one of every analysis.

## First look at any dataset
```python
from dsdata import rides
df = rides()
df.info()
print(df.describe().round(1))
print(df["city"].value_counts())
```

Look at `city`: "Bangalore" and lowercase versions with trailing spaces sneaked in. `describe()` shows negative fares and a max distance that's impossible. Real data always looks like this.

## Selecting: loc vs iloc
| You want | Use | Example |
|---|---|---|
| a column | `df["col"]` | `df["fare_inr"]` |
| several columns | `df[["a", "b"]]` | `df[["city", "fare_inr"]]` |
| rows by **label** / condition | `.loc` | `df.loc[df["city"] == "Pune", "fare_inr"]` |
| rows by **position** | `.iloc` | `df.iloc[:5, :3]` |

```python
from dsdata import rides
df = rides()
pune = df.loc[df["city"] == "Pune", ["ride_id", "distance_km", "fare_inr"]]
print(pune.head(3))
print(df.iloc[0:3, 0:4])
long_cash = df[(df["distance_km"] > 15) & (df["payment"] == "cash")]
print(len(long_cash), "long cash rides")
print(df.sort_values("fare_inr", ascending=False).head(3)[["city", "fare_inr"]])
```

## Missing values
```python
from dsdata import rides
df = rides()
print(df.isna().sum())
print((df.isna().mean() * 100).round(1).astype(str) + "%")
```

Three choices for missing values, and you must justify yours:
- **Drop** rows (`dropna`) when few are missing and they're missing at random.
- **Fill** (`fillna`) with median, mode or a group median when the column matters.
- **Flag** with a new column like `rating_missing` when the missingness itself may carry signal.

```python
from dsdata import rides
df = rides()
df["rating_missing"] = df["driver_rating"].isna()
df["driver_rating"] = df["driver_rating"].fillna(df["driver_rating"].median())
df = df.dropna(subset=["fare_inr"])
print(df.isna().sum().sum(), "missing values left")
```

## Your dataset diagnosis
Today's build task is to list every data issue. Here's the start of an issue log you'll keep adding to:

```python
from dsdata import rides
df = rides()
issues = {
    "duplicate rows": int(df.duplicated(subset=df.columns.drop("ride_id")).sum() + df.duplicated().sum()),
    "duplicate ride_ids": int(df["ride_id"].duplicated().sum()),
    "negative fares": int((df["fare_inr"] < 0).sum()),
    "missing fares": int(df["fare_inr"].isna().sum()),
    "missing ratings": int(df["driver_rating"].isna().sum()),
    "city spellings": sorted(df["city"].unique()),
}
for k, v in issues.items():
    print(f"{k}: {v}")
```

?? Using `rides()`, set `n_rows` to the number of rows, `n_missing_rating` to the number of missing `driver_rating` values, and `top_payment` to the most common payment method string (use `value_counts`).
```python starter
from dsdata import rides
df = rides()
n_rows = None
n_missing_rating = None
top_payment = None
```
```python check
from dsdata import rides
d = rides()
assert n_rows == len(d), f"n_rows should be {len(d)}"
assert n_missing_rating == d["driver_rating"].isna().sum(), "count NaNs with .isna().sum()"
assert top_payment == "upi", f"top_payment should be 'upi', got {top_payment!r}"
```
```python solution
from dsdata import rides
df = rides()
n_rows = len(df)
n_missing_rating = df["driver_rating"].isna().sum()
top_payment = df["payment"].value_counts().index[0]
```

?? Make `mumbai_peak`: rides in Mumbai (exact spelling "Mumbai") with `distance_km` greater than 10 and `fare_inr` above 200, keeping only the columns `ride_id`, `distance_km`, `fare_inr`, sorted by `fare_inr` descending.
```python starter
from dsdata import rides
df = rides()
mumbai_peak = None
print(mumbai_peak.head())
```
```python check
from dsdata import rides
d = rides()
exp = d.loc[(d["city"] == "Mumbai") & (d["distance_km"] > 10) & (d["fare_inr"] > 200), ["ride_id", "distance_km", "fare_inr"]].sort_values("fare_inr", ascending=False)
assert list(mumbai_peak.columns) == ["ride_id", "distance_km", "fare_inr"], "Keep exactly these 3 columns, in this order"
assert len(mumbai_peak) == len(exp), f"Expected {len(exp)} rows, got {len(mumbai_peak)}"
assert mumbai_peak["fare_inr"].is_monotonic_decreasing, "Sort by fare_inr, highest first"
```
```python solution
from dsdata import rides
df = rides()
mumbai_peak = (df.loc[(df["city"] == "Mumbai") & (df["distance_km"] > 10) & (df["fare_inr"] > 200),
                      ["ride_id", "distance_km", "fare_inr"]]
                 .sort_values("fare_inr", ascending=False))
print(mumbai_peak.head())
```

Q: `df.iloc[0:3]` selects rows by what?
- [ ] Index label
- [x] Integer position
- [ ] Condition
- [ ] Column name
> iloc = integer location. loc = labels and boolean conditions.

Q: Which line correctly filters with two conditions?
- [ ] df[df.a > 1 and df.b < 5]
- [x] df[(df.a > 1) & (df.b < 5)]
- [ ] df[df.a > 1 & df.b < 5]
- [ ] df.where(a > 1, b < 5)
> Same rule as NumPy: `&`/`|` and parentheses around each condition.

Q: A rating column is 6% missing and customers who skip ratings may be unhappy. Best first move?
- [ ] Drop those rows
- [ ] Fill with 5
- [x] Add a "rating_missing" flag, then fill with the median
- [ ] Delete the column
> If missingness may carry signal, keep it as a feature before imputing.
