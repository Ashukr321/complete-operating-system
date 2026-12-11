# 05 — CPU Scheduling ke Diagrams

Example: P1(AT 0, BT 5, Pr 3), P2(AT 1, BT 3, Pr 2), P3(AT 2, BT 8, Pr 1), P4(AT 3, BT 6, Pr 4)

## 1. Timeline par time terms (ek process)

```
 AT         first start                      CT
 |------------|=====|.......|========|-------|
 |<- RT ----->|                              |
 |<------------------ TAT ------------------>|
 WT = TAT − BT    (the gaps where it is waiting in ready queue)
 BT = sum of ===== blocks
```

## 2. Gantt charts (Mermaid)

### FCFS
```mermaid
gantt
    title FCFS (avg TAT 11.25, avg WT 5.75)
    dateFormat X
    axisFormat %s
    section CPU
    P1 :0, 5
    P2 :5, 8
    P3 :8, 16
    P4 :16, 22
```

### SJF (non-preemptive)
```mermaid
gantt
    title SJF (avg TAT 10.75, avg WT 5.25)
    dateFormat X
    axisFormat %s
    section CPU
    P1 :0, 5
    P2 :5, 8
    P4 :8, 14
    P3 :14, 22
```

### SRTF (preemptive SJF)
```mermaid
gantt
    title SRTF (avg TAT 10.5, avg WT 5.0)
    dateFormat X
    axisFormat %s
    section CPU
    P1 :0, 1
    P2 :1, 4
    P1 :4, 8
    P4 :8, 14
    P3 :14, 22
```

### Priority (preemptive)
```mermaid
gantt
    title Preemptive Priority (avg TAT 13.5, avg WT 8.0)
    dateFormat X
    axisFormat %s
    section CPU
    P1 :0, 1
    P2 :1, 2
    P3 :2, 10
    P2 :10, 12
    P1 :12, 16
    P4 :16, 22
```

### Round Robin (q = 2)
```mermaid
gantt
    title Round Robin q=2 (avg TAT 15.25, avg WT 9.75)
    dateFormat X
    axisFormat %s
    section CPU
    P1 :0, 2
    P2 :2, 4
    P3 :4, 6
    P1 :6, 8
    P4 :8, 10
    P2 :10, 11
    P3 :11, 13
    P1 :13, 14
    P4 :14, 16
    P3 :16, 18
    P4 :18, 20
    P3 :20, 22
```

## 3. ASCII Gantt charts (agar Mermaid render na ho)

```
FCFS      | P1 | P2 |    P3    |   P4   |
          0    5    8          16       22

SJF       | P1 | P2 |   P4   |    P3    |
          0    5    8        14         22

SRTF      |P1| P2  | P1  |   P4   |    P3    |
          0  1     4     8        14         22

Priority  | P1 |    P3    | P2 |   P4   |          (non-preemptive)
          0    5          13   16       22

Priority  |P1|P2|    P3    |P2 | P1  |   P4   |    (preemptive)
          0  1  2          10  12    16       22

RR q=2    |P1 |P2 |P3 |P1 |P4 |P2|P3 |P1|P4 |P3 |P4 |P3 |
          0   2   4   6   8   10 11  13 14  16  18  20  22
```

## 4. Round Robin ki ready queue

```mermaid
flowchart LR
    RQ[Ready queue: P2 → P3 → P1] --> CPU((CPU runs head<br/>for q units))
    CPU -- finished --> DONE[Terminated]
    CPU -- quantum expired --> TAIL[Add to tail of queue]
    TAIL --> RQ
    NEW[New arrival] --> RQ
```

## 5. Multilevel Queue

```mermaid
flowchart TB
    HP[Highest priority] --> Q1[System processes — Priority]
    Q1 --> Q2[Interactive processes — Round Robin]
    Q2 --> Q3[Interactive editing — RR]
    Q3 --> Q4[Batch processes — FCFS]
    Q4 --> Q5[Student processes — FCFS]
    Q5 --> LP[Lowest priority]
```

## 6. Multilevel Feedback Queue

```mermaid
flowchart TB
    NEW[New process] --> Q0[Queue 0: RR q=8]
    Q0 -- used full quantum → demote --> Q1[Queue 1: RR q=16]
    Q1 -- used full quantum → demote --> Q2[Queue 2: FCFS]
    Q2 -- aging: waited too long → promote --> Q1
    Q1 -- aging → promote --> Q0
```

## 7. Algorithm kaise choose karein

```mermaid
flowchart TD
    S{Need interactivity /<br/>time sharing?} -- yes --> RR[Round Robin / MLFQ]
    S -- no --> B{Burst times known?}
    B -- yes --> P{Preemption allowed?}
    P -- yes --> SRTF[SRTF]
    P -- no --> SJF[SJF]
    B -- no --> I{Importance levels?}
    I -- yes --> PR[Priority + Aging]
    I -- no --> F[FCFS]
```
