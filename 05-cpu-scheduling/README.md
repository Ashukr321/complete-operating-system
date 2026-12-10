# 05 — CPU (Process) Scheduling

> Day 3, Day 5, Day 10, Day 12 topics + interview topics 14, 33. Diagrams: [diagrams.md](diagrams.md)

---

## 1. Why CPU scheduling?

When several processes are ready, the **short-term scheduler** must decide **which one gets the CPU next**. A good choice keeps the CPU busy and users happy.

**When does scheduling happen?**
1. Running → Waiting (I/O request) — non-preemptive point
2. Running → Ready (interrupt / time slice) — preemptive point
3. Waiting → Ready (I/O done) — preemptive point
4. Process terminates — non-preemptive point

---

## 2. Goals (criteria) of process scheduling

| Criterion | Meaning | Want |
|---|---|---|
| **CPU utilization** | % time CPU is busy | Maximize |
| **Throughput** | Processes completed per unit time | Maximize |
| **Turnaround time** | Time from submission to completion | Minimize |
| **Waiting time** | Time spent in ready queue | Minimize |
| **Response time** | Time from submission to **first** response | Minimize |
| **Fairness** | Every process gets a fair share; no starvation | Ensure |

---

## 3. Important terms (must know for numericals)

| Term | Meaning | Formula |
|---|---|---|
| **Arrival Time (AT)** | Time at which the process enters the ready queue | given |
| **Burst Time (BT)** / Execution time | Total CPU time the process needs | given |
| **Completion Time (CT)** | Time at which the process finishes execution | from Gantt chart |
| **Turnaround Time (TAT)** | Total time from arrival to completion | **TAT = CT − AT** |
| **Waiting Time (WT)** | Total time spent waiting in ready queue | **WT = TAT − BT** |
| **Response Time (RT)** | Time from arrival until it first gets the CPU | **RT = first start − AT** |

### Gantt chart
A **Gantt chart** is a horizontal bar chart that shows **which process runs on the CPU in each time interval**. Steps to use it:
1. Draw the timeline starting at 0.
2. Following the algorithm, put each process block with its start and end times.
3. If CPU has nothing to run, mark **idle**.
4. Read **CT** of each process from the end of its last block, then compute TAT, WT.

---

## 4. Common example used below

| Process | AT | BT | Priority (lower = higher) |
|---|---|---|---|
| P1 | 0 | 5 | 3 |
| P2 | 1 | 3 | 2 |
| P3 | 2 | 8 | 1 |
| P4 | 3 | 6 | 4 |

---

## 5. FCFS — First Come First Serve (non-preemptive)

- The process that **arrives first gets the CPU first** (FIFO queue).
- **Pros:** simplest, no starvation.
- **Cons:** **Convoy effect** — short processes wait behind a long one → high average waiting time. Not good for time-sharing.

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

- From the **arrived** processes, pick the one with the **smallest burst time**. Once started, runs to completion.
- **Pros:** **optimal** — gives minimum average waiting time (among non-preemptive).
- **Cons:** burst time must be known/predicted (exponential averaging: `τn+1 = α·tn + (1−α)·τn`); **starvation** of long jobs.

At t=0 only P1 is there → runs 0–5. At t=5, ready: P2(3), P3(8), P4(6) → P2, then P4, then P3.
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

- When a new process arrives, compare its burst with the **remaining time** of the running process. If shorter → **preempt**.
- **Pros:** minimum average waiting time overall.
- **Cons:** starvation of long jobs, many context switches, needs burst prediction.

t=0 P1 (rem 5). t=1 P2 (3) < P1 rem 4 → preempt, P2 runs 1–4. t=4: P1(4), P3(8), P4(6) → P1 4–8 → P4 8–14 → P3 14–22.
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

