# 07 — Deadlock

> Day 6, Day 10 ke topics + interview topics 18, 19, 34. Diagrams: [diagrams.md](diagrams.md)

---

## 1. Deadlock kya hai?

**Deadlock** ek aisi situation hai jahan **processes ka ek set hamesha ke liye blocked ho jata hai**, kyunki **har process ek resource hold karta hai aur ek dusre resource ka wait karta hai jo set ke kisi aur process ke paas hai**.

**Real-life example:** Ek one-lane bridge pe opposite sides se do cars — dono mein se koi bhi move nahi kar sakti.

**OS example:**
- P1 ke paas **Printer** hai, woh **Scanner** request karta hai.
- P2 ke paas **Scanner** hai, woh **Printer** request karta hai.
- Dono hamesha wait karte rehte hain.

**System model:** process ek resource ko **Request → Use → Release** ki tarah use karta hai.

---

## 2. Necessary Conditions (Coffman conditions) — chaaron hold honi chahiye

| # | Condition | Meaning |
|---|---|---|
| 1 | **Mutual exclusion** | Kam se kam ek resource non-shareable hai (ek time pe sirf ek process). |
| 2 | **Hold and wait** | Process kam se kam ek resource hold karta hai aur aur resources ka wait karta hai. |
| 3 | **No preemption** | Resource zabardasti nahi liya ja sakta; sirf voluntarily release hota hai. |
| 4 | **Circular wait** | Ek cycle P0 → P1 → … → Pn → P0, har ek agle wale ke resource ka wait kar raha hai. |

> Agar **koi bhi ek** condition toot jaye, toh deadlock **nahi** ho sakta.

---

## 3. Resource Allocation Graph (RAG)

- **Vertices:** processes (circles) aur resources (squares; andar ke dots = instances).
- **Request edge:** P → R (process resource ka wait kar raha hai).
- **Assignment edge:** R → P (resource process ko diya gaya hai).

**Rules:**
- **Cycle nahi → deadlock nahi.**
- **Cycle + har resource ka single instance → deadlock.**
- **Cycle + multiple instances → shayad deadlock** (algorithm se check karna padega).

---

## 4. Deadlock Handle karne ke Methods

