"""Built-in practice data for the 150-day plan. Everything is generated here, so nothing is downloaded.
Import what you need:  from dsdata import rides, churn, sales, ab_test, jobs, coupons, comp, docs, query
All data is synthetic (made up) but shaped like the real thing."""
import random as _random
import datetime as _dt
import sqlite3 as _sqlite3
import json as _json

# ---------------------------------------------------------------- SQL practice tables
_con = _sqlite3.connect(":memory:")


def _seed_sql():
    r = _random.Random(16)
    c = _con.cursor()
    c.executescript("""
    CREATE TABLE employees(id INTEGER PRIMARY KEY, name TEXT, dept TEXT, salary INTEGER, manager_id INTEGER, hire_date TEXT);
    CREATE TABLE users(user_id INTEGER PRIMARY KEY, signup_date TEXT, city TEXT);
    CREATE TABLE orders(order_id INTEGER PRIMARY KEY, user_id INTEGER, order_date TEXT, amount REAL, category TEXT);
    CREATE TABLE logins(user_id INTEGER, login_date TEXT);
    """)
    names = ["Aarav", "Diya", "Kabir", "Meera", "Rohan", "Isha", "Vihaan", "Anaya", "Arjun", "Saanvi",
             "Reyansh", "Kiara", "Advait", "Myra", "Dhruv", "Tara", "Ishaan", "Zara", "Arnav", "Riya"]
    depts = ["Data", "Engineering", "Marketing", "Finance"]
    for i, n in enumerate(names, 1):
        d = depts[(i - 1) % 4]
        mgr = None if i <= 4 else ((i - 1) % 4) + 1
        sal = (120000 if i <= 4 else 70000) + r.randrange(0, 120000, 1000)
        hd = _dt.date(2018, 1, 1) + _dt.timedelta(days=r.randrange(0, 2400))
        c.execute("INSERT INTO employees VALUES (?,?,?,?,?,?)", (i, n, d, sal, mgr, hd.isoformat()))
    c.execute("UPDATE employees SET salary = salary + 95000 WHERE id IN (7, 12, 18)")
    cities = ["Delhi", "Mumbai", "Bengaluru", "Pune", "Hyderabad"]
    cats = ["food", "grocery", "pharmacy", "electronics"]
    start = _dt.date(2026, 1, 1)
    oid = 1
    for u in range(1, 201):
        sd = start + _dt.timedelta(days=r.randrange(0, 150))
        c.execute("INSERT INTO users VALUES (?,?,?)", (u, sd.isoformat(), r.choice(cities)))
        d = sd
        for _ in range(r.randrange(1, 9)):
            if d > _dt.date(2026, 7, 31):
                break
            c.execute("INSERT INTO orders VALUES (?,?,?,?,?)",
                      (oid, u, d.isoformat(), round(r.gammavariate(2, 220), 2), r.choice(cats)))
            oid += 1
            d = d + _dt.timedelta(days=r.randrange(1, 40))
    for u in range(1, 31):
        d = _dt.date(2026, 3, 1) + _dt.timedelta(days=r.randrange(0, 10))
        for _ in range(r.randrange(3, 15)):
            c.execute("INSERT INTO logins VALUES (?,?)", (u, d.isoformat()))
            d = d + _dt.timedelta(days=1 if r.random() < 0.6 else r.randrange(2, 5))
    _con.commit()


_seed_sql()


def _run_sql(q):
    parts = [p for p in q.split(";") if p.strip()]
    if not parts:
        return _json.dumps({"cols": [], "rows": []})
    for p in parts[:-1]:
        _con.execute(p)
    cur = _con.execute(parts[-1])
    _con.commit()
    cols = [d[0] for d in cur.description] if cur.description else []
    rows = cur.fetchmany(500) if cols else []
    return _json.dumps({"cols": cols, "rows": rows})


def query(sql):
    """Run SQL on the practice tables (employees, users, orders, logins) and get a pandas DataFrame."""
    import pandas as pd
    return pd.read_sql_query(sql, _con)