- Each process has a **priority**; CPU goes to the **highest priority** (here, lower number = higher priority).
- Can be **non-preemptive** or **preemptive**.
- **Problem:** **Starvation** (indefinite blocking) of low-priority processes.
- **Solution:** **Aging** — gradually increase priority of processes that wait long.

### Non-preemptive priority
t=0 only P1 → 0–5. At 5: P3(1), P2(2), P4(4) → P3, P2, P4.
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
t=0 P1. t=1 P2(2) beats P1(3) → P2. t=2 P3(1) beats P2 → P3 runs 2–10. t=10: P2(2, rem 2), P1(3, rem 4), P4(4) → P2 10–12, P1 12–16, P4 16–22.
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

- Each process gets a fixed **time quantum (q)**. If not finished in q, it is preempted and put at the **end of the ready queue**.
- Designed for **time-sharing**; good **response time**; **no starvation**.
- **Choice of q:** too large → behaves like FCFS; too small → too many context switches (overhead). Rule of thumb: ~80% of CPU bursts should be shorter than q.
- Convention: a newly arrived process is added to the queue **before** the preempted process re-enters.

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

(Higher averages than SJF, but every process got the CPU quickly — better **response time**.)

---

## 10. Multilevel Queue (MLQ) Scheduling

- Ready queue is split into **several separate queues** based on process type, each with **its own algorithm**:
  1. **System processes** — highest priority
  2. **Interactive processes** (foreground) — e.g., RR
  3. **Interactive editing processes**
  4. **Batch processes** (background) — e.g., FCFS
  5. **Student processes** — lowest
- A process is **permanently assigned** to one queue.
- Scheduling **between queues**: fixed priority (lower queue runs only if upper queues are empty → **starvation** possible) or **time slicing** (e.g., 80% to foreground, 20% to background).

### Multilevel Feedback Queue (MLFQ)
- Like MLQ, but processes **can move between queues**.
- New process starts in the top queue (small quantum). If it uses its whole quantum → moved **down** (it's CPU-bound). If it waits too long in a lower queue → moved **up** (**aging** → prevents starvation).
- Most flexible and general; used (in variants) by real OSs.

---

## 11. Starvation

- **Starvation (indefinite blocking):** a ready process **waits indefinitely** because other processes are always chosen before it.
- **Happens in:** Priority scheduling, SJF/SRTF (long jobs), MLQ with fixed priority.
- **Doesn't happen in:** FCFS, Round Robin.
- **Solution — Aging:** increase the priority of a process the longer it waits (e.g., +1 priority every 15 min).

| Starvation | Deadlock |
|---|---|
| Process waits **indefinitely** but could eventually run | Processes wait **forever** — none can proceed |
| Others keep progressing | All involved processes are stuck |
| Cause: unfair scheduling/priority | Cause: circular wait on resources |
| Fix: aging | Fix: prevention, avoidance, detection & recovery |

---

## 12. Algorithm comparison

| Algorithm | Preemptive? | Starvation? | Best for | Note |
|---|---|---|---|---|
| FCFS | No | No | Batch | Convoy effect |
| SJF | No | Yes | Batch with known bursts | Optimal avg WT (non-preemptive) |
| SRTF | Yes | Yes | — | Optimal avg WT overall |
| Priority | Both | Yes | Real-time/important tasks | Use aging |
| Round Robin | Yes | No | Time-sharing | Depends on quantum |
| MLQ | Both | Yes | Mixed workloads | Fixed queues |
| MLFQ | Yes | No (with aging) | General-purpose OS | Most complex |

---

## 13. Quick interview answers
- **Which algorithm gives minimum avg waiting time?** SJF (non-preemptive) / SRTF (preemptive).
- **What is the convoy effect?** In FCFS, short processes wait behind one long process, lowering utilization.
- **What if RR quantum is very large?** RR becomes FCFS.
- **What is aging?** Gradually increasing priority of waiting processes to prevent starvation.
- **Response time vs waiting time?** Response = time to **first** CPU access; waiting = **total** time in ready queue.
