# trailing * = already made (Topic Tracker), ^ = turned down before
S=[]
def s(n,why,t): S.append((n,why,[x.strip() for x in t.strip().replace("\n"," ").split("|")]))
s("Start here: how data works","Know the field before you touch a tool","""What data really is|Rows, columns and tables|Structured vs unstructured data|Numbers, text, dates and categories|What a data analyst does all day|What a data scientist does all day|Data analyst vs data scientist vs data engineer*|The data science lifecycle, step by step|Turning a business problem into a data question|Metrics vs dimensions|KPIs every business tracks|Where company data comes from|CSV, Excel, JSON and Parquet files|What a database is*|What ETL means*|What good quality data looks like|Correlation is not causation|Descriptive, predictive and prescriptive analytics|How to read any chart in 10 seconds|Percentages, ratios and growth rates|Average vs median, in real life|How bias gets into data|Data privacy basics for beginners|Which tool to learn first: Excel, SQL or Python|Your first data project with no code""")
s("Excel basics","The tool every office already uses","""Excel screen tour: ribbon, cells and sheets|Excel data types and cell formats|Relative, absolute and mixed references|SUM, AVERAGE, MIN and MAX|COUNT, COUNTA and COUNTBLANK|IF function*|IFS and nested IF|AND, OR and NOT|SUMIF and COUNTIF|SUMIFS*|VLOOKUP*|HLOOKUP|INDEX MATCH^|XLOOKUP^|LEFT, RIGHT and MID|TRIM, CLEAN and SUBSTITUTE|TEXTJOIN and CONCAT|Date formulas: TODAY, EDATE and NETWORKDAYS|Sort and filter|Remove duplicates|Text to Columns|Flash Fill|Data validation and dropdowns*|Conditional formatting*|Excel errors and how to fix them*""")
s("Excel for analysis","From sheets to reports people use","""Excel Tables and structured references|Named ranges|Pivot tables*|Pivot charts|Calculated fields in a pivot|Slicers and timelines|Power Query*|Append vs merge in Power Query|Unpivot columns|Power Pivot*|Dashboards in Excel*|Choosing the right Excel chart|Combo charts and secondary axis|Sparklines|FILTER, SORT and UNIQUE|SEQUENCE and RANDARRAY|LET function|LAMBDA in Excel|What-If analysis and Goal Seek|Solver for real decisions|Forecast Sheet|Macros and VBA*|Protecting sheets and workbooks|Cleaning a messy sales sheet, start to finish|Copilot in Excel*""")
s("SQL basics","Ask a database your first questions","""What SQL is and where it runs|CREATE TABLE and data types|INSERT, UPDATE and DELETE|SELECT and FROM|WHERE conditions|AND, OR, IN and BETWEEN|LIKE and wildcards|ORDER BY and LIMIT|DISTINCT|Column and table aliases|COUNT, SUM, AVG, MIN and MAX|GROUP BY*|HAVING vs WHERE|NULL values^|COALESCE and NULLIF|CASE WHEN*|CAST and type conversion|String functions^|Date functions*|Math and rounding functions|Primary and foreign keys*|Constraints: UNIQUE, CHECK and DEFAULT|DELETE vs TRUNCATE vs DROP|Order of execution*|MySQL vs PostgreSQL vs SQL Server""")
s("SQL joins and logic","Bring many tables together","""INNER JOIN|LEFT JOIN|RIGHT and FULL OUTER JOIN|CROSS JOIN|Self join|Joining three or more tables|Anti join: finding what is missing|Why a join creates duplicate rows|UNION vs UNION ALL|INTERSECT and EXCEPT^|JOIN vs UNION^|Subqueries*|Correlated subqueries|EXISTS vs IN|ANY and ALL|CTEs with WITH*|Recursive CTEs|Views*|Materialized views|Temporary tables|Finding duplicate records|Second highest value, five ways|Conditional aggregation|Pivoting rows into columns|Reading an ER diagram""")
s("Advanced SQL","The part interviews test","""Window functions*|ROW_NUMBER|RANK vs DENSE_RANK|NTILE|LAG and LEAD|FIRST_VALUE and LAST_VALUE|Running totals|Moving averages|Window frames: ROWS vs RANGE|Top N rows per group|Gaps and islands|Cohort retention in SQL|Funnel analysis in SQL|Month-over-month growth in SQL|RFM segmentation in SQL|Sessionisation of user events|Indexes*|Reading an EXPLAIN plan|Making slow queries fast^|Partitioning big tables|Stored procedures*|Triggers^|Transactions and ACID^|Normalization vs denormalization^|JSON data inside SQL""")
s("Python basics","Write code from the first line","""Installing Python and running your first line|Jupyter Notebook^|Google Colab|Variables|Data types*|Type casting|Operators*|Input and print|f-strings|String indexing and slicing|String methods*|If, elif and else*|For loops*|While loops|break, continue and pass|range, enumerate and zip|Lists*|Tuples*|Sets*|Dictionaries*|Nested data structures|Functions*|Default, keyword and *args arguments|Return vs print|Reading Python error messages""")
s("Python, the next level","Write code other people can use","""List comprehensions*|Dictionary and set comprehensions|Lambda functions*|map, filter and reduce|Variable scope: local vs global|Mutable vs immutable^|Shallow copy vs deep copy|Error handling*|Reading and writing files^|Working with JSON^|Working with CSV files|Dates and times in Python^|Regular expressions*|Modules and packages|Virtual environments^|Iterators and generators^|Decorators*|Classes and objects*|Inheritance*|Dataclasses|Type hints|Debugging with breakpoints|Unit tests with pytest|Calling an API with requests*|Web scraping*""")
s("NumPy and pandas","Handle a million rows without fear","""NumPy arrays*|Array shape and reshape|Vectorisation vs loops|Broadcasting|Random numbers and seeds|Boolean masks|pandas Series|pandas DataFrame*|Reading CSV, Excel and SQL into pandas|head, info and describe|loc vs iloc|Filtering rows in pandas|Adding and changing columns|apply, map and vectorised methods|Sorting and ranking|GroupBy*|agg with many functions|Merge, join and concat|pivot_table in pandas|melt: wide to long|Working with dates in pandas|String columns with .str|Rolling and expanding windows|Method chaining|Making pandas faster and lighter""")
s("Data cleaning and EDA","Where most of the real work sits","""The data cleaning checklist*|Finding missing values|Drop, fill or flag missing data|Mean, median and model-based imputation|Removing duplicates safely|Fixing wrong data types|Cleaning messy text columns|Standardising dates|Fixing inconsistent categories|Finding outliers with IQR|Finding outliers with z-score|Keep, cap or remove an outlier|Data validation rules in code|What EDA is*|Univariate analysis|Bivariate analysis|Multivariate analysis|Distribution shapes and what they say|Correlation heatmaps|Crosstabs|Segmenting customers during EDA|Spotting data leakage early|Automated EDA reports|Writing insights, not observations|A full EDA on one dataset""")
s("Charts, Power BI and storytelling","Make people understand the number","""Which chart for which question|Bar chart vs column chart|Line charts done right|Histograms|Box plots|Scatter plots|Why pie charts fail|Matplotlib basics|Seaborn basics|Plotly interactive charts|Colour rules for charts|Misleading charts and how to spot them|Power BI Desktop tour*|Connecting data in Power BI|Star schema*|Relationships and cardinality|Calculated column vs measure|DAX basics*|CALCULATE and filter context|Time intelligence in DAX|Row-level security|Drill-through and tooltips|Tableau vs Power BI|Presenting data to a manager|One dashboard, from raw file to story""")
s("Statistics","The reasoning behind every model","""Population vs sample|Sampling methods|Mean, median and mode|Variance and standard deviation^|Range, IQR and percentiles|Skewness and kurtosis|Normal distribution|The 68-95-99.7 rule|Z-scores|Central limit theorem|Standard error|Confidence intervals|Hypothesis testing in plain words|Null vs alternative hypothesis|p-value|Type I and Type II errors|Statistical significance vs practical significance|One-sample and two-sample t-test|Paired t-test|Chi-square test|ANOVA|Pearson vs Spearman correlation|Covariance|Non-parametric tests|Which statistical test to use when""")
s("Probability and experiments","Make decisions when nothing is certain","""Probability rules^|Independent vs dependent events|Conditional probability|Bayes' theorem|Permutations and combinations|Random variables|Expected value|Bernoulli and binomial distribution|Poisson distribution|Uniform distribution|Exponential distribution|Law of large numbers|Monte Carlo simulation|Bootstrapping|Maximum likelihood|Bayesian vs frequentist thinking|A/B testing^|Choosing a sample size|Statistical power|Why peeking ruins an A/B test|Multiple testing problem|Simpson's paradox|Survivorship bias|Confounding variables|Causal inference for beginners""")
s("Maths for machine learning","Only the maths you will use","""Scalars, vectors and matrices|Vector addition and scaling|Dot product|Matrix multiplication|Transpose and inverse|Euclidean and Manhattan distance|Cosine similarity|Linear equations as a matrix|Eigenvalues and eigenvectors|Singular value decomposition|Functions and slopes|Derivatives in plain words|Partial derivatives|Chain rule|Gradient|Gradient descent|Learning rate|Local vs global minimum|Convex functions|Logarithms and why ML loves them|Exponentials and the sigmoid|Entropy|Cross-entropy|Cost functions|Regularisation maths: L1 and L2""")
s("Machine learning foundations","How a machine learns from examples","""What machine learning is*|Supervised vs unsupervised learning^|Regression vs classification|Features and labels|Train, validation and test split|The ML workflow in scikit-learn|Overfitting and underfitting^|Bias-variance trade-off|Cross-validation|Stratified sampling|Baseline models|Linear regression*|Multiple linear regression|Assumptions of linear regression|Polynomial regression|Ridge regression|Lasso regression|Elastic Net|Logistic regression^|Decision boundary|Multi-class classification|Parameters vs hyperparameters|Batch vs online learning|Parametric vs non-parametric models|Your first ML model, end to end""")
s("Machine learning algorithms","The models used at work","""K-nearest neighbours|Naive Bayes|Decision trees^|Gini impurity vs information gain|Tree pruning|Random forest|Bagging vs boosting|AdaBoost|Gradient boosting|XGBoost|LightGBM|CatBoost|Support vector machines|The kernel trick|Stacking and voting|K-means clustering^|Elbow method and silhouette score|Hierarchical clustering|DBSCAN|Principal component analysis|t-SNE and UMAP|Association rules and market baskets|Anomaly detection|Recommendation systems^|Reinforcement learning*""")
s("Features, metrics and time series","Turn an average model into a useful one","""Feature engineering^|One-hot vs label encoding|Target encoding|Scaling: standardise vs normalise|Binning and log transforms|Features from dates|Feature selection methods|Imbalanced data and SMOTE|Data leakage in ML|scikit-learn pipelines|Confusion matrix|Accuracy, precision and recall|F1 score|ROC curve and AUC|Precision-recall curve|MAE, MSE and RMSE|R-squared and adjusted R-squared|Grid search vs random search|Hyperparameter tuning with Optuna|Feature importance and SHAP|Trend, seasonality and noise|Stationarity|ARIMA|Forecasting with Prophet|Validating a time series model""")
s("Deep learning","Neural networks, layer by layer","""What deep learning is*|The perceptron|Neural network layers*|Activation functions|Forward pass|Backpropagation|Loss functions|SGD, Momentum and Adam|Epochs, batches and iterations|Vanishing and exploding gradients|Weight initialisation|Dropout|Batch normalisation|Early stopping|PyTorch tensors|Training loop in PyTorch|TensorFlow vs PyTorch|Convolutional neural networks|Pooling, padding and stride|Data augmentation|Transfer learning|Object detection|Recurrent neural networks|LSTM and GRU|Autoencoders and GANs""")
s("NLP, LLMs and AI agents","The skills everyone is asking about","""Text cleaning and tokenisation|Stemming vs lemmatisation|Bag of words and TF-IDF|Word embeddings^|Sentiment analysis^|Named entity recognition|Attention mechanism|Transformers^|BERT vs GPT|What an LLM is*|AI tokens*|Context window^|Temperature, top-k and top-p|Prompt engineering*|Vector databases^|Semantic search^|Chunking documents for RAG|RAG*|Fine-tuning vs RAG vs prompting|LoRA and QLoRA|Tool calling^|AI agents*|MCP*|LLM evaluation*|AI guardrails^""")
s("Ship it and get hired","From notebook to job-ready scientist","""Git and GitHub*|Command line for data people|Clean project folder structure|Notebook to Python script|Saving and loading a model|Serving a model with FastAPI|Building an app with Streamlit^|Docker for data science*|Experiment tracking with MLflow|CI/CD for ML|Data drift and model monitoring|Airflow and scheduled pipelines|Apache Spark and PySpark^|Data warehouse vs data lake^|Cloud basics for data scientists^|Responsible AI and fairness|Customer churn project|House price project|Fraud detection project|Sales forecasting project|RAG chatbot project|Portfolio that shows real work|Data science resume, line by line|ML case study interview|The full data scientist roadmap for 2027""")

