# 02 — Boot, BIOS, Interrupts व System Calls के Diagrams

## 1. Boot process

```mermaid
flowchart TD
    P[Power ON] --> B[CPU jumps to BIOS / UEFI in ROM]
    B --> POST[POST: test CPU, RAM, devices]
    POST --> C[Read settings from CMOS<br/>boot order, date, time]
    C --> F[Find bootable device]
    F --> MBR[Load MBR / GPT boot sector]
    MBR --> BL[Bootloader<br/>GRUB / Windows Boot Manager]
    BL -->|dual boot menu| K1[Linux kernel]
    BL --> K2[Windows kernel]
    K1 --> I[init / systemd starts services]
    K2 --> I2[smss / wininit starts services]
    I --> L[Login screen]
    I2 --> L
```

## 2. Dual boot disk layout

```
+-----+------------------+------------------+------------+
| MBR | Partition 1      | Partition 2      | Partition 3|
| /GPT| Windows (NTFS)   | Ubuntu (ext4)    | Swap/Data  |
+-----+------------------+------------------+------------+
   │
   └─► Bootloader (GRUB) menu:  1) Windows   2) Ubuntu
```

## 3. BIOS vs CMOS

```mermaid
flowchart LR
    BIOS[BIOS firmware<br/>program in ROM/flash] -- reads / writes settings --> CMOS[(CMOS RAM<br/>boot order, date/time,<br/>BIOS password)]
    BAT[Coin cell battery CR2032] -- keeps powered --> CMOS
    RTC[Real-Time Clock] --- CMOS
```

## 4. Interrupt handling

```mermaid
sequenceDiagram
    participant D as Device
    participant CPU
    participant IVT as Interrupt Vector Table
    participant ISR as Interrupt Service Routine
    CPU->>CPU: Executing process P
    D->>CPU: IRQ signal
    CPU->>CPU: Finish current instruction, save PC + registers
    CPU->>IVT: Look up ISR address
    IVT-->>CPU: Address of ISR
    CPU->>ISR: Run ISR (kernel mode)
    ISR-->>CPU: Done (IRET)
    CPU->>CPU: Restore state, resume P
```

## 5. Interrupts के प्रकार

```mermaid
flowchart TD
    I[Interrupts] --> HW[Hardware]
    I --> SW[Software]
    I --> EX[Exceptions / Traps]
    HW --> MI[Maskable<br/>keyboard, disk, network]
    HW --> NMI[Non-maskable<br/>power failure, memory error]
    HW --> T[Timer interrupt<br/>preemptive scheduling]
    SW --> SC[System call instruction<br/>syscall / int 0x80]
    EX --> E1[Divide by zero]
    EX --> E2[Page fault]
    EX --> E3[Invalid opcode]
```

## 6. System call का flow

```mermaid
sequenceDiagram
    participant App as User program
    participant Lib as C library (glibc)
    participant K as Kernel
    participant HW as Disk
    App->>Lib: printf / fread
    Lib->>K: write() / read() → syscall no. in register → TRAP
    Note over K: mode bit 1 → 0 (kernel mode)
    K->>K: System call table → handler
    K->>HW: Device access
    HW-->>K: Data
    K-->>Lib: Return value (mode bit → 1)
    Lib-->>App: Result
```

## 7. System calls के प्रकार

```mermaid
mindmap
  root((System Calls))
    Process control
      fork
      exec
      exit
      wait
    File management
      open
      read
      write
      close
    Device management
      ioctl
    Information maintenance
      getpid
      sleep
      time
    Communication
      pipe
      shmget
      socket
    Protection
      chmod
      chown
```

## 8. fork() tree (3 forks → 2³ = 8 processes, 7 children)

```mermaid
flowchart TD
    P0[P0 parent] --> P1[fork 1: P1]
    P0 --> P2[fork 2: P2]
    P0 --> P4[fork 3: P4]
    P1 --> P3[fork 2: P3]
    P1 --> P5[fork 3: P5]
    P2 --> P6[fork 3: P6]
    P3 --> P7[fork 3: P7]
```
