# 05 — CPU (Process) Scheduling

> Day 3, Day 5, Day 10, Day 12 ke topics + interview topics 14, 33. Diagrams: [diagrams.md](diagrams.md)

---

## 1. CPU scheduling kyun?

Jab kai processes ready hote hain, to **short-term scheduler** ko decide karna padta hai ki **next CPU kisko milega**. Achha choice CPU ko busy rakhta hai aur users ko khush.

**Scheduling kab hoti hai?**
1. Running → Waiting (I/O request) — non-preemptive point
2. Running → Ready (interrupt / time slice) — preemptive point
3. Waiting → Ready (I/O done) — preemptive point
4. Process terminate hota hai — non-preemptive point

---

## 2. Process scheduling ke goals (criteria)

| Criterion | Matlab | Chahiye |
|---|---|---|
| **CPU utilization** | CPU kitne % time busy hai | Maximize |
| **Throughput** | Per unit time kitne processes complete hue | Maximize |
| **Turnaround time** | Submission se completion tak ka time | Minimize |
| **Waiting time** | Ready queue mein bitaya gaya time | Minimize |
| **Response time** | Submission se **pehle** response tak ka time | Minimize |
| **Fairness** | Har process ko fair share mile; koi starvation nahi | Ensure |

---

## 3. Important terms (numericals ke liye zaroor aane chahiye)

| Term | Matlab | Formula |
|---|---|---|
| **Arrival Time (AT)** | Woh time jab process ready queue mein enter karta hai | given |
| **Burst Time (BT)** / Execution time | Process ko total kitna CPU time chahiye | given |
| **Completion Time (CT)** | Woh time jab process apna execution finish karta hai | Gantt chart se |
| **Turnaround Time (TAT)** | Arrival se completion tak ka total time | **TAT = CT − AT** |
| **Waiting Time (WT)** | Ready queue mein wait karte hue bitaya total time | **WT = TAT − BT** |
| **Response Time (RT)** | Arrival se lekar pehli baar CPU milne tak ka time | **RT = first start − AT** |

### Gantt chart
**Gantt chart** ek horizontal bar chart hai jo dikhata hai ki **har time interval mein CPU par kaunsa process chal raha hai**. Ise use karne ke steps:
1. 0 se start karke timeline draw karo.
2. Algorithm ko follow karte hue, har process ka block uske start aur end time ke saath lagao.
3. Agar CPU ke paas chalane ko kuch nahi hai, to **idle** mark karo.
4. Har process ka **CT** uske last block ke end se padho, phir TAT, WT calculate karo.

---

## 4. Neeche use hone wala common example

| Process | AT | BT | Priority (lower = higher) |
|---|---|---|---|
| P1 | 0 | 5 | 3 |
| P2 | 1 | 3 | 2 |
| P3 | 2 | 8 | 1 |
| P4 | 3 | 6 | 4 |

---

## 5. FCFS — First Come First Serve (non-preemptive)

- Jo process **pehle aata hai use CPU pehle milta hai** (FIFO queue).
- **Pros:** sabse simple, koi starvation nahi.
- **Cons:** **Convoy effect** — chhote processes ek lambe process ke peeche wait karte hain → high average waiting time. Time-sharing ke liye achha nahi.

```
| P1 | P2 |    P3    |   P4   |
0    5    8          16       22
```
| P | AT | BT | CT | TAT | WT |
|---|---|---|---|---|---|
| P1 | 0 | 5 | 5 | 5 | 0 |
| P2 | 1 | 3 | 8 | 7 | 4 |
| P3 | 2 | 8 | 16 | 14 | 6 |
| P4 | 3 | 6 | 22 | 19 | 13 |
| **Avg** | | | | **11.25** | **5.75** |

---

## 6. SJF — Shortest Job First (non-preemptive)

- **Arrive ho chuke** processes mein se, jiska **burst time sabse chhota** ho use pick karo. Ek baar start hua to completion tak chalta hai.
- **Pros:** **optimal** — minimum average waiting time deta hai (non-preemptive mein).
- **Cons:** burst time pata hona chahiye/predict karna padta hai (exponential averaging: `τn+1 = α·tn + (1−α)·τn`); lambe jobs ki **starvation**.