# ---------------------------------------------------------------- Python datasets
def rides(n=3000, seed=7):
    """Messy city-rides data for Project 1: string dates, missing values, duplicates, typos, outliers."""
    import numpy as np, pandas as pd
    rng = np.random.default_rng(seed)
    cities = rng.choice(["Delhi", "Mumbai", "Bengaluru", "Pune", "Hyderabad"], n, p=[.28, .25, .22, .13, .12])
    start = pd.Timestamp("2026-01-01")
    ts = start + pd.to_timedelta(rng.integers(0, 180 * 24 * 60, n), unit="m")
    hour = ts.hour.values
    peak = ((hour >= 8) & (hour <= 10)) | ((hour >= 17) & (hour <= 20))
    km = np.round(rng.gamma(2.2, 3.2, n) + 0.5, 2)
    speed = np.where(peak, 14, 24) * rng.uniform(.7, 1.3, n)
    minutes = np.round(km / speed * 60 + rng.normal(4, 2, n).clip(0), 1)
    base = {"Delhi": 11, "Mumbai": 13, "Bengaluru": 14, "Pune": 11, "Hyderabad": 12}
    fare = np.round([40 + base[c] * k for c, k in zip(cities, km)] * np.where(peak, 1.25, 1.0) * rng.uniform(.95, 1.05, n), 2)
    rating = rng.choice([1, 2, 3, 4, 5], n, p=[.03, .05, .12, .35, .45]).astype(float)
    df = pd.DataFrame({
        "ride_id": np.arange(100001, 100001 + n),
        "pickup_time": ts.strftime("%Y-%m-%d %H:%M"),
        "city": cities, "distance_km": km, "duration_min": minutes, "fare_inr": fare,
        "payment": rng.choice(["upi", "cash", "card", "wallet"], n, p=[.55, .2, .15, .1]),
        "driver_rating": rating,
    })
    idx = rng.choice(n, int(n * .06), replace=False); df.loc[idx, "driver_rating"] = np.nan
    idx = rng.choice(n, int(n * .02), replace=False); df.loc[idx, "fare_inr"] = np.nan
    idx = rng.choice(n, 40, replace=False); df.loc[idx, "city"] = df.loc[idx, "city"].str.lower() + " "
    idx = rng.choice(n, 25, replace=False); df.loc[idx, "city"] = "Bangalore"
    idx = rng.choice(n, 12, replace=False); df.loc[idx, "distance_km"] = df.loc[idx, "distance_km"] * 40
    idx = rng.choice(n, 8, replace=False); df.loc[idx, "fare_inr"] = -df.loc[idx, "fare_inr"]
    idx = rng.choice(n, 30, replace=False); df.loc[idx, "payment"] = "UPI"
    df = pd.concat([df, df.sample(45, random_state=seed)], ignore_index=True)
    return df.sample(frac=1, random_state=seed).reset_index(drop=True)


def cities():
    """Small city reference table to join with rides(): population and metro flag."""
    import pandas as pd
    return pd.DataFrame({"city": ["Delhi", "Mumbai", "Bengaluru", "Pune", "Hyderabad", "Chennai"],
                         "population_m": [32.9, 21.3, 13.6, 7.3, 10.8, 11.8],
                         "has_metro": [True, True, True, True, True, True]})


def churn(n=6000, seed=11):
    """Telecom-style churn data (one row per customer). Target: churned (1/0).
    Also has monthly_charge so you can put churn in rupees."""
    import numpy as np, pandas as pd
    rng = np.random.default_rng(seed)
    tenure = rng.integers(1, 72, n)
    plan = rng.choice(["prepaid", "monthly", "annual"], n, p=[.35, .45, .2])
    charge = np.round(rng.normal(499, 160, n).clip(149, 1299), 0)
    calls = rng.poisson(1.2, n)
    data_gb = np.round(rng.gamma(2, 6, n), 1)
    age = rng.integers(18, 70, n)
    region = rng.choice(["north", "south", "east", "west"], n)
    autopay = rng.random(n) < .45
    late = rng.poisson(.4, n)
    logit = (-1.2 - .035 * tenure + .55 * calls + .45 * late - .9 * autopay
             + np.where(plan == "prepaid", .8, np.where(plan == "annual", -1.3, 0))
             + .0015 * (charge - 499) - .015 * data_gb + rng.normal(0, .4, n))
    p = 1 / (1 + np.exp(-logit))
    y = (rng.random(n) < p).astype(int)
    signup = pd.Timestamp("2026-07-01") - pd.to_timedelta(tenure * 30, unit="D")
    df = pd.DataFrame({"customer_id": np.arange(1, n + 1), "signup_date": signup.strftime("%Y-%m-%d"),
                       "tenure_months": tenure, "plan": plan, "monthly_charge": charge,
                       "support_calls_90d": calls, "late_payments_6m": late, "data_gb_month": data_gb,
                       "age": age, "region": region, "autopay": autopay, "churned": y})
    idx = rng.choice(n, int(n * .03), replace=False); df.loc[idx, "data_gb_month"] = np.nan
    return df


