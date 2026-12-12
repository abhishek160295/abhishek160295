=== 1
@key Python runs your instructions top to bottom, like Excel formulas you can save and rerun.
@key A variable is a name for a value, like a named cell. You only see it when you print() it.
@key if is Excel's IF(); a for loop is dragging a formula down every row.
@key Read errors from the bottom line up: the last line says what went wrong.
@key Git saves snapshots of your project; GitHub stores them online for employers to see.
## Start here: you already know more than you think
If you've used Excel, you've already done programming without calling it that. A cell formula like `=B2*C2` is an instruction to a computer. Dragging it down 1,000 rows is a loop. `=IF(B2>1000,"big","small")` is an if-statement. A named range is a variable. Python simply lets you write those instructions as text, so they can be saved, repeated, shared and scaled to millions of rows without the sheet freezing.

This plan assumes **only basic Excel**. Every new idea is introduced in three layers:
1. **In plain words**: what it is and why anyone cares.
2. **In Excel terms**: the closest thing you already know.
3. **Going deeper**: the part that separates a top 1% data scientist from everyone else. Read it once now; it'll make more sense each time you come back.

!> Don't worry if the deeper sections feel hard in the first week. Understanding the plain-words layer is enough to move on. The tutor's "Explain it with Excel" button is there for exactly this.

## What a data scientist actually does
A data scientist uses data to help people make better decisions, and sometimes builds systems that make decisions automatically (a model that predicts which customers will cancel, or which transaction is fraud). The work has five muscles, and this plan trains all of them:

| Muscle | Plain words | Example |
|---|---|---|
| Framing | turn a vague question into a precise one | "Why are sales down?" → "Did repeat orders in Pune drop after the price change?" |
| Data | get trustworthy data out of databases | SQL query joining orders and customers |
| Method | choose the simplest technique that answers it | a comparison, a test, or a model |
| Communication | make someone understand and act | a chart titled with the finding, plus a recommendation |
| Delivery | make it run reliably for others | a dashboard or a model behind an app |

## In plain words: what is Python?
Python is a language for giving a computer step-by-step instructions. You write lines of text; Python runs them **from top to bottom**, one at a time. It's the most popular language in data science because it's readable and has free libraries for everything: tables (pandas), maths (NumPy), charts (matplotlib), machine learning (scikit-learn).

## In Excel terms
| Excel | Python | Example |
|---|---|---|
| a cell holding a value | a **variable** | `price = 250` |
| a cell's content type (number, text, TRUE/FALSE) | a **type** (int, float, str, bool) | `250`, `2.5`, `"Delhi"`, `True` |
| `=B2*C2` | an expression | `total = price * qty` |
| `=IF(B2>1000,"big","small")` | an **if** statement | `if amount > 1000:` |
| dragging a formula down a column | a **for loop** | `for amount in orders:` |
| `="Hello "&A2` | an **f-string** | `f"Hello {name}"` |
| `#VALUE!` error | an **error message** (traceback) | `TypeError` |

The biggest mindset change: in Excel you see every value all the time. In Python you see a value only when you ask for it with `print()`. In return you get instructions you can rerun on next month's data in one click, which is why companies move from spreadsheets to code.

## Reading an error message
Errors are normal. Experienced programmers see dozens a day. Python's error message (a **traceback**) tells you three things, and you read it **from the bottom up**:
- The last line: the **type** of error and a short explanation, e.g. `NameError: name 'totl' is not defined` (a typo).
- Above it: the **line number** where it happened.
- Above that: how the program got there.

