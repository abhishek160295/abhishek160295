import re,html,collections,sys,io
from PIL import ImageFont
import rank
from rank import O,base,hs
from data import S,H
from fb import F,B
f=ImageFont.truetype('ls.ttf',200)
W=lambda s:f.getlength(s)/200-0.02*len(s)
def fit(t):
    ws=re.sub(r'\s+',' ',t.upper()).split(' ');best=(0,[])
    for k in range(40,8,-1):
        fs=k/2   # % of card width
        L=[];cur=""
        for w in ws:
            n=(cur+" "+w).strip()
            if cur and W(n)*fs>89: L.append(cur);cur=w
            else: cur=n
        L.append(cur)
        if max(W(l) for l in L)*fs<=89 and len(L)*fs*0.95<=110: return fs,L
    raise SystemExit("no fit "+t)
CN="LLM|RAG|AI Agents|Python OOP|Git & GitHub|Python Loops|SQL Indexes|SQL Subqueries|Prompt Engineering|Python API|Machine Learning|Deep Learning|Excel Data Validation|Error Handling|LLM Evaluation|SQL Stored Procedures".split("|")
AI="NLP, LLMs and AI agents"
adj={"SQL INNER JOIN":70,"SQL LEFT JOIN":70,"SQL Joins":78,"Data Scientist Roadmap 2027":58,"Excel or SQL or Python: Learn This First":64,"A Day in the Life of a Data Analyst":42,"A Day in the Life of a Data Scientist":42,"First Data Project in Excel":56,"SQL for Absolute Beginners":68,"Excel for Absolute Beginners":68,"File Handling in Python":80,"Data Cleaning in Excel":80,"EDA Project in Python":80,"Sentiment Analysis in Python":76,"Handling Missing Data in Python":70,"Text Cleaning in Python":74,"Outlier Detection in Python":72,"Data Visualization":0,"JSON in Python":76,"Vector Databases":68,"Portfolio":0,"Excel Charts":70,"AI Guardrails":50,"Tool Calling":62}
T=[];seen=collections.Counter()
for i,(l,(st,_,t)) in enumerate(zip(F.split("\n"),S)):
    for c,x in zip(l.split("|"),t):
        a=x.strip("*^");s=O.get(a,base[i]);b=c.rstrip("+!")
        full=b if c[-1]=="!" else b+(" Complete Notes" if c[-1]=="+" else " Explained")
        s=adj.get(b,s)
        if re.search("Prediction in Python|Forecasting in Python|Detection in Python|Chatbot in Python",full): s+=5
        if x[-1]=="*":
            if b in CN: s,z=-1,"Made twice"
            elif c[-1]!="+": s,z=-1,"Already made"
            else: z="Part 2"; s-=0 if st==AI else 10
        elif x[-1]=="^": z="Passed before"
        elif b=="SQL Joins": z="Part 2"
        elif b in("Data Cleaning in Excel","Excel Charts","Python Variables","Missing Values in Python","Pandas Merge","KPIs"): z="Passed before"
        else: z="New"
        T.append([s,len(T)+1,full,st,z,a]);seen[full]+=1
swap={"50+ Python List Problems":"50+ Python Sorting and Searching Programs","50+ Python Dictionary Problems":"50+ Python Algorithm Programs","50+ Python String Problems":"50+ Python Text Processing Programs","50+ Python Function Problems":"50+ Python Recursion Programs","50+ Python Class Programs":"50+ Python Game Programs","75+ Python Function Exercises":"75+ Python Programs for Daily Life~","75+ SQL JOIN Exercises":"75+ SQL Queries for Cricket Data~","50+ SQL JOIN Problems":"50+ SQL Queries for School Data~","50+ Excel Date Formulas":"50+ Excel Time and Overtime Formulas","50+ Excel Text Cleaning Formulas":"50+ Excel GST and Invoice Formulas","50+ XLOOKUP and INDEX MATCH Formulas":"50+ Excel Dynamic Array Formulas","50+ ML Mini Projects":"50+ Decision Tree and Forest Programs","50+ Data Science Topics~":"150+ Data Science Terms~","50+ RAG Programs in Python~":"50+ PDF Chatbot Programs"}
R=[]
for l,(g,t) in zip(B.split("\n"),H):
    for c,x in zip(l.split("|"),t):
        c=swap.pop(c,c);full=c[:-1] if c[-1]=="~" else c+" From Basic to Advanced"
        R.append([hs(c.rstrip("~"),g)+(9 if "Data Science~" in c and "Programs" in c+"" or "Queries for Data Science" in c else 0)-(12 if "Question" in c or "Terms" in c else 0),len(R)+1,full,g,"New",x]);seen[full]+=1
