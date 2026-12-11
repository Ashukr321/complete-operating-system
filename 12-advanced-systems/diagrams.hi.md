# 12 — Advanced Systems के Diagrams (आरेख)

## 1. Distributed operating system (वितरित ऑपरेटिंग सिस्टम)

```mermaid
flowchart TB
    U[Users see ONE system] --> DOS[Distributed OS layer<br/>transparency: access, location, migration, failure]
    DOS --> N1[Node 1<br/>CPU + memory + disk]
    DOS --> N2[Node 2<br/>CPU + memory + disk]
    DOS --> N3[Node 3<br/>CPU + memory + disk]
    N1 <-- network messages --> N2
    N2 <-- network messages --> N3
    N1 <-- network messages --> N3
```

## 2. Distributed OS vs Network OS

```mermaid
flowchart LR
    subgraph Distributed
      DU[User] --> DS[Single system image]
      DS --> DA[Machine A]
      DS --> DB[Machine B]
    end
    subgraph Network
      NU[User] -->|login / remote access| NA[Machine A - own OS]
      NU -->|explicit share path| NB[Machine B - own OS]
    end
```

## 3. RTOS — hard vs soft deadlines (समय-सीमाएँ)

```
Task value
  ▲
  │ ████████████|                    Hard RTOS: value drops to failure after deadline
  │             |▼▼▼ (catastrophe)
  │ ████████████|█▓▒░                Soft RTOS: value degrades gradually after deadline
  └─────────────┴───────────────► time
              deadline
```

```mermaid
flowchart TD
    RT[Real-Time OS] --> H[Hard<br/>airbag, pacemaker, flight control]
    RT --> F[Firm<br/>late result useless]
    RT --> S[Soft<br/>video streaming, games]
    RT --> SCH[Priority preemptive scheduling<br/>Rate Monotonic, EDF]
```

## 4. Clustering

```mermaid
flowchart TB
    C[Clients] --> LB[Load balancer / cluster software]
    LB --> N1[Node 1]
    LB --> N2[Node 2]
    LB --> N3[Node 3]
    N1 --- SAN[(Shared storage SAN)]
    N2 --- SAN
    N3 --- SAN
    N1 <-. heartbeat .-> N2
    N2 <-. heartbeat .-> N3
```

```mermaid
flowchart LR
    subgraph Asymmetric
      A1[Active server] -. monitored by .- A2[Hot standby]
    end
    subgraph Symmetric
      S1[Node 1 runs apps] <-. monitor each other .-> S2[Node 2 runs apps]
    end
```

## 5. Symmetric vs Asymmetric multiprocessing

```mermaid
flowchart TB
    subgraph SMP[Symmetric SMP]
      C1[CPU 1] --- MEM1[(Shared memory)]
      C2[CPU 2] --- MEM1
      C3[CPU 3] --- MEM1
      K1[Each CPU runs OS + user tasks]
    end
    subgraph AMP[Asymmetric AMP]
      M[Master CPU<br/>runs OS, schedules] --> S1[Slave CPU 1]
      M --> S2[Slave CPU 2]
    end
```

## 6. Multicore vs Multiprocessor

```
 Multicore (one chip)                   Multiprocessor (multiple chips)
+---------------------------+        +-------------+     +-------------+
| Core 0 | Core 1 |         |        |   CPU 0     |     |   CPU 1     |
|  L1 L2 |  L1 L2 |  ...    |        | (cores, L3) |     | (cores, L3) |
|------- shared L3 ---------|        +------+------+     +------+------+
+-------------+-------------+               |                   |
              |                       =======system bus / interconnect=======
        Main memory                                  |
                                                Main memory
```

## 7. 32-bit vs 64-bit address space

```
32-bit:  addresses 0x0000_0000 → 0xFFFF_FFFF            = 2^32 = 4 GB

64-bit:  addresses 0x0000_0000_0000_0000 → 0xFFFF_FFFF_FFFF_FFFF = 2^64 = 16 EB
         (x86-64 today uses 48-bit virtual → 256 TB)
```

```mermaid
flowchart LR
    CPU64[64-bit CPU] --> OS64[64-bit OS] --> APP64[64-bit apps]
    OS64 --> APP32[32-bit apps via WoW64]
    CPU64 --> OS32a[32-bit OS] --> APP32b[32-bit apps only]
    CPU32[32-bit CPU] --> OS32[32-bit OS only]
    CPU32 -. cannot run .-> OS64
```