Common first-week errors: `NameError` (a typo or a variable used before it's created), `SyntaxError` (a missing bracket, quote or colon), `IndentationError` (spaces at the start of a line are wrong), `TypeError` (mixing types, like adding text to a number: `"Total: " + 5`).

## Going deeper: names point to objects
In Excel a cell holds a value. In Python a variable is a **label stuck on an object**. Two labels can point at the same object:

$$ x = [1, 2, 3]
$$ y = x          # y is a second label on the SAME list
$$ y.append(4)    # x is now [1, 2, 3, 4] too

Objects that can change (lists, dictionaries, tables) are shared this way, so changing one "copy" changes both. Objects that can't change (numbers, text) are safe. This single idea explains a large share of confusing bugs you'll meet later in pandas.

## Going deeper: numbers aren't always exact
Computers store decimals in binary, and most decimals (like 0.1) can't be stored exactly. So `0.1 + 0.2` gives `0.30000000000000004`. Excel hides this by rounding what it displays; Python shows it. When comparing decimals, use a tolerance (`math.isclose`) and round only when presenting results. For money, systems often store whole paise as integers.

## Git and GitHub, in plain words
Git is **version history for a whole project**, like Google Docs' "See version history", but you decide when to save a version (a **commit**) and write a note saying what changed. GitHub is a website that stores your project online. Recruiters look at GitHub to see what you've actually built, so from Day 1 every project goes there.

The flow: edit files → `git add` (choose what goes into the snapshot) → `git commit -m "message"` (save the snapshot) → `git push` (upload to GitHub).

@video v:k9TUPpGqYTo|Strings: Working with Textual Data|Corey Schafer · Python for Beginners 2||Text values, f-strings and string methods, exactly what you used in today's first code.
@video v:DZwmZ8Usvnk|Conditionals and Booleans: If, Else and Elif|Corey Schafer · Python for Beginners 6||The if-statement, the Python version of Excel's IF().
@video v:6iF8Xb7Z3wQ|Loops and Iterations: For and While Loops|Corey Schafer · Python for Beginners 7||The for loop, the Python version of dragging a formula down a column.
@video v:hwP7WQkmECE|Git Explained in 100 Seconds|Fireship|2 min|What Git is and why every project uses it, in under two minutes.
@video v:khKv-8q7YmY|Integers and Floats: Working with Numeric Data|Corey Schafer · Python for Beginners 3||Numbers, arithmetic, // and %, and converting types.

## Check yourself
?! In your own words, what's a variable? Compare it to Excel.
> A name that refers to a value, so you can use the name instead of retyping the value, like a named cell in Excel. Unlike a cell, you only see its value when you print it.

?! What does `for amount in orders:` do, in Excel terms?
> It repeats the indented lines once for each value in the list, like dragging a formula down a column so it runs on every row.

?! You see `TypeError: can only concatenate str (not "int") to str`. What went wrong?
> You tried to join text and a number with `+`, like `"Total: " + 5`. Convert the number with `str(5)`, or use an f-string: `f"Total: {5}"`.

?! Why does `0.1 + 0.2 == 0.3` give False?
> Decimals are stored in binary and 0.1 can't be stored exactly, so the sum is 0.30000000000000004. Compare with a tolerance using `math.isclose`.

=== 2
@key list = ordered column of values; tuple = locked list; set = unique values; dict = a VLOOKUP table.
@key Looking something up in a set or dict is instant; in a list it checks every item.
@key A comprehension builds a new list in one line, like a formula column.
@key Counting with a dict solves a huge share of interview warm-ups.
## In plain words: containers for many values
Real data is never one value; it's many. Python has four built-in containers, and choosing the right one is your first design decision as a programmer:

| Container | Plain words | Excel comparison | Example |
|---|---|---|---|
| **list** `[ ]` | an ordered row of values you can change | one column of cells | `fares = [250, 180, 640]` |
| **tuple** `( )` | an ordered row you can't change | a locked row | `point = (28.6, 77.2)` |
| **set** `{ }` | unique values, no order | "Remove duplicates" on a column | `cities = {"Delhi", "Pune"}` |
| **dict** `{key: value}` | look up a value by a label | VLOOKUP table: key column → value column | `price = {"tea": 20, "coffee": 60}` |

## A dict is a VLOOKUP that never breaks
In Excel, `=VLOOKUP("coffee", A:B, 2, FALSE)` searches column A for "coffee" and returns the value beside it. A Python dict does the same thing with `price["coffee"]`, but instantly, even with millions of keys, and without range or column-number mistakes. You'll use dicts constantly: mapping city spellings to standard names, counting things, storing settings.

## Counting things: the most common pattern
"How many orders per city?" In Excel you'd use COUNTIF or a pivot table. In plain Python you walk through the data once and keep a tally in a dict: if the city is already a key, add one; otherwise start at one. `collections.Counter` does this in one line. This counting pattern solves a surprising number of interview questions.

## Comprehensions: a formula column in one line
`[f * 1.18 for f in fares]` builds a new list by applying a calculation to every item, like adding a new column with `=B2*1.18` and dragging it down. Add a condition to filter: `[f for f in fares if f > 200]` is like applying a filter and copying the visible cells.

## Going deeper: why the right container is faster
Checking whether something is in a list means looking at every item one by one, like scrolling a whole column. Checking a set or dict uses a **hash**: Python converts the key into a number that points directly to where it's stored, so it jumps straight there, like going to a cell by its address instead of scrolling.

We describe how work grows with data size using **Big-O notation**:

| Operation | list | set / dict |
|---|---|---|
| is x in it? | O(n): grows with size | O(1): constant time |
| add at the end | O(1) | O(1) |

$$ 1,000,000 checks against 100,000 items:
$$ list ≈ 10¹¹ comparisons (minutes)   set ≈ 10⁶ lookups (milliseconds)

Dict keys must be things that can't change (text, numbers, tuples), because the hash is computed from the key, and a changed key could never be found again.

@video v:W8KRzm-HUcc|Lists, Tuples and Sets|Corey Schafer · Python for Beginners 4|29 min|Every list method you'll use, plus when to choose a tuple or a set.
@video v:daefaLgNkw0|Dictionaries: Working with Key-Value Pairs|Corey Schafer · Python for Beginners 5|10 min|Think VLOOKUP while you watch.
@video v:3dt4OGnU5sM|Comprehensions: How they work and why you should use them|Corey Schafer||The one-line loops from today's lesson.
@video v:g2o22C3CRfU|Big-O Notation in 100 Seconds|Fireship|2 min|Why a set lookup beats a list scan, in two minutes.

## Check yourself
?! Which container would you use to store each city's GST rate so you can look it up by city name?
> A dict: city name as the key, rate as the value, like a VLOOKUP table.

?! How do you remove duplicate customer ids from a list?
> Convert it to a set: `set(ids)`. That's Python's "Remove duplicates". Use `list(set(ids))` if you need a list back; the order isn't preserved.

?! Why is checking `x in my_set` faster than `x in my_list`?
> A set uses hashing to jump straight to where x would be stored, in constant time. A list has to compare x with every item, so the time grows with the list's length.

=== 3
@key A function is your own reusable formula: inputs in, one result out.
@key assert is a check that stops the program when a number is wrong.
@key Functions can be passed to other functions, as with sorted(key=...).
@key Never use a list as a default argument; use None and create it inside.
## In plain words: a function is a reusable recipe
A function packages steps under a name so you can reuse them. You give it inputs, it gives back an output. You've used dozens already in Excel: `SUM`, `ROUND`, `VLOOKUP`. In Python you can **write your own**: `def gst(amount): return amount * 0.18`. Now `gst(500)` works anywhere, like a custom Excel formula you invented.

## In Excel terms
| Excel | Python |
|---|---|
| `=ROUND(A2, 1)` | `round(x, 1)`: a built-in function |
| a formula you wish Excel had | `def my_function(...):` you write it |
| the values inside brackets | **arguments** |
| the result shown in the cell | the **return** value |
| `=SORT(A2:B100, 2, -1)` sorting by a chosen column | `sorted(rows, key=..., reverse=True)` |

## Why professionals write so many functions
Not to save typing. A function **names an idea** ("clean the city column", "calculate revenue per km") and makes it **testable**: you can feed it a known input and check it returns the expected output. A data pipeline made of small tested functions can be rerun next month and give trustworthy numbers. A 300-line notebook that only runs top-to-bottom can't.

## Testing with assert
`assert gst(100) == 18` says "this must be true; stop and complain if it isn't". It's like adding a check cell in Excel that turns red when totals don't reconcile, except it stops the program, so wrong numbers never reach a report.

## Going deeper: functions as inputs
In Python a function is a value you can pass to another function. `sorted(rides, key=get_fare)` gives `sorted` a recipe for what to compare. A `lambda` is a tiny unnamed function written inline: `key=lambda r: r["fare"]`. This idea is everywhere in pandas (`df.apply`, `groupby().agg`), so it's worth understanding now.

## Going deeper: two classic traps
**Scope.** Variables created inside a function exist only inside it. Python looks up a name in this order: inside the function (**L**ocal), an outer function (**E**nclosing), the file (**G**lobal), then Python's built-ins (**B**uilt-in). If you name a variable `sum` or `list`, you hide the built-in function for the rest of your notebook.

**Mutable defaults.** A default value is created once, when the function is defined, not on every call:

$$ def add(item, bucket=[]):   # one list shared by every call!
$$     bucket.append(item); return bucket
$$ add(1) → [1]    add(2) → [1, 2]   ← surprise

Use `bucket=None` and create the list inside the function.

## Pure functions
A **pure** function depends only on its inputs and changes nothing outside itself. Same input, same output, always. Pure functions are easy to test and make results reproducible, which matters more than people think: if you can't reproduce last month's number, nobody trusts this month's.

@video v:9Os0o3wzS_I|Functions|Corey Schafer · Python for Beginners 8|22 min|Arguments, return values and defaults, slowly and clearly.
@video v:QVdf0LgmICw|Variable Scope: Understanding the LEGB rule|Corey Schafer||Exactly today's LEGB section, with live examples.
@video v:25ovCm9jKfA|Lambda Expressions and Anonymous Functions|Socratica||The tiny inline functions used with sorted() and pandas.

## Check yourself
?! Explain a function using an Excel example.
> Like `ROUND(A2, 1)`: you give it inputs (arguments) and get one result back. In Python you can define your own with `def`, then reuse it like a custom formula.

?! What does `sorted(rows, key=lambda r: r["fare"], reverse=True)` do?
> It sorts the rows by their fare, highest first, like Excel's Sort by the fare column, descending. The lambda tells `sorted` which value to compare.

?! What's wrong with `def f(x, acc=[])`?
> The default list is created once and shared across calls, so values pile up between calls. Use `acc=None` and create a new list inside the function.

=== 4
@key An object bundles data with actions; the dot (model.fit) calls an action.
@key Every scikit-learn model follows fit, then predict.
@key try/except is IFERROR, but catch only the error you expect.
@key CSV has no types; Parquet keeps them and is far smaller and faster.
## In plain words: objects bundle data with actions
An **object** is a thing that holds data and knows how to do things with it. You've used objects without knowing it: a pandas table "knows" how to sort itself (`df.sort_values(...)`), a machine learning model "knows" how to learn (`model.fit(...)`). A **class** is the blueprint; an object is one thing built from it.

In Excel terms: a class is like a template workbook with set columns and formulas; each object is one copy filled with its own data. The **dot** in `model.fit()` means "use this object's own action".

## Why you need this as a data scientist
You'll rarely write big class hierarchies, but you'll **use** objects every hour, and understanding them lets you read error messages and library documentation. Every scikit-learn model follows the same pattern, which you'll learn in Phase 2:
- `model = Model(settings)`: create it with settings only.
- `model.fit(X, y)`: learn from data. Learned values get names ending in `_`, like `coef_`.
- `model.predict(X)`: use what was learned.

That consistency is why you can swap one model for another with one line changed.

## Errors on purpose: try / except
Sometimes you expect something might fail, like a file that might be missing, or a row with "N/A" where a number should be. `try:` attempts it; `except ValueError:` says what to do if that specific problem happens. It's like Excel's `IFERROR`, but you choose **which** errors to catch.

!> Never catch every error blindly. Excel's IFERROR wrapped around everything hides real mistakes, and so does a bare `except:` in Python. Wrong numbers that look right are the worst outcome in analytics.

## Files: where data lives
| Format | Plain words | Opens in Excel? |
|---|---|---|
| CSV | plain text, values separated by commas | yes |
| Excel (.xlsx) | Excel's own format | yes; pandas reads it with `read_excel` |
| JSON | nested data, used by websites and APIs | not nicely |
| Parquet | compressed, typed, fast format for big data | no, but 5–10× smaller and faster |

## Going deeper: why types matter in files
A CSV has no types: everything is text until a program guesses. That's why a PIN code like 011001 loses its leading zero and dates come out as text. Excel does the same guessing. Professional pipelines fix types explicitly when loading, and store clean data as Parquet so the types are kept.

@video v:ZDa-Z5JzLYM|OOP Tutorial 1: Classes and Instances|Corey Schafer|15 min|Classes, objects and self in plain language.
@video v:vCLetdhswMg|Which Python @dataclass is best? Feat. Pydantic, NamedTuple, attrs|mCoding||Dataclasses compared with the alternatives. Watch after the classes video.
@video v:NIWwJbo-9_8|Using Try/Except Blocks for Error Handling|Corey Schafer|10 min|try, except, else and finally, with the right habits.
@video v:Uh2ebFW8OYM|File Objects: Reading and Writing to Files|Corey Schafer||Opening, reading and writing files with `with`.

## Check yourself
?! What does the dot in `df.sort_values("fare")` mean?
> Call the object's own action (method): this table sorts itself by the fare column.

?! What's the Python equivalent of Excel's IFERROR, and what's the risk?
> `try/except`. The risk is catching too much: if you catch every error, real bugs are hidden and you get silently wrong numbers. Catch only the specific error you expect.

?! Why did a PIN code like 011001 turn into 11001 after loading a CSV?
> CSVs store everything as text, and the loader guessed it was a number, dropping the leading zero. Tell the loader the column is text (`dtype={"pin": str}`).

=== 5
@key NumPy does maths on whole columns at once, 50–100× faster than loops.
@key axis=0 gives one answer per column; axis=1 one per row.
@key Filtering is a True/False mask: prices[prices > 500].
@key Broadcasting lets a column of means subtract from a whole table in one line.
## In plain words: NumPy does maths on whole columns at once
In Excel, to multiply a column by 1.18 you write the formula once and drag it down: the formula is applied to every cell. NumPy works the same way: `prices * 1.18` multiplies **every** value in the array at once. No loop needed. This is called **vectorisation**, and it's why Python can handle millions of rows that would freeze Excel.

## In Excel terms
| Excel | NumPy |
|---|---|
| a column or range of numbers | an **array** |
| `=B2*1.18` dragged down | `prices * 1.18` |
| `=AVERAGE(B2:B1000)` | `prices.mean()` |
| a block of cells (rows × columns) | a 2-D array, with a **shape** like (1000, 5) |
| Filter: show rows where price > 500 | `prices[prices > 500]` |
| `=COUNTIF(B:B, ">500")` | `(prices > 500).sum()` |

## The axis idea
For a table with rows and columns, you must say which direction to calculate. `axis=0` works **down the rows**, giving one answer per column (like putting `=AVERAGE()` at the bottom of each column). `axis=1` works **across the columns**, giving one answer per row (like an `=AVERAGE()` at the end of each row). Remember: the axis you name is the one that **disappears**.

$$ X.shape = (1000, 5)          1,000 rows, 5 columns
$$ X.mean(axis=0).shape = (5,)      one mean per column
$$ X.mean(axis=1).shape = (1000,)   one mean per row

## Going deeper: why NumPy is so fast
A Python list stores each number as a separate object scattered around memory. A NumPy array stores raw numbers of **one type**, side by side in one block of memory. The maths then runs in compiled C code that streams through that block, often handling several numbers per CPU instruction.

$$ Python loop over 1M numbers: ~100 ms
$$ NumPy on 1M numbers:         ~1 ms

pandas, scikit-learn and PyTorch all sit on this idea: Python for readable instructions, compiled code for the heavy maths.

## Going deeper: broadcasting
NumPy can combine arrays of different shapes by stretching the smaller one. Shapes are compared **from the right**; sizes must match or one must be 1.

$$ (1000, 5) − (5,)       OK: subtract each column's own mean
$$ (1000, 5) − (1000,)    ERROR: 5 vs 1000 don't match
$$ (1000, 5) − (1000, 1)  OK: subtract each row's own mean

Standardising data, `(X − X.mean(axis=0)) / X.std(axis=0)`, is broadcasting in one line, and you'll write it many times in machine learning.

## Going deeper: views vs copies
Slicing an array (`a[10:20]`) gives a **view**: a window onto the same memory. Changing the view changes the original. Use `.copy()` when you want an independent copy. Filtering with a condition (`a[a > 5]`) always makes a copy.

@video v:xECXZ3tyONo|Learn NumPy in 5 Minutes|Short overview|5 min|Arrays, shapes and vectorised maths at a glance.
@video v:GB9ByFAIAH4|Complete Python NumPy Tutorial|Keith Galli|58 min|Optional, longer: use it to revise masks, axis and reshaping.

## Check yourself
?! How would you count orders above ₹500 in NumPy? What's the Excel equivalent?
> `(orders > 500).sum()`. The comparison gives True/False for each value, and True counts as 1. Excel: `=COUNTIF(range, ">500")`.

?! `X` has shape (200, 3). What shape is `X.mean(axis=0)`?
> (3,): one mean per column, because the 200 rows are collapsed.

?! Why is NumPy much faster than a Python loop?
> Numbers sit together in one block of memory with one type, and the maths runs in compiled code instead of Python handling one value at a time.

=== 6
@key pandas is Excel inside Python: a DataFrame is a sheet, a Series is a column.
@key loc picks by name; iloc picks by position.
@key Run the 10-minute checklist on every new dataset before any analysis.
@key Ask why values are missing before filling them; add a "was missing" flag.
## In plain words: pandas is Excel inside Python
pandas gives Python **tables**, called DataFrames, with named columns and rows, just like a sheet. Everything you do in Excel (filter, sort, add a calculated column, remove duplicates, pivot) has a pandas command. The difference is that pandas handles millions of rows, and every step is written down, so you can rerun the whole analysis on new data in a second.

## In Excel terms
| Excel | pandas |
|---|---|
| a sheet | a **DataFrame** `df` |
| one column | a **Series** `df["fare"]` |
| row numbers on the left | the **index** |
| open a file | `pd.read_csv("file.csv")` / `pd.read_excel(...)` |
| look at the top rows | `df.head()` |
| number of rows and columns | `df.shape` |
| Filter on a column | `df[df["fare"] > 500]` |
| Sort | `df.sort_values("fare", ascending=False)` |
| new column `=C2/D2` | `df["per_km"] = df["fare"] / df["distance_km"]` |
| Remove duplicates | `df.drop_duplicates()` |
| empty cells | missing values, shown as `NaN` |
| `=COUNTBLANK(B:B)` | `df["fare"].isna().sum()` |

## loc and iloc
`df.loc[rows, columns]` picks by **name**: `df.loc[df["city"] == "Pune", "fare"]` means "fare column, Pune rows". `df.iloc[0:5, 0:2]` picks by **position**: first five rows, first two columns, like clicking cell ranges. Do selection and assignment in **one** `loc` call: `df.loc[mask, "fare"] = 0`.

## The first ten minutes with any dataset
Professionals run the same checks every time before any analysis: how many rows and columns, what type each column is, the first few rows, summary statistics, missing values per column, duplicate rows, how many unique values each text column has, and the date range. Ten minutes here saves days of wrong conclusions later.

## Going deeper: why missing data needs thought
Missing values aren't all the same. The reason they're missing decides what's safe to do:

| Type | Meaning | Example | Safe approach |
|---|---|---|---|
| MCAR | missing completely at random | a sensor randomly fails | dropping rows only loses data; no bias |
| MAR | depends on other columns you have | older users skip the income field | fill in using those related columns |
| MNAR | depends on the missing value itself | unhappy riders don't give ratings | dropping or averaging misleads; flag it |

!> Before filling in missing values, add a column saying "this was missing". The fact that something is missing is often very informative: missing ratings may signal unhappy customers.

## Going deeper: why loops are slow in pandas
Looping over rows (`iterrows`) makes pandas create an object for every row: 100–1,000× slower than a column operation. Whenever you're about to write a loop over rows, there's almost always a whole-column way, just as in Excel you'd write one formula and drag it, not edit each cell.

@video v:ZyhVh-qRZPA|Pandas Part 1: Getting Started, Installation and Loading Data|Corey Schafer||Loading a dataset and your first look at it.
@video v:zmdjNSmRXF4|Pandas Part 2: DataFrame and Series Basics, Selecting Rows and Columns|Corey Schafer||Series vs DataFrame and selecting data.
@video v:xvpNA7bC8cs|How do I select multiple rows and columns? (loc, iloc)|Data School · Kevin Markham||loc vs iloc, the most confusing part of pandas, made clear.
@video v:KdmPHEnPJPs|Pandas Part 9: Cleaning Data, Casting Datatypes and Handling Missing Values|Corey Schafer||Missing values and fixing column types.

## Check yourself
?! How do you show only Pune rides with fares above ₹300 in pandas?
> `df[(df["city"] == "Pune") & (df["fare"] > 300)]`. Each condition goes in its own brackets, joined with `&` for "and". It's the same as applying two filters in Excel.

?! What's the pandas equivalent of adding the column `=C2/D2` and dragging it down?
> `df["new"] = df["C"] / df["D"]`. One line applies it to every row.

?! A column has 30% missing values. What do you check before filling them in?
> Why they're missing: compare rows with and without values. If missingness relates to something important (like unhappy customers), filling with the average hides it. Add a "was missing" flag and choose a fill method that fits the reason.
