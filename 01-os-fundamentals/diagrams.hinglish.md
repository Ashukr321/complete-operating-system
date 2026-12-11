# 01 — OS Fundamentals Diagrams

## 1. OS ke functions

```mermaid
mindmap
  root((OS Functions))
    Process Management
    Memory Management
    File Management
    Device / I/O Management
    Storage Management
    Security and Protection
    Job Accounting
    Error Detection
    User Interface
    Networking
```

## 2. OS ke types

```mermaid
flowchart TD
    OS[Types of OS] --> B[Batch]
    OS --> MP[Multiprogramming]
    OS --> MT[Multitasking / Time-sharing]
    OS --> MPR[Multiprocessing]
    OS --> D[Distributed]
    OS --> N[Network]
    OS --> RT[Real-Time]
    RT --> HRT[Hard RTOS]
    RT --> SRT[Soft RTOS]
    OS --> MOB[Mobile / Embedded]
```

## 3. Batch OS

```mermaid
flowchart LR
    U1[User 1 job] --> OP[Operator groups<br/>similar jobs]
    U2[User 2 job] --> OP
    U3[User 3 job] --> OP
    OP --> B1[Batch 1] --> CPU[CPU runs jobs<br/>one after another]
    OP --> B2[Batch 2] --> CPU
```

## 4. Multiprogramming — jab koi job I/O ka wait karta hai tab CPU switch karta hai

```
Time ─────────────────────────────────────────────►
Job A: [ CPU ][---- I/O ----]          [ CPU ]
Job B:        [ CPU ][---- I/O ----]
Job C:               [ CPU ][ CPU ]
CPU  : [  A  ][  B  ][  C  ][  C  ][ A ...      ]   ← CPU never idle
```

```mermaid
flowchart LR
    M[(Main memory:<br/>OS + Job A + Job B + Job C)] --> CPU{CPU}
    CPU -- A needs I/O --> IO[I/O device]
    CPU -- switch --> JB[Run Job B]
    IO -- I/O done --> RQ[A back to ready]
```

## 5. Multitasking (time-sharing) — time slices ka round

```
Quantum = 2
Time : 0   2   4   6   8   10
CPU  : | P1 | P2 | P3 | P1 | P2 |
         ↑ timer interrupt every 2 units → context switch
```

## 6. Multiprogramming vs Multitasking vs Multiprocessing

```mermaid
flowchart LR
    subgraph Multiprogramming
      A1[1 CPU] --> A2[switch on I/O wait]
    end
    subgraph Multitasking
      B1[1 CPU] --> B2[switch on time slice]
    end
    subgraph Multiprocessing
      C1[CPU 1] --> C3[true parallel execution]
      C2[CPU 2] --> C3
    end
```

## 7. Preemptive vs Non-preemptive

```
A: burst 10 at t=0 ; B: burst 2, higher priority, arrives t=3

Preemptive:      | A (0-3) | B (3-5) | A (5-12) |
Non-preemptive:  |       A (0-10)       | B (10-12) |
```

## 8. Degree of multiprogramming vs CPU utilization (thrashing curve)

```
CPU
utilization
  ▲
  │          ___
  │        /     \
  │      /         \      ← thrashing begins
  │    /             \
  │  /                 \__
  └──────────────────────────► degree of multiprogramming
```