assert not swap,swap
assert not [k for k,v in seen.items() if v>1],[k for k,v in seen.items() if v>1]
made=set(re.findall(r'"Topic":"([^"]+)"',"")) 
T.sort(key=lambda r:(-r[0],r[1]));R.sort(key=lambda r:(-r[0],r[1]))
TB=[(74,"Highest chance"),(64,"Strong"),(50,"Medium"),(0,"Low"),(-1,"Rest these: already made")]
HB=[(56,"Highest chance"),(48,"Strong"),(40,"Medium"),(-99,"Low")]
band=lambda s,Bn:next(n for m,n in Bn if s>=m)
e=html.escape
def view(rs,Bn):
    o="";k0={id(r):k for k,r in enumerate(rs,1)}
    for _,n in Bn:
        q=[r for r in rs if band(r[0],Bn)==n]
        o+=f"<section><h3>{n}</h3><p>{len(q)} covers</p><ol>"
        for r in q:
            fs,L=fit(r[2])
            o+=f'<li data-s="{r[4][0]}"><button class="c" aria-label="{e(r[2])}" data-t="{e(r[2])}" style="--f:{fs}"><span>{"<br>".join(map(e,L))}</span></button><i>{k0[id(r)]}. {e(r[3])}{"" if r[4]=="New" else " · <b>"+r[4]+"</b>"}</i></li>'
        o+="</ol></section>"
    return o
from ai import G,K,Z,Y
AT=[];AK=[];AZ=[];AY=[]
for n,l,to,lane in [(n,l,AT,'AI topic') for n,l in G]+[(n,l,AZ,'AI buzzword') for n,l in Z]+[(n,l,AY,'AI concept') for n,l in Y]:
    for x in l.split("|"):
        z="Part 2" if x[-1]=="*" else "Passed before" if x[-1]=="^" else "New"
        x=x.rstrip("*^");t=x.rstrip("+!")
        to.append([n,0,t+(" Complete Notes" if x[-1]=="+" else "" if x[-1]=="!" else " Explained"),lane,z,"AI list"])
for n,l in K:
    for x in l.split("|"): AK.append([n,0,x[:-1] if x[-1]=="~" else x+" From Basic to Advanced","AI big list","New","AI list"])
assert len(AT)==100 and len(AK)==50,(len(AT),len(AK))
assert len(AZ)==len(AY)==60,(len(AZ),len(AY))
al=[r[2].lower() for r in T+R+AT+AK+AZ+AY];dd=[k for k,v in collections.Counter(al).items() if v>1];assert not dd,dd
# covered.txt: one title per line, exactly as shown on the page
cov={x.strip().lower() for x in open('covered.txt') if x.strip()}
miss=cov-set(al);assert not miss,("not found",miss)
T,R,AT,AK,AZ,AY=[[r for r in q if r[2].lower() not in cov] for q in(T,R,AT,AK,AZ,AY)]
for i,r in enumerate(AT+AK+AZ+AY,1): r[1]=500+i
uniq=len(T)+len(R)+len(AT)+len(AK)+len(AZ)+len(AY)
# AI covers also sit in the main tabs, slotted into the same view bands
def mix(rs,sc):
    out=[]
    for n,(hi,lo) in sc.items():
        q=[r for r in rs if r[0]==n]
        out+=[[hi-(hi-lo)*i/max(len(q),1)]+r[1:] for i,r in enumerate(q)]
    return out