t=0 par sirf P1 hai → 0–5 chalta hai. t=5 par ready: P2(3), P3(8), P4(6) → P2, phir P4, phir P3.
```
| P1 | P2 |   P4   |    P3    |
0    5    8        14         22
```
| P | CT | TAT | WT |
|---|---|---|---|
| P1 | 5 | 5 | 0 |
| P2 | 8 | 7 | 4 |
| P3 | 22 | 20 | 12 |
| P4 | 14 | 11 | 5 |
| **Avg** | | **10.75** | **5.25** |

---

## 7. SRTF — Shortest Remaining Time First (preemptive SJF)

- Jab naya process aata hai, uske burst ko running process ke **remaining time** se compare karo. Agar chhota hai → **preempt**.
- **Pros:** overall minimum average waiting time.
- **Cons:** lambe jobs ki starvation, bahut saare context switches, burst prediction chahiye.

t=0 P1 (rem 5). t=1 P2 (3) < P1 rem 4 → preempt, P2 1–4 chalta hai. t=4: P1(4), P3(8), P4(6) → P1 4–8 → P4 8–14 → P3 14–22.
```
|P1| P2  | P1  |   P4   |    P3    |
0  1     4     8        14         22
```
| P | CT | TAT | WT |
|---|---|---|---|
| P1 | 8 | 8 | 3 |
| P2 | 4 | 3 | 0 |
| P3 | 22 | 20 | 12 |
| P4 | 14 | 11 | 5 |
| **Avg** | | **10.5** | **5.0** |

---

## 8. Priority Scheduling

- Har process ki ek **priority** hoti hai; CPU **highest priority** wale ko milta hai (yahan, lower number = higher priority).
- **Non-preemptive** ya **preemptive** dono ho sakta hai.
- **Problem:** low-priority processes ki **Starvation** (indefinite blocking).
- **Solution:** **Aging** — jo processes lambe time se wait kar rahe hain unki priority dheere-dheere badhao.

### Non-preemptive priority
t=0 sirf P1 → 0–5. 5 par: P3(1), P2(2), P4(4) → P3, P2, P4.
```
| P1 |    P3    | P2 |   P4   |
0    5          13   16       22
```
| P | CT | TAT | WT |
|---|---|---|---|
| P1 | 5 | 5 | 0 |
| P2 | 16 | 15 | 12 |
| P3 | 13 | 11 | 3 |
| P4 | 22 | 19 | 13 |
| **Avg** | | **12.5** | **7.0** |

### Preemptive priority
t=0 P1. t=1 P2(2) P1(3) ko beat karta hai → P2. t=2 P3(1) P2 ko beat karta hai → P3 2–10 chalta hai. t=10: P2(2, rem 2), P1(3, rem 4), P4(4) → P2 10–12, P1 12–16, P4 16–22.
```
|P1|P2|    P3    |P2 | P1  |   P4   |
0  1  2          10  12    16       22
```
| P | CT | TAT | WT |
|---|---|---|---|
| P1 | 16 | 16 | 11 |
| P2 | 12 | 11 | 8 |
| P3 | 10 | 8 | 0 |
| P4 | 22 | 19 | 13 |
| **Avg** | | **13.5** | **8.0** |

---

## 9. Round Robin (RR) — preemptive

- Har process ko ek fixed **time quantum (q)** milta hai. Agar q mein finish nahi hua, to preempt karke **ready queue ke end** mein daal diya jata hai.
- **Time-sharing** ke liye design kiya gaya; achha **response time**; **koi starvation nahi**.
- **q ka choice:** bahut bada → FCFS jaisa behave karta hai; bahut chhota → bahut zyada context switches (overhead). Rule of thumb: ~80% CPU bursts q se chhote hone chahiye.
- Convention: naya arrive hua process preempted process ke re-enter karne se **pehle** queue mein add hota hai.

