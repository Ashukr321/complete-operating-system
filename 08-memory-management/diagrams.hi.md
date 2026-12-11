# 08 — मेमोरी मैनेजमेंट डायग्राम (Memory Management Diagrams)

## 1. Memory hierarchy पिरामिड

```
                    /\
                   /  \        Registers       (<1 ns,   bytes)
                  /----\
                 /      \      Cache L1/L2/L3  (1-10 ns, KB-MB)
                /--------\
               /          \    Main memory RAM (~100 ns, GB)
              /------------\
             /              \  SSD             (~µs,     TB)
            /----------------\
           /                  \ HDD            (~ms,     TB)
          /--------------------\
         /                      \ Tape/Optical (s,       PB)
        --------------------------
  ▲ faster, costlier, smaller          ▼ slower, cheaper, bigger
```

```mermaid
flowchart TB
    R[Registers] --> C1[L1 Cache]
    C1 --> C2[L2 Cache]
    C2 --> C3[L3 Cache]
    C3 --> RAM[Main Memory RAM]
    RAM --> SSD[SSD]
    SSD --> HDD[HDD]
    HDD --> T[Tape / Optical]
```

## 2. Cache read का flow

```mermaid
flowchart TD
    CPU[CPU requests address] --> L1{In L1?}
    L1 -- hit --> D[Return data fast]
    L1 -- miss --> L2{In L2?}
    L2 -- hit --> F1[Fill L1, return]
    L2 -- miss --> L3{In L3?}
    L3 -- hit --> F2[Fill L2, L1, return]
    L3 -- miss --> RAM[Read cache line from RAM<br/>fill all levels, return]
```

## 3. Cache mapping

```
Direct mapped (4 lines):       block j → line (j mod 4)
  Block 0,4,8 → Line 0   Block 1,5,9 → Line 1 ...

2-way set associative (2 sets × 2 lines):  block j → set (j mod 2), any line in set
  Set 0: [line A][line B]   ← blocks 0,2,4,6...
  Set 1: [line A][line B]   ← blocks 1,3,5,7...

Fully associative: any block → any line
```

## 4. Base & limit के साथ logical → physical (MMU)

```mermaid
flowchart LR
    CPU[CPU<br/>logical addr 346] --> CMP{346 < limit 3000?}
    CMP -- no --> TRAP[Trap: addressing error]
    CMP -- yes --> ADD((+ base 14000))
    ADD --> MEM[Physical addr 14346<br/>Main memory]
```

## 5. Memory allocation के तरीके (methods)

```mermaid
flowchart TD
    M[Memory allocation] --> C[Contiguous]
    M --> NC[Non-contiguous]
    C --> FP[Fixed / static partitioning]
    C --> DP[Dynamic / variable partitioning]
    DP --> FF[First fit]
    DP --> NF[Next fit]
    DP --> BF[Best fit]
    DP --> WF[Worst fit]
    NC --> PG[Paging]
    NC --> SG[Segmentation]
    NC --> SP[Segmented paging]
```

## 6. Fixed partitioning → internal fragmentation

```
+---------+  OS
|   OS    |
+---------+
| P1 3MB  |  partition 4 MB → 1 MB wasted (internal)
|.........|
+---------+
| P2 2MB  |  partition 4 MB → 2 MB wasted (internal)
|.........|
|.........|
+---------+
| P3 4MB  |  partition 4 MB → 0 wasted
+---------+
```

## 7. Dynamic partitioning → external fragmentation

```
 Before:  | OS | P1 50K | P2 30K | P3 40K | P4 60K | free 20K |
 P1, P3 finish:
 After:   | OS | free 50K | P2 30K | free 40K | P4 60K | free 20K |
 Total free = 110K, but a 100K process cannot fit (holes are not contiguous) → external fragmentation
```

## 8. Fit algorithms (holes 100, 500, 200, 300, 600; requests 212, 417, 112, 426)

```
Holes:       [100] [500] [200] [300] [600]

First fit:   [100] [212|112|176] [200] [300] [417|183]        426 waits
Next fit:    [100] [212|288]     [200] [300] [417|112|71]     426 waits
Best fit:    [100] [417|83]      [112|88] [212|88] [426|174]   all fit
Worst fit:   [100] [417|83]      [200] [300] [212|112|276]    426 waits
```

## 9. Free list

```mermaid
flowchart LR
    H[Head] --> A["start 0x100<br/>size 50K"] --> B["start 0x900<br/>size 40K"] --> C["start 0xF00<br/>size 20K"] --> N[NULL]
```

## 10. Compaction

```
Before: | OS | P1 | free 30K | P2 | free 50K | P3 | free 40K |
                         ▼ move processes up, update base registers
After:  | OS | P1 | P2 | P3 |           free 120K            |
```

## 11. Internal vs external fragmentation

```mermaid
flowchart LR
    subgraph Internal
      I1["Allocated block 4 KB<br/>used 3 KB | wasted 1 KB inside"]
    end
    subgraph External
      E1[P1] --- H1[hole 20K] --- E2[P2] --- H2[hole 30K] --- E3[P3]
      NOTE[50K free total but no 40K contiguous block]
    end
```
