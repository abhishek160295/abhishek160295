import re
from data import S,H
base=[36,60,55,54,57,49,57,42,46,50,40,24,17,12,33,28,21,23,46,34]
# hand scores where the page has a real result or a clear pull
O={}
def o(sc,t):
    for x in t.split("|"): O[x.strip()]=sc
o(99,"RAG");o(98,"What an LLM is");o(95,"AI agents");o(94,"Pivot tables")
o(92,"Classes and objects");o(90,"Git and GitHub");o(89,"The data cleaning checklist");o(88,"For loops");o(87,"Indexes")
o(86,"Subqueries");o(85,"What machine learning is");o(84,"VLOOKUP");o(83,"INNER JOIN|Calling an API with requests")
o(82,"XLOOKUP|Finding duplicate records");o(81,"Which tool to learn first: Excel, SQL or Python|LEFT JOIN");o(80,"Dictionaries|Functions|Web scraping|Joining three or more tables")
o(79,"The full data scientist roadmap for 2027|Dashboards in Excel|IF function");o(78,"INDEX MATCH|What SQL is and where it runs|Lists|Second highest value, five ways")
o(77,"Remove duplicates|Prompt engineering|A full EDA on one dataset|RAG chatbot project");o(76,"SUMIFS|Primary and foreign keys|Reading and writing files|Finding missing values")
o(75,"Power Query|JOIN vs UNION|UNION vs UNION ALL|Why a join creates duplicate rows|Python error messages|While loops");o(74,"Macros and VBA|SUMIF and COUNTIF|Date functions|If, elif and else|What a data analyst does all day")
o(73,"Cleaning a messy sales sheet, start to finish|Window functions|Data analyst vs data scientist vs data engineer|Making slow queries fast|Linear regression|Variables")
o(72,"DELETE vs TRUNCATE vs DROP|WHERE conditions|Self join|Reading CSV, Excel and SQL into pandas|What EDA is|Your first ML model, end to end");o(71,"Copilot in Excel|CTEs with WITH|f-strings|Sets|String indexing and slicing")
o(70,"FILTER, SORT and UNIQUE|HAVING vs WHERE|Data validation and dropdowns|Conditional formatting|Excel errors and how to fix them|Cleaning messy text columns|Working with JSON|What deep learning is")
o(69,"SELECT and FROM|Error handling|pandas DataFrame|One dashboard, from raw file to story|Data types|What-If analysis and Goal Seek|What a data scientist does all day");o(68,"MCP|Merge, join and concat|ROW_NUMBER|RANK vs DENSE_RANK|Relative, absolute and mixed references|Row-level security")
O["Row-level security"]=30
o(67,"Top N rows per group|Running totals|CASE WHEN|Working with CSV files|Removing duplicates safely|range, enumerate and zip|List comprehensions|Tuples|Fine-tuning vs RAG vs prompting")
o(66,"Neural network layers|Sales forecasting project|Customer churn project|Your first data project with no code|Building an app with Streamlit|Which chart for which question|Forecast Sheet|GROUP BY")
o(65,"LAG and LEAD|Month-over-month growth in SQL|EXISTS vs IN|Finding outliers with IQR|Sentiment analysis|Fraud detection project|Working with dates in pandas|Supervised vs unsupervised learning")
o(64,"Python data types|MySQL vs PostgreSQL vs SQL Server|AI tokens|Vector databases|House price project|Portfolio that shows real work|Power BI Desktop tour|GroupBy|Tool calling|Nested data structures")
o(62,"Overfitting and underfitting|Transformers|Convolutional neural networks|Views|String methods|Data science resume, line by line|Reading Python error messages|Installing Python and running your first line|Google Colab")
o(58,"Context window|DAX basics|Dates and times in Python|BERT vs GPT|Matplotlib basics|Customer segmentation|The data science lifecycle, step by step|What a database is|LLM evaluation|Docker for data science|A/B testing")
o(55,"Decision trees|Random forest|K-means clustering|Confusion matrix|Bar chart vs column chart|Misleading charts and how to spot them|Average vs median, in real life|Tableau vs Power BI|Presenting data to a manager|Logistic regression")
o(48,"Feature engineering|Regression vs classification|p-value|Correlation is not causation|Which statistical test to use when|Mean, median and mode|Recommendation systems|Reinforcement learning|Normal distribution|XGBoost|Object detection|Bayes' theorem|Gradient descent|PyTorch tensors")
o(44,"Hypothesis testing in plain words|Variance and standard deviation|Train, validation and test split|Backpropagation|Activation functions|Accuracy, precision and recall|Forecasting with Prophet|LSTM and GRU|Transfer learning|Order of execution|Operators")
o(38,"Regular expressions|Lambda functions|Inheritance|Decorators|Materialized views|NULL values|Normalization vs denormalization|Triggers|Transactions and ACID|Recursive CTEs|Window frames: ROWS vs RANGE|Gaps and islands|Virtual environments|Iterators and generators|Partitioning big tables|JSON data inside SQL|Constraints: UNIQUE, CHECK and DEFAULT|HLOOKUP|Calculated fields in a pivot|LAMBDA in Excel|LET function|SEQUENCE and RANDARRAY|Power Pivot|Stemming vs lemmatisation|LoRA and QLoRA|Attention mechanism|Text cleaning and tokenisation|Bag of words and TF-IDF|Word embeddings|Named entity recognition|Type hints|Dataclasses|Unit tests with pytest|ANY and ALL|Sessionisation of user events|Temperature, top-k and top-p|Stored procedures|NTILE")
names={x.strip("*^") for _,_,t in S for x in t}
print("unused overrides:",sorted(set(O)-names))
T=[];n=0
for i,(st,_,t) in enumerate(S):
    for x in t:
        n+=1;a=x.strip("*^");f={"*":"Already made","^":"Passed before"}.get(x[-1],"New")
        T.append((O.get(a,base[i]),n,a,st,f))
