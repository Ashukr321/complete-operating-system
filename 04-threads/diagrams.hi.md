# 04 — Threads के Diagrams

## 1. Single-threaded vs multi-threaded process

```
 Single-threaded process          Multi-threaded process
+------------------------+      +------------------------------+
| code | data | files    |      | code   |  data   |  files    |   ← shared
+------------------------+      +------------------------------+
| registers  |  stack    |      | regs   | regs    | regs      |
|            |           |      | stack  | stack   | stack     |   ← private
|     ~~~ thread         |      | ~~~ T1 | ~~~ T2  | ~~~ T3    |
+------------------------+      +------------------------------+
```

## 2. क्या shared है vs क्या private

```mermaid
flowchart TB
    subgraph Process
      direction TB
      S[Shared: Code, Data, Heap, Open files, Address space]
      T1[Thread 1<br/>own Stack, Registers, PC]
      T2[Thread 2<br/>own Stack, Registers, PC]
      T3[Thread 3<br/>own Stack, Registers, PC]
      S --- T1
      S --- T2
      S --- T3
    end
```

## 3. Multithreading models

```mermaid
flowchart TB
    subgraph ManyToOne[Many-to-One]
      U1[U] --> K1[K]
      U2[U] --> K1
      U3[U] --> K1
    end
    subgraph OneToOne[One-to-One]
      V1[U] --> L1[K]
      V2[U] --> L2[K]
      V3[U] --> L3[K]
    end
    subgraph ManyToMany[Many-to-Many]
      W1[U] --> M1[K]
      W2[U] --> M1
      W2 --> M2[K]
      W3[U] --> M2
      W4[U] --> M1
    end
```
U = user thread, K = kernel thread

## 4. Multitasking vs Multithreading

```mermaid
flowchart LR
    subgraph Multitasking
      OS1[OS scheduler] --> PA[Process A<br/>own memory]
      OS1 --> PB[Process B<br/>own memory]
      OS1 --> PC[Process C<br/>own memory]
    end
    subgraph Multithreading
      PX[One process<br/>shared memory] --> TA[Thread 1: UI]
      PX --> TB[Thread 2: Download]
      PX --> TC[Thread 3: Spell-check]
    end
```

## 5. Concurrency vs Parallelism

```
Concurrency (1 core):      | T1 | T2 | T1 | T2 | T1 |      interleaved

Parallelism (2 cores):     Core 1: | T1 | T1 | T1 |
                           Core 2: | T2 | T2 | T2 |       simultaneous
```

## 6. Thread का life cycle

```mermaid
stateDiagram-v2
    [*] --> New
    New --> Runnable: start()
    Runnable --> Running: scheduled
    Running --> Runnable: yield / preempted
    Running --> Blocked: wait / sleep / I/O / lock
    Blocked --> Runnable: notify / timeout / I/O done
    Running --> Terminated: run() ends
    Terminated --> [*]
```