def sales(seed=3):
    """Two years of daily orders for one store: trend, weekly and yearly seasonality, festival spikes."""
    import numpy as np, pandas as pd
    rng = np.random.default_rng(seed)
    d = pd.date_range("2025-01-01", "2026-12-31", freq="D")
    t = np.arange(len(d))
    weekly = np.array([0, -4, -3, -2, 6, 18, 14])[d.dayofweek]
    yearly = 12 * np.sin(2 * np.pi * (d.dayofyear - 80) / 365.25)
    fest = np.zeros(len(d))
    for day in ["2025-10-20", "2025-03-14", "2025-08-15", "2026-11-08", "2026-03-04", "2026-08-15"]:
        k = np.where(d == pd.Timestamp(day))[0]
        if len(k):
            fest[max(0, k[0] - 3):k[0] + 1] += np.array([10, 18, 30, 45])[-(k[0] + 1 - max(0, k[0] - 3)):]
    y = 120 + .06 * t + weekly + yearly + fest + rng.normal(0, 6, len(d))
    return pd.DataFrame({"date": d, "orders": np.round(y).astype(int)})


def ab_test(n=20000, lift=0.004, seed=5):
    """A checkout experiment. group: control/variant. pre_spend: spend before the test (use it for CUPED).
    converted: bought during the test. revenue: spend during the test."""
    import numpy as np, pandas as pd
    rng = np.random.default_rng(seed)
    g = rng.choice(["control", "variant"], n)
    pre = np.round(rng.gamma(1.6, 380, n), 2)
    base = .045 + .00002 * (pre - pre.mean())
    conv = (rng.random(n) < base.clip(.005) + np.where(g == "variant", lift, 0)).astype(int)
    rev = np.round(np.where(conv == 1, .6 * pre + rng.gamma(2, 220, n), 0) * np.where(g == "variant", 1.03, 1), 2)
    device = rng.choice(["android", "ios", "web"], n, p=[.62, .23, .15])
    return pd.DataFrame({"user_id": np.arange(1, n + 1), "group": g, "device": device,
                         "pre_spend": pre, "converted": conv, "revenue": rev})


def jobs(n=4000, seed=9):
    """Observational data: did a job-training programme raise earnings? Training was NOT randomised:
    younger, lower-earning people joined more. True effect is about +1,800 per month."""
    import numpy as np, pandas as pd
    rng = np.random.default_rng(seed)
    age = rng.integers(20, 55, n)
    edu = rng.integers(8, 17, n)
    prev = np.round(rng.gamma(3, 4000, n) + 2000 * (edu - 8), 0)
    urban = rng.random(n) < .6
    lp = 1.5 - .05 * (age - 20) - .00006 * prev + .3 * urban
    t = (rng.random(n) < 1 / (1 + np.exp(-lp))).astype(int)
    earn = np.round(3000 + .8 * prev + 450 * (edu - 8) + 30 * (age - 20) + 900 * urban + 1800 * t + rng.normal(0, 2500, n), 0)
    return pd.DataFrame({"person_id": np.arange(1, n + 1), "age": age, "education_years": edu,
                         "prev_earnings": prev, "urban": urban, "trained": t, "earnings": earn})


def coupons(n=12000, seed=21):
    """A randomised coupon campaign for uplift modelling. treatment: got the coupon. purchased: bought within 14 days.
    Some customers buy anyway, some only with a coupon, some never."""
    import numpy as np, pandas as pd
    rng = np.random.default_rng(seed)
    recency = rng.integers(1, 365, n)
    freq = rng.poisson(4, n)
    spend = np.round(rng.gamma(2, 900, n), 0)
    app = rng.random(n) < .55
    t = (rng.random(n) < .5).astype(int)
    base = 1 / (1 + np.exp(-(-2.2 + .18 * freq - .004 * recency + .4 * app)))
    uplift = .12 * (recency > 120) * (freq < 4) + .03 * app - .02 * (freq > 7)
    p = (base + t * uplift).clip(0, 1)
    y = (rng.random(n) < p).astype(int)
    return pd.DataFrame({"customer_id": np.arange(1, n + 1), "days_since_last_order": recency,
                         "orders_last_year": freq, "spend_last_year": spend, "uses_app": app,
                         "treatment": t, "purchased": y})


