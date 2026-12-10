# 07 — Deadlock

> Day 6, Day 10 topics + interview topics 18, 19, 34. Diagrams: [diagrams.md](diagrams.md)

---

## 1. What is a Deadlock?

A **deadlock** is a situation where a **set of processes are blocked forever**, because **each process holds a resource and waits for another resource held by some other process in the set**.

**Real-life example:** Two cars on a one-lane bridge from opposite sides — neither can move.

**OS example:**
- P1 holds **Printer**, requests **Scanner**.
- P2 holds **Scanner**, requests **Printer**.
- Both wait forever.

**System model:** a process uses a resource as **Request → Use → Release**.

---

## 2. Necessary Conditions (Coffman conditions) — all 4 must hold

| # | Condition | Meaning |
|---|---|---|
| 1 | **Mutual exclusion** | At least one resource is non-shareable (only one process at a time). |
| 2 | **Hold and wait** | A process holds at least one resource and waits for more. |
| 3 | **No preemption** | A resource can't be forcibly taken; only released voluntarily. |
| 4 | **Circular wait** | A cycle P0 → P1 → … → Pn → P0, each waiting for the next's resource. |

> If **any one** condition is broken, deadlock **cannot** happen.

---

## 3. Resource Allocation Graph (RAG)

- **Vertices:** processes (circles) and resources (squares; dots inside = instances).
- **Request edge:** P → R (process waiting for resource).
- **Assignment edge:** R → P (resource given to process).

**Rules:**
- **No cycle → no deadlock.**
- **Cycle + each resource has a single instance → deadlock.**
- **Cycle + multiple instances → maybe deadlock** (need to check with algorithm).

---

## 4. Methods for Handling Deadlock

1. **Prevention** — design system so one of the 4 conditions never holds.
2. **Avoidance** — check every request; grant only if system stays in a **safe state** (Banker's algorithm).
3. **Detection & Recovery** — allow deadlock, detect it, then recover.
4. **Ignorance (Ostrich algorithm)** — pretend deadlocks never happen; reboot if they do. Used by **Windows and Linux** for most resources because deadlocks are rare and prevention is expensive.

---

## 5. Deadlock Prevention (break a condition)

| Condition | How to break | Drawback |
|---|---|---|
| Mutual exclusion | Make resources shareable (read-only files, spooling for printers) | Not possible for many resources |
| Hold and wait | Request **all resources at once** before starting, or release all before requesting new | Low utilization, starvation |
| No preemption | If a request can't be granted, **release held resources**; or preempt from waiting processes | Only works for resources whose state can be saved (CPU, memory) |
| Circular wait | **Order all resource types** (R1 < R2 < …); request only in **increasing order** | Practical & widely used; ordering can be inconvenient |

---

## 6. Deadlock Avoidance — Banker's Algorithm

- Each process declares its **maximum need** in advance.
- **Safe state:** there exists a **safe sequence** in which every process can get its remaining need and finish.
- **Unsafe state** ≠ deadlock, but deadlock **may** occur. Safe state → no deadlock.

### Data structures (n processes, m resource types)
- `Available[m]` — free instances of each resource
- `Max[n][m]` — max demand
- `Allocation[n][m]` — currently allocated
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

### Resource-request algorithm (for request `Req_i`)
1. If `Req_i > Need_i` → error (exceeded max).
2. If `Req_i > Available` → wait.
3. Pretend to allocate: `Available −= Req`, `Allocation_i += Req`, `Need_i −= Req`.
4. Run safety algorithm. Safe → grant. Unsafe → roll back, process waits.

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

**Safe sequence: < P1, P3, P4, P0, P2 >** → system is in a safe state.

---

## 7. Deadlock Detection Algorithm

### (a) Single instance of each resource → **Wait-for graph**
- Remove resource nodes from the RAG: edge **Pi → Pj** means Pi waits for a resource held by Pj.
- **Deadlock exists ⇔ the wait-for graph has a cycle.** Detect cycle with DFS — O(n²).

### (b) Multiple instances → algorithm similar to Banker's
Uses `Available`, `Allocation`, and **`Request`** (current requests, not max need).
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

Order P0 → P2 → P3 → P1 → P4 finishes all → **no deadlock**.
If P2 now requests **0 0 1**: after P0, Work = 0 1 0; nobody else's request fits → **P1, P2, P3, P4 are deadlocked**.

**When to run detection?** Every request (expensive), at fixed intervals, or when CPU utilization drops below a threshold (e.g., 40%).

---

## 8. Recovery from Deadlock

**Process termination:**
1. Abort **all** deadlocked processes (simple, costly).
2. Abort **one at a time** until the cycle breaks (choose victim by priority, time run, resources held, resources needed, interactive vs batch).

**Resource preemption:**
1. **Select a victim** (minimize cost).
2. **Rollback** victim to a safe state (checkpoint) or restart it.
3. Prevent **starvation** — don't pick the same victim always (include number of rollbacks in cost).

---

## 9. Deadlock vs Starvation vs Livelock

| Deadlock | Starvation | Livelock |
|---|---|---|
| Processes blocked forever, waiting on each other | Process waits indefinitely while others progress | Processes keep changing state in response to each other but make no progress |
| All 4 Coffman conditions | Unfair scheduling / priority | Overly polite retry logic |
| Fix: prevention/avoidance/detection | Fix: aging | Fix: random back-off |

---

## 10. Quick interview answers
- **4 conditions?** Mutual exclusion, hold & wait, no preemption, circular wait.
- **Most practical prevention?** Break circular wait by resource ordering.
- **Safe vs unsafe?** Safe = a safe sequence exists; unsafe may lead to deadlock.
- **Cycle in RAG means deadlock?** Only if every resource in the cycle has a single instance.
- **What does Linux/Windows do?** Mostly ignore (ostrich), because deadlocks are rare.
