# 05 — CPU (Process) Scheduling (शेड्यूलिंग)

> Day 3, Day 5, Day 10, Day 12 के topics + interview topics 14, 33. Diagrams: [diagrams.md](diagrams.md)

---

## 1. CPU scheduling क्यों?

जब कई processes ready होते हैं, तो **short-term scheduler** को तय करना पड़ता है कि **अगला CPU किसे मिलेगा**। एक अच्छा चुनाव CPU को busy रखता है और users को संतुष्ट।

**Scheduling कब होती है?**
1. Running → Waiting (I/O request) — non-preemptive point
2. Running → Ready (interrupt / time slice) — preemptive point
3. Waiting → Ready (I/O done) — preemptive point
4. Process terminate होता है — non-preemptive point

---

## 2. Process scheduling के लक्ष्य (criteria)

| Criterion | अर्थ | चाहिए |
|---|---|---|
| **CPU utilization** | CPU कितने % समय busy है | Maximize |
| **Throughput** | प्रति unit time कितने processes पूरे हुए | Maximize |
| **Turnaround time** | Submission से completion तक का समय | Minimize |
| **Waiting time** | Ready queue में बिताया गया समय | Minimize |
| **Response time** | Submission से **पहले** response तक का समय | Minimize |
| **Fairness** | हर process को उचित हिस्सा मिले; कोई starvation नहीं | Ensure |

---

## 3. महत्वपूर्ण terms (numericals के लिए ज़रूर आने चाहिए)

| Term | अर्थ | Formula |
|---|---|---|
| **Arrival Time (AT)** | वह समय जब process ready queue में प्रवेश करता है | given |
| **Burst Time (BT)** / Execution time | Process को कुल कितना CPU time चाहिए | given |
| **Completion Time (CT)** | वह समय जब process अपना execution पूरा करता है | Gantt chart से |
| **Turnaround Time (TAT)** | Arrival से completion तक का कुल समय | **TAT = CT − AT** |
| **Waiting Time (WT)** | Ready queue में इंतज़ार करते हुए बिताया कुल समय | **WT = TAT − BT** |
| **Response Time (RT)** | Arrival से लेकर पहली बार CPU मिलने तक का समय | **RT = first start − AT** |

### Gantt chart
**Gantt chart** एक horizontal bar chart है जो दिखाता है कि **हर time interval में CPU पर कौन सा process चल रहा है**। इसे उपयोग करने के steps:
1. 0 से शुरू करके timeline बनाएँ।
2. Algorithm के अनुसार, हर process का block उसके start और end time के साथ लगाएँ।
3. अगर CPU के पास चलाने को कुछ नहीं है, तो **idle** mark करें।
4. हर process का **CT** उसके आख़िरी block के end से पढ़ें, फिर TAT, WT calculate करें।

---

## 4. नीचे उपयोग होने वाला common उदाहरण

| Process | AT | BT | Priority (lower = higher) |
|---|---|---|---|
| P1 | 0 | 5 | 3 |
| P2 | 1 | 3 | 2 |
| P3 | 2 | 8 | 1 |
| P4 | 3 | 6 | 4 |

---

## 5. FCFS — First Come First Serve (non-preemptive)

- जो process **पहले आता है उसे CPU पहले मिलता है** (FIFO queue)।
- **Pros:** सबसे सरल, कोई starvation नहीं।
- **Cons:** **Convoy effect** — छोटे processes एक लंबे process के पीछे इंतज़ार करते हैं → high average waiting time। Time-sharing के लिए अच्छा नहीं।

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

- **आ चुके (arrived)** processes में से, जिसका **burst time सबसे छोटा** हो उसे चुनें। एक बार शुरू होने पर completion तक चलता है।
- **Pros:** **optimal** — minimum average waiting time देता है (non-preemptive में)।
- **Cons:** burst time पता होना चाहिए/predict करना पड़ता है (exponential averaging: `τn+1 = α·tn + (1−α)·τn`); लंबे jobs की **starvation**।

t=0 पर केवल P1 है → 0–5 चलता है। t=5 पर ready: P2(3), P3(8), P4(6) → P2, फिर P4, फिर P3।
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

- जब नया process आता है, उसके burst को running process के **remaining time** से compare करें। अगर छोटा है → **preempt**।
- **Pros:** कुल मिलाकर minimum average waiting time।
- **Cons:** लंबे jobs की starvation, बहुत सारे context switches, burst prediction चाहिए।

t=0 P1 (rem 5)। t=1 P2 (3) < P1 rem 4 → preempt, P2 1–4 चलता है। t=4: P1(4), P3(8), P4(6) → P1 4–8 → P4 8–14 → P3 14–22।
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

- हर process की एक **priority** होती है; CPU **highest priority** वाले को मिलता है (यहाँ, lower number = higher priority)।
- **Non-preemptive** या **preemptive** दोनों हो सकता है।
- **समस्या:** low-priority processes की **Starvation** (indefinite blocking)।
- **समाधान:** **Aging** — जो processes लंबे समय से इंतज़ार कर रहे हैं उनकी priority धीरे-धीरे बढ़ाएँ।