**q = 2**
```
|P1 |P2 |P3 |P1 |P4 |P2|P3 |P1|P4 |P3 |P4 |P3 |
0   2   4   6   8   10 11  13 14  16  18  20  22
```
Queue trace: [P1] → [P2,P3,P1] → [P3,P1,P4,P2] → [P1,P4,P2,P3] → [P4,P2,P3,P1] → [P2,P3,P1,P4] → …

| P | CT | TAT | WT |
|---|---|---|---|
| P1 | 14 | 14 | 9 |
| P2 | 11 | 10 | 7 |
| P3 | 22 | 20 | 12 |
| P4 | 20 | 17 | 11 |
| **Avg** | | **15.25** | **9.75** |

(SJF se zyada averages, lekin har process ko CPU jaldi mila — behtar **response time**.)

---

## 10. Multilevel Queue (MLQ) Scheduling

- Ready queue ko process type ke basis par **kai alag-alag queues** mein divide kiya jata hai, har ek ka **apna algorithm** hota hai:
  1. **System processes** — highest priority
  2. **Interactive processes** (foreground) — jaise RR
  3. **Interactive editing processes**
  4. **Batch processes** (background) — jaise FCFS
  5. **Student processes** — lowest
- Ek process ko ek queue mein **permanently assign** kiya jata hai.
- **Queues ke beech** scheduling: fixed priority (lower queue tabhi chalti hai jab upper queues khaali hon → **starvation** possible) ya **time slicing** (jaise 80% foreground ko, 20% background ko).

### Multilevel Feedback Queue (MLFQ)
- MLQ jaisa hi, lekin processes **queues ke beech move kar sakte hain**.
- Naya process top queue (chhota quantum) mein start hota hai. Agar woh apna poora quantum use karta hai → **neeche** move hota hai (woh CPU-bound hai). Agar lower queue mein bahut lamba wait karta hai → **upar** move hota hai (**aging** → starvation rokta hai).
- Sabse flexible aur general; real OSs dwara (variants mein) use hota hai.

---

## 11. Starvation

- **Starvation (indefinite blocking):** ek ready process **indefinitely wait karta rehta hai** kyunki dusre processes hamesha usse pehle choose ho jaate hain.
- **Kahan hota hai:** Priority scheduling, SJF/SRTF (lambe jobs), fixed priority wala MLQ.
- **Kahan nahi hota:** FCFS, Round Robin.
- **Solution — Aging:** process jitna lamba wait kare, uski priority utni badhao (jaise har 15 min mein +1 priority).

| Starvation | Deadlock |
|---|---|
| Process **indefinitely** wait karta hai lekin aakhir mein chal sakta hai | Processes **hamesha ke liye** wait karte hain — koi aage nahi badh sakta |
| Dusre progress karte rehte hain | Saare involved processes stuck hain |
| Cause: unfair scheduling/priority | Cause: resources par circular wait |
| Fix: aging | Fix: prevention, avoidance, detection & recovery |

---

## 12. Algorithm comparison

| Algorithm | Preemptive? | Starvation? | Best for | Note |
|---|---|---|---|---|
| FCFS | No | No | Batch | Convoy effect |
| SJF | No | Yes | Known bursts wale batch | Optimal avg WT (non-preemptive) |
| SRTF | Yes | Yes | — | Overall optimal avg WT |
| Priority | Both | Yes | Real-time/important tasks | Aging use karo |
| Round Robin | Yes | No | Time-sharing | Quantum par depend karta hai |
| MLQ | Both | Yes | Mixed workloads | Fixed queues |
| MLFQ | Yes | No (aging ke saath) | General-purpose OS | Sabse complex |

---

## 13. Quick interview answers
- **Kaunsa algorithm minimum avg waiting time deta hai?** SJF (non-preemptive) / SRTF (preemptive).
- **Convoy effect kya hai?** FCFS mein, chhote processes ek lambe process ke peeche wait karte hain, jisse utilization kam hota hai.
- **Agar RR quantum bahut bada ho to?** RR FCFS ban jata hai.
- **Aging kya hai?** Starvation rokne ke liye waiting processes ki priority dheere-dheere badhana.
- **Response time vs waiting time?** Response = **pehli baar** CPU access tak ka time; waiting = ready queue mein **total** time.
