# 09 — Paging और Virtual Memory डायग्राम

## 1. Paging — pages से frames तक

```
 Logical memory          Page table           Physical memory
 (process)                                    (frames)
+---------+           +------+-------+      0 +---------+
| Page 0  |  ───────► | p0   |  1    |      1 | Page 0  |
+---------+           | p1   |  4    |      2 |         |
| Page 1  |           | p2   |  3    |      3 | Page 2  |
+---------+           | p3   |  7    |      4 | Page 1  |
| Page 2  |           +------+-------+      5 |         |
+---------+                                 6 |         |
| Page 3  |                                 7 | Page 3  |
+---------+                                   +---------+
```

## 2. Page table के साथ address translation

```mermaid
flowchart LR
    CPU[CPU<br/>logical addr = p, d] --> PT[(Page table<br/>p → f)]
    PT --> PA[Physical addr = f, d]
    PA --> MEM[(Physical memory)]
    PTBR[PTBR register] -.-> PT
```

उदाहरण: page size 1024, logical 2500 → p = 2, d = 452 → page 2, frame 5 में है → physical = 5×1024 + 452 = 5572

## 3. TLB के साथ paging

```mermaid
flowchart TD
    CPU[CPU generates p, d] --> TLB{TLB lookup p}
    TLB -- hit --> F[frame f]
    TLB -- miss --> PT[Page table in RAM]
    PT --> V{valid bit?}
    V -- valid --> UPD[Update TLB] --> F
    V -- invalid --> PF[PAGE FAULT trap to OS]
    F --> PHY[Physical address f, d] --> MEM[(Memory)]
```

## 4. Segmentation

```mermaid
flowchart LR
    CPU[CPU<br/>logical addr s, d] --> ST[(Segment table<br/>s → base, limit)]
    ST --> CMP{d < limit?}
    CMP -- no --> TRAP[Trap: segmentation fault]
    CMP -- yes --> ADD((base + d))
    ADD --> MEM[(Physical memory)]
```

```
 Programmer's view                   Segment table
 +---------+ seg 0 main()           s | base | limit
 +---------+ seg 1 stack            0 | 1400 | 1000
 +---------+ seg 2 sqrt()           1 | 6300 |  400
 +---------+ seg 3 symbol table     2 | 4300 |  400
 +---------+ seg 4 data             3 | 3200 | 1100
                                    4 | 4700 | 1000
```

## 5. Virtual memory की अवधारणा (concept)

```mermaid
flowchart LR
    subgraph VA[Virtual address space - large]
      V0[Page 0]
      V1[Page 1]
      V2[Page 2]
      V3[Page 3]
      V4[Page 4]
    end
    subgraph RAM[Physical RAM - small]
      F0[Frame 0]
      F1[Frame 1]
    end
    subgraph DISK[Swap space on disk]
      D1[Page 1]
      D3[Page 3]
      D4[Page 4]
    end
    V0 --> F1
    V2 --> F0
    V1 -.-> D1
    V3 -.-> D3
    V4 -.-> D4
```

## 6. Page fault handling

```mermaid
sequenceDiagram
    participant P as Process
    participant MMU
    participant OS as OS kernel
    participant D as Disk (swap)
    participant PT as Page table
    P->>MMU: 1 reference page X
    MMU->>PT: lookup X
    PT-->>MMU: invalid bit
    MMU->>OS: 2 TRAP page fault
    OS->>OS: 3 check valid reference, find free frame (or replace victim)
    OS->>D: 4 read page X into frame
    D-->>OS: 5 I/O complete
    OS->>PT: 6 set frame no., valid bit = v
    OS->>P: 7 restart instruction
```

## 7. Demand paging vs pre-paging

```
Demand paging:  start → []  ref p0 → fault → [p0]  ref p1 → fault → [p0 p1]  ...
Pre-paging:     start → [p0 p1 p2 p3] (loaded in advance)  ref p0 ✓ ref p1 ✓ ...
```

## 8. Swapping vs paging

```mermaid
flowchart LR
    subgraph Swapping
      RAM1[(RAM)] -- whole process P1 out --> DISK1[(Disk)]
      DISK1 -- whole process P2 in --> RAM1
    end
    subgraph Paging
      RAM2[(RAM)] -- single page out --> DISK2[(Disk)]
      DISK2 -- single page in --> RAM2
    end
```

## 9. Page replacement — FIFO (3 frames, 15 faults)

```
Ref:   7  0  1  2  0  3  0  4  2  3  0  3  2  1  2  0  1  7  0  1
F1:    7  7  7  2  2  2  2  4  4  4  0  0  0  0  0  0  0  7  7  7
F2:       0  0  0  0  3  3  3  2  2  2  2  2  1  1  1  1  1  0  0
F3:          1  1  1  1  0  0  0  3  3  3  3  3  2  2  2  2  2  1
Fault: *  *  *  *     *  *  *  *  *  *        *  *        *  *  *    = 15
```

## 10. Page replacement — Optimal (9 faults)

```
Ref:   7  0  1  2  0  3  0  4  2  3  0  3  2  1  2  0  1  7  0  1
F1:    7  7  7  2  2  2  2  2  2  2  2  2  2  2  2  2  2  7  7  7
F2:       0  0  0  0  0  0  4  4  4  0  0  0  0  0  0  0  0  0  0
F3:          1  1  1  3  3  3  3  3  3  3  3  1  1  1  1  1  1  1
Fault: *  *  *  *     *     *        *        *           *         = 9
```

## 11. Page replacement — LRU (12 faults)

```
Ref:   7  0  1  2  0  3  0  4  2  3  0  3  2  1  2  0  1  7  0  1
F1:    7  7  7  2  2  2  2  4  4  4  0  0  0  1  1  1  1  1  1  1
F2:       0  0  0  0  0  0  0  0  3  3  3  3  3  3  0  0  0  0  0
F3:          1  1  1  3  3  3  2  2  2  2  2  2  2  2  2  7  7  7
Fault: *  *  *  *     *     *  *  *  *        *     *     *         = 12
```

## 12. Belady's anomaly (FIFO)

```
Ref string: 1 2 3 4 1 2 5 1 2 3 4 5
3 frames → 9 page faults
4 frames → 10 page faults   ← more frames, more faults!
```

## 13. Thrashing

```
CPU utilization
  ▲
  │            ●●●
  │         ●       ●
  │      ●            ●      ← thrashing zone
  │   ●                 ●
  │ ●                     ●●
  └──────────────────────────────► degree of multiprogramming
```

```mermaid
flowchart LR
    A[Too many processes] --> B[Each gets too few frames]
    B --> C[Page faults increase]
    C --> D[Processes wait on disk I/O]
    D --> E[CPU utilization drops]
    E --> F[OS adds more processes]
    F --> A
```
