# 03 — Process Management ke Diagrams

## 1. Process ka memory layout

```
High address  +------------------+
              |      Stack       |  ← local vars, function calls (grows ↓)
              |        ↓         |
              |                  |
              |        ↑         |
              |      Heap        |  ← malloc/new (grows ↑)
              +------------------+
              |      Data        |  ← globals, static
              +------------------+
Low address   |      Text        |  ← code (read-only)
              +------------------+
```

## 2. 5-state process model

```mermaid
stateDiagram-v2
    [*] --> New
    New --> Ready: admitted (long-term scheduler)
    Ready --> Running: dispatch (short-term scheduler)
    Running --> Ready: interrupt / time slice over
    Running --> Waiting: I/O or event wait
    Waiting --> Ready: I/O or event completed
    Running --> Terminated: exit
    Terminated --> [*]
```

## 3. 7-state process model (suspension ke saath)

```mermaid
stateDiagram-v2
    [*] --> New
    New --> Ready
    Ready --> Running
    Running --> Ready
    Running --> Waiting
    Waiting --> Ready
    Running --> Terminated
    Ready --> SuspendedReady: swap out
    SuspendedReady --> Ready: swap in
    Waiting --> SuspendedWait: swap out
    SuspendedWait --> Waiting: swap in
    SuspendedWait --> SuspendedReady: event done
    Terminated --> [*]
```

## 4. Process Control Block (PCB)

```
+-----------------------------+
| Pointer (next PCB in queue) |
+-----------------------------+
| Process State               |
+-----------------------------+
| Process ID (PID), PPID      |
+-----------------------------+
| Program Counter             |
+-----------------------------+
| CPU Registers               |
+-----------------------------+
| CPU Scheduling Info         |
| (priority, queue pointers)  |
+-----------------------------+
| Memory Mgmt Info            |
| (base/limit, page table)    |
+-----------------------------+
| Accounting Info             |
+-----------------------------+
| I/O Status (open files,     |
| devices)                    |
+-----------------------------+
```

## 5. Process table → PCBs

```mermaid
flowchart LR
    PT[Process Table] --> E1[PID 1 → PCB init]
    PT --> E2[PID 245 → PCB chrome]
    PT --> E3[PID 310 → PCB vscode]
    PT --> E4[PID ... → PCB ...]
    RQ[Ready queue head] --> E2 --> E3
```

## 6. Schedulers & queues

```mermaid
flowchart LR
    JP[(Job pool on disk)] -- Long-term scheduler --> RQ[Ready Queue]
    RQ -- Short-term scheduler + Dispatcher --> CPU((CPU))
    CPU -- time slice over --> RQ
    CPU -- I/O request --> IOQ[I/O Waiting Queue]
    IOQ -- I/O done --> RQ
    CPU -- exit --> END[Terminated]
    RQ -- Medium-term scheduler: swap out --> SW[(Swap space)]
    SW -- swap in --> RQ
```

## 7. P1 aur P2 ke beech context switch

```mermaid
sequenceDiagram
    participant P1 as Process P1
    participant OS as Kernel
    participant P2 as Process P2
    Note over P1: executing
    P1->>OS: interrupt / system call
    OS->>OS: save state into PCB1
    OS->>OS: reload state from PCB2
    OS->>P2: resume
    Note over P1: idle
    Note over P2: executing
    P2->>OS: interrupt / system call
    OS->>OS: save state into PCB2
    OS->>OS: reload state from PCB1
    OS->>P1: resume
    Note over P1: executing
```

## 8. Scheduler vs Dispatcher

```mermaid
flowchart LR
    RQ[Ready Queue] --> S{Short-term Scheduler<br/>SELECTS P3}
    S --> D[Dispatcher<br/>context switch,<br/>user mode,<br/>jump to PC]
    D --> CPU((CPU runs P3))
    D -. dispatch latency .- CPU
```

## 9. Zombie vs Orphan

```mermaid
flowchart TB
    subgraph Zombie
      ZP[Parent alive<br/>no wait call] --- ZC[Child exited<br/>entry still in process table<br/>state Z defunct]
    end
    subgraph Orphan
      OP[Parent exited] -.-> OC[Child still running]
      INIT[init / systemd PID 1] -- adopts --> OC
    end
```