### Non-preemptive priority
t=0 केवल P1 → 0–5। 5 पर: P3(1), P2(2), P4(4) → P3, P2, P4।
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
t=0 P1। t=1 P2(2) P1(3) को हराता है → P2। t=2 P3(1) P2 को हराता है → P3 2–10 चलता है। t=10: P2(2, rem 2), P1(3, rem 4), P4(4) → P2 10–12, P1 12–16, P4 16–22।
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

- हर process को एक fixed **time quantum (q)** मिलता है। अगर q में पूरा नहीं हुआ, तो preempt करके **ready queue के अंत** में डाल दिया जाता है।
- **Time-sharing** के लिए design किया गया; अच्छा **response time**; **कोई starvation नहीं**।
- **q का चुनाव:** बहुत बड़ा → FCFS जैसा व्यवहार करता है; बहुत छोटा → बहुत ज़्यादा context switches (overhead)। Rule of thumb: ~80% CPU bursts q से छोटे होने चाहिए।
- Convention: नया आया process, preempted process के दोबारा प्रवेश करने से **पहले** queue में जुड़ता है।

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

(SJF से ज़्यादा averages, लेकिन हर process को CPU जल्दी मिला — बेहतर **response time**।)

---

## 10. Multilevel Queue (MLQ) Scheduling

- Ready queue को process type के आधार पर **कई अलग-अलग queues** में बाँटा जाता है, हर एक का **अपना algorithm** होता है:
  1. **System processes** — highest priority
  2. **Interactive processes** (foreground) — जैसे RR
  3. **Interactive editing processes**
  4. **Batch processes** (background) — जैसे FCFS
  5. **Student processes** — lowest
- एक process को एक queue में **स्थायी रूप से (permanently) assign** किया जाता है।
- **Queues के बीच** scheduling: fixed priority (lower queue तभी चलती है जब upper queues खाली हों → **starvation** संभव) या **time slicing** (जैसे 80% foreground को, 20% background को)।

### Multilevel Feedback Queue (MLFQ)
- MLQ जैसा ही, लेकिन processes **queues के बीच move कर सकते हैं**।
- नया process top queue (छोटा quantum) में शुरू होता है। अगर वह अपना पूरा quantum उपयोग करता है → **नीचे** move होता है (वह CPU-bound है)। अगर lower queue में बहुत लंबा इंतज़ार करता है → **ऊपर** move होता है (**aging** → starvation रोकता है)।
- सबसे flexible और general; real OSs द्वारा (variants में) उपयोग होता है।

---

## 11. Starvation

- **Starvation (indefinite blocking):** एक ready process **अनिश्चित काल तक इंतज़ार करता रहता है** क्योंकि दूसरे processes हमेशा उससे पहले चुन लिए जाते हैं।
- **कहाँ होता है:** Priority scheduling, SJF/SRTF (लंबे jobs), fixed priority वाला MLQ।
- **कहाँ नहीं होता:** FCFS, Round Robin।
- **समाधान — Aging:** process जितना लंबा इंतज़ार करे, उसकी priority उतनी बढ़ाएँ (जैसे हर 15 min में +1 priority)।

| Starvation | Deadlock |
|---|---|
| Process **अनिश्चित काल तक** इंतज़ार करता है लेकिन अंततः चल सकता है | Processes **हमेशा के लिए** इंतज़ार करते हैं — कोई आगे नहीं बढ़ सकता |
| दूसरे progress करते रहते हैं | सभी शामिल processes अटके हुए हैं |
| कारण: unfair scheduling/priority | कारण: resources पर circular wait |
| Fix: aging | Fix: prevention, avoidance, detection & recovery |

---

## 12. Algorithm तुलना (comparison)

| Algorithm | Preemptive? | Starvation? | Best for | Note |
|---|---|---|---|---|
| FCFS | नहीं | नहीं | Batch | Convoy effect |
| SJF | नहीं | हाँ | Known bursts वाले batch | Optimal avg WT (non-preemptive) |
| SRTF | हाँ | हाँ | — | कुल मिलाकर optimal avg WT |
| Priority | दोनों | हाँ | Real-time/important tasks | Aging का उपयोग करें |
| Round Robin | हाँ | नहीं | Time-sharing | Quantum पर निर्भर करता है |
| MLQ | दोनों | हाँ | Mixed workloads | Fixed queues |
| MLFQ | हाँ | नहीं (aging के साथ) | General-purpose OS | सबसे complex |

---

## 13. Quick interview answers
- **कौन सा algorithm minimum avg waiting time देता है?** SJF (non-preemptive) / SRTF (preemptive)।
- **Convoy effect क्या है?** FCFS में, छोटे processes एक लंबे process के पीछे इंतज़ार करते हैं, जिससे utilization कम होता है।
- **अगर RR quantum बहुत बड़ा हो तो?** RR, FCFS बन जाता है।
- **Aging क्या है?** Starvation रोकने के लिए waiting processes की priority धीरे-धीरे बढ़ाना।
- **Response time vs waiting time?** Response = **पहली बार** CPU access तक का समय; waiting = ready queue में **कुल** समय।