H=[]
def h(n,t): H.append((n,[x.strip() for x in t.strip().split("\n")]))
h("Python programs","""120 Python Programs From Zero to Data Scientist
100 Python Programs Using Only Loops
100 Python String Programs, From Easy to Hard
100 Python List Programs for Daily Practice
100 Python Dictionary Programs for Real Data
100 Python Functions You Should Write Yourself Once
75 Python Programs Every Fresher Must Solve
60 Python Pattern Programs, Star to Pyramid
50 Python Number Programs Asked Again and Again
50 Python Programs to Work With Excel Files
50 Python Programs to Work With PDF Files
50 Python File Handling Programs for Office Work
50 Python Date and Time Programs
50 Python API Programs You Can Run Today
50 Python Mini Projects in Under 50 Lines
40 Python Regex Programs for Messy Text
40 Python Web Scraping Programs
40 Python Programs That Replace Excel Formulas
30 Python Programs to Clean Any Dataset
30 Python Programs for Data Structures
25 Python Programs to Finish This Weekend
20 Python Programs for Lists
20 Python Programs for Dictionaries
20 Python Programs for Strings
20 Python Programs for Functions
20 Python Programs for File Handling
20 Python Programs for Sets and Tuples
20 Python Programs for Error Handling
20 Python Programs for List Comprehensions
20 Python Programs for OOP
20 Python Programs for JSON
20 Python Programs for Emails and Reports
20 Python Programs for Bank and Billing Logic
20 Python Programs You Must Write Without Google
20 Python One-Liners That Replace 10 Lines
15 Python Programs That Explain All of OOP
10 Python Programs That Teach You All of Loops
If you've skipped these 50 Python function programs, your practice isn't real
Stop memorising 100 Python methods, these 25 are enough
Only 7 days for Python? Write these 35 programs""")
h("SQL queries","""120 SQL Queries From Zero to Data Scientist
120 SQL Queries for Sales Data
100 SQL JOIN Queries From Easy to Hard
100 SQL Window Function Queries
100 SQL Queries on One Single Database
75 SQL Queries for E-commerce Data
60 SQL Queries for HR Data
60 SQL Queries for Banking Data
50 SQL Queries for Food Delivery Data
50 SQL Queries for Data Cleaning
50 SQL Date Queries You Will Use at Work
50 SQL Subquery Problems, Solved
50 SQL CTE Queries for Real Reports
50 SQL CASE WHEN Queries
40 SQL Queries for Customer Analysis
40 SQL Queries for Marketing Data
40 SQL Queries for Hospital Data
30 SQL Queries a Manager Asks Every Monday
30 SQL Queries to Find Mistakes in Your Data
25 Wrong SQL Queries and Their Fixes
20 SQL Queries for GROUP BY
20 SQL Queries for LEFT JOIN
20 SQL Queries for Self Join
20 SQL Queries for Duplicates
20 SQL Queries for Ranking
20 SQL Queries for Running Totals
20 SQL Queries for LAG and LEAD
20 SQL Queries for Month-on-Month Growth
20 SQL Queries for Customer Retention
20 SQL Queries for Strings
20 SQL Queries for HAVING
20 SQL Queries for Top N Problems
20 Slow SQL Queries Made Fast
15 SQL Patterns Behind Most Interview Questions
12 SQL JOIN Problems That Fool Beginners
10 SQL Queries That Build a Full Sales Report
Stop memorising 100 SQL joins, these 12 are enough
SQL test in 24 hours? Practise these 30 queries
If I had 0 knowledge of SQL, I'd write these 20 queries first
If you've skipped these 50 SQL joins, your SQL practice isn't real""")
h("Excel and Power BI","""250+ Excel Formulas From Basic to Advanced
120 Excel Formulas for Office Work
100 Excel Practice Questions With Answers
75 Excel Date and Text Formulas
50 Excel Lookup Problems, Solved
50 Excel Pivot Table Tasks
50 DAX Measures for Real Dashboards
40 Power Query Steps That Clean Any File
30 Excel Charts and When to Use Each
25 Excel Reports Every Office Needs
20 Excel Formulas for Attendance and Leave
20 Excel Formulas for Sales Reports
20 Excel Formulas for Dates
20 Excel Formulas for Cleaning Text
20 Excel Lookup Formulas Beyond VLOOKUP
20 Excel IF Formulas for Real Decisions
20 DAX Formulas for Sales Dashboards
20 Power BI Visuals and When to Use Them
Stop memorising 100 DAX functions, these 15 are enough
Excel test in 2 hours? Practise these 20 formulas""")
h("pandas, cleaning and EDA","""120 pandas Exercises on One Sales File
100 NumPy Programs From Basic to Advanced
100 SQL Queries Rewritten in pandas
75 EDA Questions to Ask Any Dataset
50 pandas GroupBy Programs
50 pandas Merge and Join Programs
50 Missing Value Problems, Solved in Python
40 Python Programs for a Full EDA
30 pandas Mistakes and Their Fixes
30 Seaborn Charts With Code
20 pandas Programs for Dates
20 pandas Programs for Text Columns
20 pandas Programs for Filtering
20 Python Programs for Outliers
20 Matplotlib Charts for Any Report""")
h("Statistics and machine learning","""120 Machine Learning Questions From Basic to Advanced
100 Statistics Programs in Python
100 scikit-learn Programs for Practice
75 Probability Problems With Python Solutions
60 Statistics Questions With Simple Answers
50 Machine Learning Projects With Datasets
50 Feature Engineering Programs
50 Hypothesis Testing Problems, Solved
40 Data Science Case Studies to Practise
30 Machine Learning Algorithms With Code
25 Machine Learning Mistakes and Their Fixes
20 Python Programs for Regression
20 Python Programs for Classification
20 Python Programs for Clustering
20 Python Programs for Model Metrics
20 Python Programs for Time Series
20 Python Programs for A/B Tests
20 Statistics Formulas a Data Scientist Uses
15 Machine Learning Projects From Easy to Hard
If you want to become a data scientist, you need only these 40 topics""")
h("Deep learning, LLMs and AI","""100 AI Programs in Python for Beginners
100 LLM Questions From Basic to Advanced
75 Prompts for Data Analysts, Tested
50 PyTorch Programs for Beginners
50 NLP Programs in Python
50 LLM API Programs in Python
40 RAG Programs From Basic to Advanced
30 n8n Automations for Daily Work
30 AI Projects for Your Portfolio
20 Python Programs for RAG
20 Python Programs for AI Agents
20 Python Programs for Image Recognition
20 Python Programs for Chatbots
20 Prompts That Write Better SQL
20 AI Agents You Can Build This Month""")
