# 00 — Roadmap Diagrams

> Mermaid diagrams VS Code (Markdown Preview / "Markdown Preview Mermaid Support" extension) aur GitHub par render hote hain.

## 1. OS kahan baithta hai

```mermaid
flowchart TB
    U[Users] --> A[Application Programs<br/>browser, IDE, games]
    A --> S[System Programs<br/>shell, compiler, GUI]
    S --> OS[Operating System Kernel]
    OS --> H[Hardware<br/>CPU, RAM, Disk, I/O devices]
```

## 2. OS components (subsystems)

```mermaid
mindmap
  root((Operating System))
    Process Management
      Scheduling
      Synchronization
      Deadlock
    Memory Management
      Paging
      Segmentation
      Virtual Memory
    File Management
      Directories
      Access methods
      Allocation
    I/O Management
      Device drivers
      Spooling
      Buffering
    Storage Management
      Free space
      RAID
    Protection and Security
    User Interface
      CLI
      GUI
```

## 3. User mode → Kernel mode (system call)

```mermaid
sequenceDiagram
    participant P as User Process (mode bit = 1)
    participant K as Kernel (mode bit = 0)
    participant HW as Hardware
    P->>K: System call e.g. read() → TRAP
    Note over K: mode bit set to 0 (kernel mode)
    K->>HW: Access disk / device
    HW-->>K: Data / interrupt
    K-->>P: Return result
    Note over P: mode bit set to 1 (user mode)
```

## 4. Kernel architectures

```mermaid
flowchart LR
    subgraph Monolithic
      direction TB
      MA[Applications] --- MK[Kernel: Scheduler + Memory + FS + Drivers + IPC]
      MK --- MH[Hardware]
    end
    subgraph Microkernel
      direction TB
      UA[Applications] --- US[User-space servers: FS, Drivers, Network]
      US -- IPC messages --- UK[Microkernel: IPC + basic scheduling + memory]
      UK --- UH[Hardware]
    end
    subgraph Layered
      direction TB
      L5[Layer 5: User programs] --- L4[Layer 4: I/O]
      L4 --- L3[Layer 3: Console]
      L3 --- L2[Layer 2: Memory]
      L2 --- L1[Layer 1: CPU scheduling]
      L1 --- L0[Layer 0: Hardware]
    end
```

## 5. Learning roadmap (12 din)

```mermaid
flowchart LR
    D1[Day 1<br/>OS basics, types,<br/>process states] --> D2[Day 2<br/>Context switch, BIOS,<br/>CMOS, interrupts,<br/>system calls, PCB]
    D2 --> D3[Day 3<br/>Process life cycle,<br/>PCB, schedulers]
    D3 --> R1([Day 4<br/>Revision])
    R1 --> D5[Day 5<br/>CPU scheduling algos,<br/>threads, Gantt chart]
    D5 --> D6[Day 6<br/>Memory mgmt, fits,<br/>fragmentation, cache]
    D6 --> D7[Day 7<br/>Paging, TLB,<br/>segmentation, VM]
    D7 --> D8[Day 8<br/>Drivers, RAID, IPC,<br/>page fault, thrashing]
    D8 --> R2([Day 9<br/>Revision])
    R2 --> D10[Day 10<br/>Socket, zombie,<br/>starvation, deadlock detect]
    D10 --> D11[Day 11<br/>Semaphore, files,<br/>spooling, 32 vs 64]
    D11 --> D12[Day 12<br/>Demand vs pre-paging,<br/>scheduler vs dispatcher,<br/>multicore]
    D12 --> R3([Day 13<br/>Final Revision])
```

## 6. Folder dependency (kya kis se pehle seekhna hai)

```mermaid
flowchart TD
    F00[00 Roadmap] --> F01[01 Fundamentals]
    F01 --> F02[02 Boot / Interrupts / Syscalls]
    F01 --> F03[03 Process Mgmt]
    F03 --> F04[04 Threads]
    F03 --> F05[05 CPU Scheduling]
    F04 --> F06[06 Synchronization & IPC]
    F06 --> F07[07 Deadlock]
    F01 --> F08[08 Memory Mgmt]
    F08 --> F09[09 Paging & Virtual Memory]
    F08 --> F10[10 File Systems]
    F10 --> F11[11 I/O & Storage]
    F05 --> F12[12 Advanced Systems]
    F09 --> F12
```