ts={"Highest chance":(84,74),"Strong":(73.9,64),"Medium":(63.9,50),"Low":(46,20)}
zs={**ts,"Highest chance":(78,74)}
ls={"Highest chance":(66,56),"Strong":(55.9,48),"Medium":(47.9,40),"Low":(38,25)}
T=sorted(T+mix(AT,ts)+mix(AZ,zs)+mix(AY,zs),key=lambda r:-r[0]);R=sorted(R+mix(AK,ls),key=lambda r:-r[0])
c=collections.Counter(r[4] for r in T)
def aiv():
    o=""
    for ti,rs in(("AI buzzwords",AZ),("AI concepts",AY),("AI topics",AT),("AI big lists",AK)):
        k=0
        for n in dict.fromkeys(r[0] for r in rs):
            q=[r for r in rs if r[0]==n];o+=f"<section><h3>{ti}: {n.lower()}</h3><p>{len(q)} covers</p><ol>"
            for r in q:
                k+=1;fs,L=fit(r[2])
                o+=f'<li data-s="{r[4][0]}"><button class="c" aria-label="{e(r[2])}" data-t="{e(r[2])}" style="--f:{fs}"><span>{"<br>".join(map(e,L))}</span></button><i>{k}. {r[3]}{"" if r[4]=="New" else " · <b>"+r[4]+"</b>"}</i></li>'
            o+="</ol></section>"
    return o
print(c,collections.Counter(r[4] for r in AT))
p=open('fbtpl.html').read()
for k,v in {"@C@":aiv(),"@N@":uniq,"@NT@":len(T),"@NB@":len(R),"@NC@":len(AT)+len(AK)+len(AZ)+len(AY),"@A@":view(T,TB),"@B@":view(R,HB),"@NEW@":c["New"],"@P2@":c["Part 2"],"@PASS@":c["Passed before"],"@MADE@":c["Made twice"]+c["Already made"]}.items(): p=p.replace(k,str(v))
open('index.html','w').write(p)
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment
from openpyxl.worksheet.datavalidation import DataValidation
wb=Workbook()
for ws,nm,rs,Bn in((wb.active,"Facebook topics",T,TB),(wb.create_sheet(),"Facebook big lists",R,HB),(wb.create_sheet(),"AI topics",AT,None),(wb.create_sheet(),"AI big lists",AK,None),(wb.create_sheet(),"AI buzzwords",AZ,None),(wb.create_sheet(),"AI concepts",AY,None)):
    ws.title=nm;ws.append(["Rank","Facebook cover title","Status","Expected views","Lane","Learning order","Topic it came from","Post date"])
    for k,r in enumerate(rs,1): ws.append([k,r[2].upper(),r[4],band(r[0],Bn) if Bn else r[0],r[3],r[1],r[5],""])
    for q in ws[1]: q.font=Font(bold=True,color="FFFFFF");q.fill=PatternFill("solid",fgColor="000000")
    for a,w in zip("ABCDEFGH",[7,62,16,24,32,15,52,13]): ws.column_dimensions[a].width=w
    for r in ws.iter_rows(min_row=2):
        for q in r:q.alignment=Alignment(wrap_text=True,vertical="top")
    ws.freeze_panes="C2";ws.auto_filter.ref=ws.dimensions
    dv=DataValidation(type="list",formula1='"New,Part 2,Passed before,Already made,Made twice,Picked,Posted"');ws.add_data_validation(dv);dv.add(f"C2:C{ws.max_row}")
wb.save(sys.argv[1])
o=[]
for ws in wb:
    o.append(ws.title.upper()+"\n");p=None
    for r in ws.iter_rows(min_row=2,values_only=True):
        if r[3]!=p: p=r[3];o.append(f"\n{p}")
        o.append(f"{r[0]}. {r[1]}"+("" if r[2]=="New" else f"  ({r[2]})"))
    o.append("\n")
open('../Facebook_Titles.txt','w').write("\n".join(o))
print(uniq,"left; main",len(T),"lists",len(R));print([(r[2],r[4]) for r in T if r[4]=="New"][:15])