T.sort(key=lambda r:(-r[0],r[1]))
L=[("SQL",30),("Python",29),("Excel",23),("pandas",20),("LLM|RAG|AI |n8n|Prompt|Chatbot",22),("Machine|scikit|PyTorch|NLP|Data Science|Image",16),("DAX|Power",13),("Statistic|Probab|Hypoth|NumPy|A/B|Metrics|Time Series|Clustering|Regression|Classification",5)]
def hs(x,g):
    k=int(re.search(r"\d+",x.replace("24 hours","").replace("2 hours","").replace("7 days","").replace("0 knowledge",""))[0])
    if re.match("Stop",x): k=100
    v=next((w for p,w in L if re.search(p,x)),12)
    if g.startswith(("Stat","Deep","pandas")) and re.search("Python Programs",x): v=min(v,17 if g[0]!="D" else 24)
    if re.search("Statistic|Probab|Hypoth|A/B|Metrics|Time Series|Clustering",x): v=5
    if "DAX" in x: v=13
    v+= 45 if k>=200 else 42 if k>=120 else 38 if k>=100 else 31 if k>=75 else 25 if k>=50 else 19 if k>=30 else 13 if k>=20 else 9
    if re.match("Stop",x): v+=1
    if re.search("skipped|0 knowledge|Only 7 days|in 24 hours|in 2 hours|need only these",x): v+=14
    if "Zero to Data Scientist" in x or "Basic to Advanced" in x: v+=9
    if re.search("Sales|Office|Excel Files|Clean|E-commerce|One Single|Easy to Hard|One Sales|Loops|List|Duplicates|AI Agents|Customer|Date|Replace|Without Google|n8n|Mini Projects",x): v+=5
    if re.search("Regex|Pattern|Hospital|Sets and|Comprehens|Questions|Feature|HAVING|CTE|Fool|Error Handling",x): v-=5
    if g.startswith("SQL") and "Functions" in x: v-=2
    return v
R=[];n=0
for g,t in H:
    for x in t: n+=1;R.append((hs(x,g),n,x,g,"New"))
R.sort(key=lambda r:(-r[0],r[1]))
if __name__=="__main__":
    for r in R: print(r[0],r[2])
    print("----");print(" | ".join(f"{r[0]} {r[2]}" for r in T[:200]))
