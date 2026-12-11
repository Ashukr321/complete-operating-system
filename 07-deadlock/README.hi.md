# 07 — Deadlock

> Day 6, Day 10 के topics + interview topics 18, 19, 34. Diagrams: [diagrams.md](diagrams.md)

---

## 1. Deadlock क्या है?

**Deadlock** (गतिरोध) एक ऐसी स्थिति है जहाँ **processes का एक set हमेशा के लिए blocked हो जाता है**, क्योंकि **हर process एक resource hold करता है और किसी दूसरे resource की प्रतीक्षा करता है जो set के किसी अन्य process के पास है**।

**वास्तविक जीवन का उदाहरण:** एक one-lane पुल पर विपरीत दिशाओं से आती दो कारें — दोनों में से कोई भी आगे नहीं बढ़ सकती।

**OS उदाहरण:**
- P1 के पास **Printer** है, वह **Scanner** request करता है।
- P2 के पास **Scanner** है, वह **Printer** request करता है।
- दोनों हमेशा प्रतीक्षा करते रहते हैं।

**System model:** process किसी resource का उपयोग **Request → Use → Release** के रूप में करता है।

---

## 2. आवश्यक शर्तें (Coffman conditions) — चारों का होना ज़रूरी है

| # | Condition | अर्थ |
|---|---|---|
| 1 | **Mutual exclusion** | कम से कम एक resource non-shareable है (एक समय में केवल एक process)। |
| 2 | **Hold and wait** | Process कम से कम एक resource hold करता है और और अधिक की प्रतीक्षा करता है। |
| 3 | **No preemption** | Resource को ज़बरदस्ती नहीं लिया जा सकता; केवल स्वेच्छा से release होता है। |
| 4 | **Circular wait** | एक cycle P0 → P1 → … → Pn → P0, हर एक अगले वाले के resource की प्रतीक्षा कर रहा है। |

> अगर **कोई भी एक** condition टूट जाए, तो deadlock **नहीं** हो सकता।

---

## 3. Resource Allocation Graph (RAG)

- **Vertices:** processes (circles) और resources (squares; अंदर के dots = instances)।
- **Request edge:** P → R (process resource की प्रतीक्षा कर रहा है)।
- **Assignment edge:** R → P (resource process को दिया गया है)।

**नियम:**
- **Cycle नहीं → deadlock नहीं।**
- **Cycle + हर resource का single instance → deadlock।**
- **Cycle + multiple instances → शायद deadlock** (algorithm से जाँचना होगा)।

---

## 4. Deadlock को संभालने के तरीके