1. **Prevention** — system aise design karo ki 4 conditions mein se ek kabhi hold hi na kare.
2. **Avoidance** — har request check karo; tabhi grant karo jab system **safe state** mein rahe (Banker's algorithm).
3. **Detection & Recovery** — deadlock hone do, use detect karo, phir recover karo.
4. **Ignorance (Ostrich algorithm)** — maan lo ki deadlocks kabhi hote hi nahi; agar ho jaye toh reboot karo. **Windows aur Linux** zyada tar resources ke liye yahi use karte hain kyunki deadlocks rare hain aur prevention expensive hai.

---

## 5. Deadlock Prevention (ek condition todo)

| Condition | Kaise todein | Drawback |
|---|---|---|
| Mutual exclusion | Resources ko shareable banao (read-only files, printers ke liye spooling) | Bahut saare resources ke liye possible nahi |
| Hold and wait | Start karne se pehle **saare resources ek saath** request karo, ya naya request karne se pehle sab release karo | Low utilization, starvation |
| No preemption | Agar request grant nahi ho sakti, toh **held resources release karo**; ya waiting processes se preempt karo | Sirf un resources ke liye kaam karta hai jinka state save ho sakta hai (CPU, memory) |
| Circular wait | **Saare resource types ko order karo** (R1 < R2 < …); sirf **increasing order** mein request karo | Practical aur widely used; ordering inconvenient ho sakti hai |

---

## 6. Deadlock Avoidance — Banker's Algorithm

- Har process apni **maximum need** pehle se declare karta hai.
- **Safe state:** ek **safe sequence** exist karta hai jisme har process apni remaining need le kar finish kar sakta hai.
- **Unsafe state** ≠ deadlock, lekin deadlock **ho sakta hai**. Safe state → no deadlock.

### Data structures (n processes, m resource types)
- `Available[m]` — har resource ke free instances
- `Max[n][m]` — max demand
- `Allocation[n][m]` — abhi allocated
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

### Resource-request algorithm (request `Req_i` ke liye)
1. Agar `Req_i > Need_i` → error (max exceed ho gaya).
2. Agar `Req_i > Available` → wait.
3. Allocate karne ka pretend karo: `Available −= Req`, `Allocation_i += Req`, `Need_i −= Req`.
4. Safety algorithm chalao. Safe → grant. Unsafe → roll back, process wait karta hai.

### Worked example (resources A=10, B=5, C=7)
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

**Safe sequence: < P1, P3, P4, P0, P2 >** → system safe state mein hai.

---

## 7. Deadlock Detection Algorithm

### (a) Har resource ka single instance → **Wait-for graph**
- RAG se resource nodes hata do: edge **Pi → Pj** ka matlab hai Pi us resource ka wait kar raha hai jo Pj ke paas hai.
- **Deadlock exists ⇔ wait-for graph mein cycle hai.** Cycle DFS se detect karo — O(n²).

### (b) Multiple instances → Banker's jaisa algorithm
`Available`, `Allocation`, aur **`Request`** (current requests, max need nahi) use karta hai.
```
Work = Available
Finish[i] = (Allocation[i] == 0) ? true : false
repeat:
    find i with Finish[i] == false and Request[i] <= Work
    Work += Allocation[i]; Finish[i] = true
until none found
Any Finish[i] == false → Pi is DEADLOCKED
```

**Example:** Available = 0 0 0
| P | Allocation | Request |
|---|---|---|
| P0 | 0 1 0 | 0 0 0 |
| P1 | 2 0 0 | 2 0 2 |
| P2 | 3 0 3 | 0 0 0 |
| P3 | 2 1 1 | 1 0 0 |
| P4 | 0 0 2 | 0 0 2 |

Order P0 → P2 → P3 → P1 → P4 sabko finish kar deta hai → **no deadlock**.
Agar ab P2 **0 0 1** request kare: P0 ke baad, Work = 0 1 0; kisi aur ki request fit nahi hoti → **P1, P2, P3, P4 deadlocked hain**.

**Detection kab chalayein?** Har request pe (expensive), fixed intervals pe, ya jab CPU utilization ek threshold se neeche gir jaye (e.g., 40%).

---

## 8. Deadlock se Recovery

**Process termination:**
1. **Saare** deadlocked processes abort karo (simple, costly).
2. Cycle tootne tak **ek-ek karke** abort karo (victim choose karo priority, kitna time chala, kitne resources held hain, kitne resources chahiye, interactive vs batch ke basis pe).

**Resource preemption:**
1. **Victim select karo** (cost minimize karo).
2. Victim ko safe state (checkpoint) pe **rollback** karo ya use restart karo.
3. **Starvation** prevent karo — hamesha same victim mat chuno (cost mein rollbacks ki number include karo).

---

## 9. Deadlock vs Starvation vs Livelock

| Deadlock | Starvation | Livelock |
|---|---|---|
| Processes hamesha ke liye blocked, ek dusre ka wait karte hue | Process indefinitely wait karta hai jabki baaki progress karte hain | Processes ek dusre ke response mein state change karte rehte hain lekin koi progress nahi hoti |
| Chaaron Coffman conditions | Unfair scheduling / priority | Zarurat se zyada polite retry logic |
| Fix: prevention/avoidance/detection | Fix: aging | Fix: random back-off |

---

## 10. Quick interview answers
- **4 conditions?** Mutual exclusion, hold & wait, no preemption, circular wait.
- **Sabse practical prevention?** Resource ordering se circular wait todo.
- **Safe vs unsafe?** Safe = ek safe sequence exist karta hai; unsafe deadlock tak le ja sakta hai.
- **RAG mein cycle ka matlab deadlock?** Sirf tab jab cycle ke har resource ka single instance ho.
- **Linux/Windows kya karte hain?** Zyada tar ignore karte hain (ostrich), kyunki deadlocks rare hain.