class _Comp:
    """A mini Kaggle competition that runs offline. Predict whether a loan defaults.
    comp.train -> DataFrame with target 'default'. comp.test -> features only.
    comp.submit(probabilities) -> public and private ROC-AUC, like a real leaderboard."""

    def __init__(self, seed=33):
        import numpy as np, pandas as pd
        rng = np.random.default_rng(seed)
        n = 14000
        income = np.round(rng.lognormal(10.6, .5, n), 0)
        loan = np.round(rng.lognormal(12.2, .6, n), 0)
        emi_ratio = (loan / 36) / (income / 12)
        age = rng.integers(21, 65, n)
        score = np.round(rng.normal(710, 60, n).clip(300, 900), 0)
        emp_years = rng.integers(0, 30, n)
        purpose = rng.choice(["home", "car", "education", "personal", "business"], n, p=[.2, .25, .1, .3, .15])
        city_tier = rng.choice([1, 2, 3], n, p=[.45, .35, .2])
        prev_defaults = rng.poisson(.15, n)
        logit = (-6.0 + 2.2 * np.log1p(emi_ratio * 3) - .012 * (score - 710) + .9 * prev_defaults
                 - .03 * emp_years + np.where(purpose == "personal", .5, 0) + np.where(purpose == "business", .7, 0)
                 + .15 * (city_tier - 1) + .6 * ((age < 26) & (emi_ratio > .4)) + rng.normal(0, .5, n))
        y = (rng.random(n) < 1 / (1 + np.exp(-logit))).astype(int)
        df = pd.DataFrame({"id": np.arange(1, n + 1), "income": income, "loan_amount": loan, "age": age,
                           "credit_score": score, "employment_years": emp_years, "purpose": purpose,
                           "city_tier": city_tier, "previous_defaults": prev_defaults})
        idx = rng.choice(n, int(n * .04), replace=False); df.loc[idx, "employment_years"] = np.nan
        self.train = df.iloc[:9000].assign(default=y[:9000]).reset_index(drop=True)
        self.test = df.iloc[9000:].reset_index(drop=True)
        self._y = y[9000:]
        self._pub = rng.random(len(self._y)) < .3
        self.history = []

    def submit(self, proba, note=""):
        import numpy as np
        from sklearn.metrics import roc_auc_score
        p = np.asarray(proba, dtype=float)
        if p.shape[0] != len(self._y):
            raise ValueError(f"Need {len(self._y)} predictions, one per row of comp.test; got {p.shape[0]}")
        pub = roc_auc_score(self._y[self._pub], p[self._pub])
        priv = roc_auc_score(self._y[~self._pub], p[~self._pub])
        self.history.append((note, round(pub, 4), round(priv, 4)))
        print(f"Public leaderboard AUC: {pub:.4f}   (private, revealed at the end: {priv:.4f})")
        return pub


comp = _Comp()

_DOCS = [
    ("Refund policy", "Customers can request a full refund within 7 days of delivery if the item is unused and in its original packaging. Refunds go back to the original payment method within 5 to 7 working days. Perishable groceries can be refunded only if reported within 24 hours with a photo."),
    ("Delivery times", "Standard delivery takes 2 to 4 days in metro cities and 4 to 7 days elsewhere. Express delivery within 24 hours is available in Delhi, Mumbai, Bengaluru, Pune and Hyderabad for orders placed before 2 pm."),
    ("Membership plan", "The Plus membership costs 149 rupees a month or 1,199 rupees a year. Members get free delivery on all orders above 199 rupees, early access to sales, and 5% cashback on electronics."),
    ("Cancellation", "Orders can be cancelled free of charge until they are packed. After packing, a cancellation fee of 49 rupees applies. Express orders cannot be cancelled once dispatched."),
    ("Payment options", "We accept UPI, credit and debit cards, net banking, wallets and cash on delivery. Cash on delivery is not available for orders above 10,000 rupees. EMI is available on cards for orders above 3,000 rupees."),
    ("Damaged items", "If an item arrives damaged, report it within 48 hours with photos. We will send a replacement at no cost or issue a full refund, whichever the customer prefers."),
    ("Data privacy", "We store order history for 3 years for tax purposes. Customers can download or delete their personal data from the account settings page. We never sell customer data to third parties."),
    ("Seller onboarding", "New sellers need a GST number, a bank account and a PAN card. Verification takes 3 working days. Commission ranges from 5% for electronics to 15% for fashion."),
    ("Warranty", "Electronics carry the manufacturer's warranty, usually 1 year. Extended warranty of 1 or 2 more years can be bought at checkout for 8% of the item price per year."),
    ("Customer support hours", "Chat support is open 24 hours a day. Phone support runs from 8 am to 10 pm every day. Complaints are answered within 48 hours."),
    ("Exchange policy", "Clothing and footwear can be exchanged for a different size within 15 days. Exchanges are free once per order. Innerwear and personal care items cannot be exchanged."),
    ("Bulk orders", "Businesses ordering more than 50 units of one item get a 10% discount and a GST invoice. Bulk orders ship within 5 working days and need advance payment."),
]


def docs():
    """A small help-centre knowledge base (12 articles) for search and RAG practice. Returns a DataFrame."""
    import pandas as pd
    return pd.DataFrame(_DOCS, columns=["title", "text"])
