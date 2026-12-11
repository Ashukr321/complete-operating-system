# 11 — I/O, Drivers, Spooling & RAID के Diagrams (आरेख)

## 1. I/O request का life cycle

```mermaid
sequenceDiagram
    participant App as Application
    participant K as Kernel I/O subsystem
    participant DRV as Device driver
    participant CTL as Device controller
    participant DEV as Device
    App->>K: read() system call
    K->>K: check buffer cache
    K->>DRV: request block
    DRV->>CTL: write command registers
    CTL->>DEV: perform I/O (DMA to RAM)
    DEV-->>CTL: done
    CTL-->>DRV: interrupt
    DRV-->>K: data ready
    K-->>App: return data (process → ready)
```

## 2. Device driver की स्थिति

```mermaid
flowchart TB
    APP[User applications] --> SC[System call interface]
    SC --> IO[Kernel I/O subsystem<br/>buffering, caching, scheduling, spooling]
    IO --> D1[Disk driver] & D2[Keyboard driver] & D3[Network driver] & D4[Printer driver]
    D1 --> C1[Disk controller] --> H1[(Disk)]
    D2 --> C2[USB controller] --> H2[Keyboard]
    D3 --> C3[NIC] --> H3[Network]
    D4 --> C4[Printer port] --> H4[Printer]
```

## 3. Polling vs Interrupt vs DMA

```mermaid
flowchart LR
    subgraph Polling
      CPU1[CPU] -- "ready? ready? ready?" --> DEV1[Device]
    end
    subgraph Interrupt
      DEV2[Device] -- "interrupt when ready" --> CPU2[CPU]
    end
    subgraph DMA
      CPU3[CPU] -- "set up transfer" --> DMAC[DMA controller]
      DMAC <-- "block transfer" --> RAM[(RAM)]
      DMAC <--> DEV3[Device]
      DMAC -- "1 interrupt at end" --> CPU3
    end
```

## 4. Spooling

```mermaid
flowchart LR
    U1[User 1 print] --> SP[(Spool directory on disk<br/>queue: job1, job2, job3)]
    U2[User 2 print] --> SP
    U3[User 3 print] --> SP
    SP --> SD[Spooler daemon] --> PR[Printer<br/>one job at a time]
```

## 5. Blocking vs Non-blocking vs Async I/O

```
Blocking:      app ── read() ──────────[ waiting ... ]──────────► data   (process sleeps)

Non-blocking:  app ── read() → EAGAIN ── work ── read() → EAGAIN ── work ── read() → data

Async:         app ── aio_read() → returns ── keeps working ...... ◄── callback: data ready
```

```mermaid
sequenceDiagram
    participant A as App
    participant K as Kernel
    Note over A,K: Blocking
    A->>K: read()
    K-->>A: (blocked until data) data
    Note over A,K: Non-blocking
    A->>K: read() O_NONBLOCK
    K-->>A: EAGAIN (no data yet)
    A->>K: read() again
    K-->>A: data
    Note over A,K: Asynchronous
    A->>K: aio_read()
    K-->>A: returns immediately
    K-->>A: notification / callback when done
```

## 6. RAID levels

```
RAID 0 (striping)          RAID 1 (mirroring)
 Disk1   Disk2              Disk1   Disk2
 [A1]    [A2]               [A1]    [A1]
 [A3]    [A4]               [A2]    [A2]
 [A5]    [A6]               [A3]    [A3]

RAID 4 (dedicated parity)            RAID 5 (distributed parity)
 Disk1  Disk2  Disk3  Parity         Disk1  Disk2  Disk3  Disk4
 [A1]   [A2]   [A3]   [Ap]           [A1]   [A2]   [A3]   [Ap]
 [B1]   [B2]   [B3]   [Bp]           [B1]   [B2]   [Bp]   [B3]
 [C1]   [C2]   [C3]   [Cp]           [C1]   [Cp]   [C2]   [C3]
                                     [Dp]   [D1]   [D2]   [D3]

RAID 6 (double distributed parity)   RAID 10 (stripe of mirrors)
 D1    D2    D3    D4    D5           Mirror 1        Mirror 2
 [A1]  [A2]  [A3]  [Ap]  [Aq]         D1     D2       D3     D4
 [B1]  [B2]  [Bp]  [Bq]  [B3]         [A1]   [A1]     [A2]   [A2]
 [C1]  [Cp]  [Cq]  [C2]  [C3]         [A3]   [A3]     [A4]   [A4]
```

```mermaid
flowchart TB
    R[RAID] --> S[Striping → speed]
    R --> M[Mirroring → redundancy]
    R --> P[Parity → rebuild data]
    S --> R0[RAID 0]
    M --> R1[RAID 1]
    S --> R10[RAID 10]
    M --> R10
    S --> R5[RAID 5]
    P --> R5
    P --> R6[RAID 6]
```

## 7. RAID 10 की संरचना

```mermaid
flowchart TB
    R0[RAID 0 stripe] --> M1[RAID 1 mirror A]
    R0 --> M2[RAID 1 mirror B]
    M1 --> D1[(Disk 1)]
    M1 --> D2[(Disk 2)]
    M2 --> D3[(Disk 3)]
    M2 --> D4[(Disk 4)]
```