1. **Prevention** — system को ऐसे design करें कि 4 conditions में से एक कभी लागू ही न हो।
2. **Avoidance** — हर request की जाँच करें; तभी grant करें जब system **safe state** में रहे (Banker's algorithm)।
3. **Detection & Recovery** — deadlock होने दें, उसे detect करें, फिर recover करें।
4. **Ignorance (Ostrich algorithm)** — मान लें कि deadlocks कभी होते ही नहीं; अगर हो जाए तो reboot करें। **Windows और Linux** अधिकांश resources के लिए यही उपयोग करते हैं क्योंकि deadlocks दुर्लभ हैं और prevention महँगा है।

---

## 5. Deadlock Prevention (एक condition तोड़ें)

| Condition | कैसे तोड़ें | कमी |
|---|---|---|
| Mutual exclusion | Resources को shareable बनाएँ (read-only files, printers के लिए spooling) | बहुत से resources के लिए संभव नहीं |
| Hold and wait | शुरू करने से पहले **सभी resources एक साथ** request करें, या नया request करने से पहले सब release करें | Low utilization, starvation |
| No preemption | अगर request grant नहीं हो सकती, तो **held resources release करें**; या waiting processes से preempt करें | केवल उन resources के लिए काम करता है जिनका state save हो सकता है (CPU, memory) |
| Circular wait | **सभी resource types को क्रम दें** (R1 < R2 < …); केवल **बढ़ते क्रम** में request करें | व्यावहारिक और व्यापक रूप से उपयोग होता है; ordering असुविधाजनक हो सकती है |

---

## 6. Deadlock Avoidance — Banker's Algorithm

- हर process अपनी **maximum need** पहले से घोषित करता है।
- **Safe state:** एक **safe sequence** मौजूद है जिसमें हर process अपनी बची हुई need पाकर finish कर सकता है।
- **Unsafe state** ≠ deadlock, लेकिन deadlock **हो सकता है**। Safe state → no deadlock।

### Data structures (n processes, m resource types)
- `Available[m]` — हर resource के free instances
- `Max[n][m]` — max demand
- `Allocation[n][m]` — अभी allocated
- `Need[n][m] = Max − Allocation`

### Safety algorithm
```
Work = Available; Finish[i] = false for all i
repeat:
    find i such that Finish[i] == false and Need[i] <= Work
    Work = Work + Allocation[i]; Finish[i] = true
until no such i
if all Finish[i] == true → SAFE, else UNSAFE
```

### Resource-request algorithm (request `Req_i` के लिए)
1. अगर `Req_i > Need_i` → error (max से अधिक)।
2. अगर `Req_i > Available` → wait।
3. Allocate करने का दिखावा करें: `Available −= Req`, `Allocation_i += Req`, `Need_i −= Req`।
4. Safety algorithm चलाएँ। Safe → grant। Unsafe → roll back, process प्रतीक्षा करता है।

### हल किया गया उदाहरण (resources A=10, B=5, C=7)
| P | Allocation (A B C) | Max (A B C) | Need (A B C) |
|---|---|---|---|
| P0 | 0 1 0 | 7 5 3 | 7 4 3 |
| P1 | 2 0 0 | 3 2 2 | 1 2 2 |
| P2 | 3 0 2 | 9 0 2 | 6 0 0 |
| P3 | 2 1 1 | 2 2 2 | 0 1 1 |
| P4 | 0 0 2 | 4 3 3 | 4 3 1 |

Available = **3 3 2**

| Step | Pick | Need ≤ Work? | Work after |
|---|---|---|---|
| 1 | P1 | 1 2 2 ≤ 3 3 2 ✓ | 5 3 2 |
| 2 | P3 | 0 1 1 ≤ 5 3 2 ✓ | 7 4 3 |
| 3 | P4 | 4 3 1 ≤ 7 4 3 ✓ | 7 4 5 |
| 4 | P0 | 7 4 3 ≤ 7 4 5 ✓ | 7 5 5 |
| 5 | P2 | 6 0 0 ≤ 7 5 5 ✓ | 10 5 7 |

**Safe sequence: < P1, P3, P4, P0, P2 >** → system safe state में है।

---

## 7. Deadlock Detection Algorithm

### (a) हर resource का single instance → **Wait-for graph**
- RAG से resource nodes हटा दें: edge **Pi → Pj** का अर्थ है Pi उस resource की प्रतीक्षा कर रहा है जो Pj के पास है।
- **Deadlock exists ⇔ wait-for graph में cycle है।** Cycle को DFS से detect करें — O(n²)।

### (b) Multiple instances → Banker's जैसा algorithm
`Available`, `Allocation`, और **`Request`** (वर्तमान requests, max need नहीं) का उपयोग करता है।
```
Work = Available
Finish[i] = (Allocation[i] == 0) ? true : false
repeat:
    find i with Finish[i] == false and Request[i] <= Work
    Work += Allocation[i]; Finish[i] = true
until none found
Any Finish[i] == false → Pi is DEADLOCKED
```

**उदाहरण:** Available = 0 0 0
| P | Allocation | Request |
|---|---|---|
| P0 | 0 1 0 | 0 0 0 |
| P1 | 2 0 0 | 2 0 2 |
| P2 | 3 0 3 | 0 0 0 |
| P3 | 2 1 1 | 1 0 0 |
| P4 | 0 0 2 | 0 0 2 |

क्रम P0 → P2 → P3 → P1 → P4 सभी को finish कर देता है → **no deadlock**।
अगर अब P2 **0 0 1** request करे: P0 के बाद, Work = 0 1 0; किसी और की request fit नहीं होती → **P1, P2, P3, P4 deadlocked हैं**।

**Detection कब चलाएँ?** हर request पर (महँगा), निश्चित अंतराल पर, या जब CPU utilization एक threshold से नीचे गिर जाए (जैसे, 40%)।

---

## 8. Deadlock से Recovery

**Process termination:**
1. **सभी** deadlocked processes को abort करें (सरल, महँगा)।
2. Cycle टूटने तक **एक-एक करके** abort करें (victim का चुनाव priority, कितना समय चला, कितने resources held हैं, कितने resources चाहिए, interactive बनाम batch के आधार पर)।

**Resource preemption:**
1. **Victim चुनें** (cost कम से कम रखें)।
2. Victim को safe state (checkpoint) पर **rollback** करें या उसे restart करें।
3. **Starvation** रोकें — हमेशा एक ही victim न चुनें (cost में rollbacks की संख्या शामिल करें)।

---

## 9. Deadlock बनाम Starvation बनाम Livelock

| Deadlock | Starvation | Livelock |
|---|---|---|
| Processes हमेशा के लिए blocked, एक-दूसरे की प्रतीक्षा करते हुए | Process अनिश्चित काल तक प्रतीक्षा करता है जबकि बाकी आगे बढ़ते हैं | Processes एक-दूसरे के जवाब में state बदलते रहते हैं लेकिन कोई progress नहीं होती |
| चारों Coffman conditions | Unfair scheduling / priority | ज़रूरत से ज़्यादा विनम्र retry logic |
| समाधान: prevention/avoidance/detection | समाधान: aging | समाधान: random back-off |

---

## 10. Quick interview answers
- **4 conditions?** Mutual exclusion, hold & wait, no preemption, circular wait।
- **सबसे व्यावहारिक prevention?** Resource ordering से circular wait तोड़ें।
- **Safe बनाम unsafe?** Safe = एक safe sequence मौजूद है; unsafe deadlock की ओर ले जा सकता है।
- **RAG में cycle का मतलब deadlock?** केवल तब जब cycle के हर resource का single instance हो।
- **Linux/Windows क्या करते हैं?** अधिकतर ignore करते हैं (ostrich), क्योंकि deadlocks दुर्लभ हैं।
