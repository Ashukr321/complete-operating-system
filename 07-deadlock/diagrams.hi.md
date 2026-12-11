# 07 — Deadlock के Diagrams

## 1. Classic deadlock (circular wait)

```mermaid
flowchart LR
    P1((P1)) -- requests --> R2[Scanner]
    R2 -- held by --> P2((P2))
    P2 -- requests --> R1[Printer]
    R1 -- held by --> P1
```

## 2. चार आवश्यक शर्तें

```mermaid
flowchart TB
    D[DEADLOCK] --- C1[1 Mutual exclusion]
    D --- C2[2 Hold and wait]
    D --- C3[3 No preemption]
    D --- C4[4 Circular wait]
    N[Break ANY one → no deadlock]
```

## 3. Resource Allocation Graph — single instances के साथ cycle = deadlock

```mermaid
flowchart LR
    R1[R1 •] --> P1((P1))
    P1 --> R2[R2 •]
    R2 --> P2((P2))
    P2 --> R3[R3 •]
    R3 --> P3((P3))
    P3 --> R1
```
R → P = assignment edge, P → R = request edge। Cycle P1→R2→P2→R3→P3→R1→P1 ⇒ deadlock।

## 4. RAG — cycle है लेकिन deadlock नहीं (multiple instances)

```mermaid
flowchart LR
    R1["R1 (• •)"] --> P2((P2))
    R1 --> P3((P3))
    P1((P1)) --> R1
    R2["R2 (• •)"] --> P1
    R2 --> P4((P4))
    P3 --> R2
```
P2 और P4 प्रतीक्षा नहीं कर रहे → वे finish करके instances release करते हैं → P1 और P3 आगे बढ़ सकते हैं।

## 5. RAG → Wait-for graph (detection के लिए)

```mermaid
flowchart LR
    subgraph RAG
      A1((P1)) --> X1[R1]
      X1 --> A2((P2))
      A2 --> X2[R2]
      X2 --> A3((P3))
      A3 --> X3[R3]
      X3 --> A1
    end
    subgraph WaitFor[Wait-for graph]
      B1((P1)) --> B2((P2))
      B2 --> B3((P3))
      B3 --> B1
    end
```

## 6. Handling की रणनीतियाँ

```mermaid
flowchart TD
    H[Deadlock handling] --> PR[Prevention<br/>break a Coffman condition]
    H --> AV[Avoidance<br/>Banker's algorithm, safe state]
    H --> DR[Detection + Recovery]
    H --> IG[Ignore — Ostrich<br/>Windows, Linux]
    DR --> T[Terminate processes]
    DR --> RP[Preempt resources + rollback]
```

## 7. Safe, unsafe और deadlock states

```
+-------------------------------------------+
|                 UNSAFE                    |
|        +---------------------+            |
|        |      DEADLOCK       |            |
|        +---------------------+            |
+-------------------------------------------+
|                  SAFE                     |
+-------------------------------------------+
Safe ⇒ no deadlock.  Unsafe ⇒ deadlock possible (not certain).
```

## 8. Banker's safety algorithm

```mermaid
flowchart TD
    S[Work = Available<br/>Finish all false] --> F{Find i: Finish i false<br/>and Need i ≤ Work}
    F -- found --> U[Work += Allocation i<br/>Finish i = true]
    U --> F
    F -- not found --> C{All Finish true?}
    C -- yes --> SAFE[SAFE state]
    C -- no --> UNSAFE[UNSAFE state]
```

हल किए गए उदाहरण का safe sequence:
```
Work: 3 3 2 --P1--> 5 3 2 --P3--> 7 4 3 --P4--> 7 4 5 --P0--> 7 5 5 --P2--> 10 5 7
Safe sequence = <P1, P3, P4, P0, P2>
```
