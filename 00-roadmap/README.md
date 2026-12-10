# 00 — Operating System Roadmap

> Built from `resources/Operating system day planing.pdf` (12-day plan) and `resources/operating system interview topic.pdf` (47 interview topics).
> Diagrams for this page: [diagrams.md](diagrams.md)

---

## 1. What is an Operating System?

An **Operating System (OS)** is system software that sits between the **user/applications** and the **computer hardware**. It manages hardware resources (CPU, memory, disk, I/O devices) and provides common services so that programs can run without knowing hardware details.

**Simple definition (interview line):**
> "An OS is a resource manager and a control program. It allocates CPU, memory and I/O to programs fairly and efficiently, and it gives users a convenient interface to use the machine."

### Two views of an OS
| View | Meaning |
|---|---|
| **User view** | OS should be easy to use (GUI, shell, convenience). |
| **System view** | OS is a **resource allocator** (who gets CPU/memory/disk) and a **control program** (prevents errors and misuse). |

### Goals of an OS
1. **Convenience** — make the computer easy to use.
2. **Efficiency** — use hardware resources well (keep CPU busy).
3. **Ability to evolve** — new features can be added without breaking old ones.
4. **Protection & security** — isolate programs and users from one another.

### Examples
Windows, Linux (Ubuntu, Fedora), macOS, Android, iOS, FreeRTOS (real-time), Unix.

---

## 2. Architecture of an Operating System

### 2.1 Layered view of a computer system
```
+-------------------------------------------+
|          Users                            |
+-------------------------------------------+
|  Application programs (browser, IDE ...)  |
+-------------------------------------------+
|  System programs (shell, compiler, GUI)   |
+-------------------------------------------+
|  OPERATING SYSTEM (Kernel)                |
|   process | memory | file | I/O | security|
+-------------------------------------------+
|  Hardware (CPU, RAM, Disk, I/O devices)   |
+-------------------------------------------+
```

### 2.2 Kernel vs Shell
- **Kernel**: the core of the OS. Always resident in memory. Runs in **kernel mode** (privileged). Handles process scheduling, memory, devices, system calls.
- **Shell**: the user interface (command line like `bash`, `PowerShell`, or a GUI). It reads user commands and asks the kernel to do work through **system calls**.

### 2.3 User mode vs Kernel mode (dual-mode operation)
- CPU has a **mode bit**: `1 = user mode`, `0 = kernel mode`.
- User programs run in **user mode** — they cannot directly touch hardware.
- When a program needs a service (read a file, create a process), it makes a **system call** → a **trap** switches the CPU to **kernel mode** → the kernel does the work → returns to user mode.
- This protects the system from buggy or malicious programs.

### 2.4 OS structures (types of kernel architecture)

| Structure | How it works | Pros | Cons | Example |
|---|---|---|---|---|
| **Simple / Monolithic-ish** | No clean separation; apps can reach hardware | Fast, small | Unsafe, one bug crashes all | MS-DOS |
| **Monolithic kernel** | All services (FS, drivers, memory, scheduling) in one big kernel space | Very fast (function calls inside kernel) | Hard to maintain; a driver bug can crash kernel | Linux, traditional Unix |
| **Layered** | OS split into layers; layer N uses only layer N-1 | Easy to debug and verify | Slower (pass through many layers); hard to define layers | THE OS |
| **Microkernel** | Only minimal things in kernel (IPC, basic scheduling, memory); FS, drivers run as user-space servers | Reliable, secure, easy to extend | Slower due to message passing (IPC overhead) | Minix, QNX, L4 |
| **Modular** | Core kernel + loadable kernel modules (LKMs) | Flexible like microkernel, fast like monolithic | Modules still run in kernel space | Linux (modules), Solaris |
| **Hybrid** | Mix of monolithic + microkernel | Balance of speed and modularity | Complex | Windows NT, macOS (XNU) |
| **Exokernel** | Kernel only protects/multiplexes hardware; apps manage resources | Maximum app control | Complex for app developers | MIT research |

### 2.5 Main components (subsystems) of an OS
1. **Process management** — create/delete processes, scheduling, synchronization, deadlock handling.
2. **Memory management** — track who uses which memory, allocate/free, virtual memory.
3. **File management** — files, directories, permissions, mapping to disk.
4. **I/O / Device management** — device drivers, buffering, spooling.
5. **Secondary storage management** — free space management, disk scheduling, RAID.
6. **Protection & security** — access control, authentication.
7. **Networking** — sockets, protocols.
8. **User interface** — CLI, GUI.

---

## 3. Folder map (study in this order)

| # | Folder | Covers |
|---|---|---|
| 00 | [00-roadmap](../00-roadmap) | What is OS, architecture, plan |
| 01 | [01-os-fundamentals](../01-os-fundamentals) | Functions, role, types of OS, multiprogramming, multitasking, preemption |
| 02 | [02-boot-bios-interrupts-system-calls](../02-boot-bios-interrupts-system-calls) | BIOS, CMOS, booting, dual boot, interrupts, system calls |
| 03 | [03-process-management](../03-process-management) | Process, states, PCB, process table, schedulers, dispatcher, context switch, zombie/orphan |
| 04 | [04-threads](../04-threads) | Threads, multithreading vs multitasking, user/kernel threads |
| 05 | [05-cpu-scheduling](../05-cpu-scheduling) | AT/BT/CT/TAT/WT, Gantt chart, FCFS, SJF, SRTF, Priority, RR, MLQ, starvation |
| 06 | [06-synchronization-ipc](../06-synchronization-ipc) | Concurrency, critical section, semaphore, mutex, IPC, sockets |
| 07 | [07-deadlock](../07-deadlock) | Deadlock conditions, RAG, prevention, avoidance (Banker's), detection, recovery |
| 08 | [08-memory-management](../08-memory-management) | Memory hierarchy, cache, logical/physical address, MMU, partitioning, fits, fragmentation, compaction |
| 09 | [09-paging-virtual-memory](../09-paging-virtual-memory) | Paging, TLB, segmentation, virtual memory, demand paging, page fault, replacement, thrashing |
| 10 | [10-file-systems](../10-file-systems) | File concept/types/attributes, access methods, directories, allocation, free space, mounting, FS types |
| 11 | [11-io-devices-storage](../11-io-devices-storage) | Device drivers, spooling, blocking vs non-blocking I/O, RAID |
| 12 | [12-advanced-systems](../12-advanced-systems) | Distributed OS, RTOS, clustering, multiprocessing, multicore, 32 vs 64-bit |

---

## 4. Day-by-day plan (from the PDF) → where to study it

| Day | Topics (from plan) | Folder(s) |
|---|---|---|
| **Day 1** | Functions & main role of OS, types of OS, process states, multithreading & multitasking, memory hierarchy, multiprogramming, preemption vs non-preemption, process, types of schedulers | 01, 03, 04, 08 |
| **Day 2** | Context switching, distributed & real-time OS, types of interrupts, BIOS, system calls, PCB structure, CMOS (full form, working, why "complementary"), degree of multiprogramming | 02, 03, 12, 01 |
| **Day 3** | Process, process life cycle, PCB working, process table, scheduler & its types, goals of scheduling | 03, 05 |
| **Day 4** | **Revision** (Days 1–3) | — |
| **Day 5** | FCFS, Priority, Round Robin, SJF, SRTF, Multilevel Queue, threads, AT, BT, Gantt chart, CT, TAT, WT | 05, 04 |
| **Day 6** | Logical/physical address, base address, offset, MMU, contiguous allocation, fixed partitioning, internal fragmentation, dynamic allocation, fragmentation, virtual memory, deadlock, cache, compaction, free list, first/next/best/worst fit | 08, 07, 09 |
| **Day 7** | Page & frame, page table, TLB, segmentation, virtual memory | 09 |
| **Day 8** | Device driver, RAID, demand paging, IPC, clustering, swapping, pager, page fault, page fault service time, page replacement, thrashing | 11, 09, 06, 12 |
| **Day 9** | **Revision** (Days 5–8) | — |
| **Day 10** | Socket, zombie process, starvation, deadlock detection algorithm, compaction | 06, 03, 05, 07, 08 |
| **Day 11** | Semaphore, file types & access methods, internal vs external fragmentation, spooling, 32 vs 64-bit | 06, 10, 08, 11, 12 |
| **Day 12** | Demand paging vs pre-paging, physical vs logical address, scheduler vs dispatcher, preemptive vs non-preemptive, multicore vs multiprocessor | 09, 08, 03, 01, 12 |
| **Day 13** | **Final revision** | all |

> *"Slow progress is better than no progress."*

---

## 5. Interview topic checklist (47 topics from the PDF)

- [ ] 1 Functions of OS → 01
- [ ] 2 Types of OS → 01
- [ ] 3 OS structure → 00 (this page)
- [ ] 4 Process states → 03
- [ ] 5 Thread → 04
- [ ] 6 Multithreading vs multitasking → 04
- [ ] 7 Context switching → 03
- [ ] 8 Memory hierarchy → 08
- [ ] 9 Memory management → 08
- [ ] 10 Static & dynamic memory partitioning → 08
- [ ] 11 Paging → 09
- [ ] 12 Segmentation → 09
- [ ] 13 Fragmentation → 08
- [ ] 14 Process scheduling → 05
- [ ] 15 File concept, types, attributes → 10
- [ ] 16 File system mounting → 10
- [ ] 17 Concurrency & synchronization → 06
- [ ] 18 Deadlock → 07
- [ ] 19 Deadlock characteristics / prevention → 07
- [ ] 20 Virtual memory → 09
- [ ] 21 Thrashing → 09
- [ ] 22 Distributed system → 12
- [ ] 23 Device driver & role → 11
- [ ] 24 Cache memory → 08
- [ ] 25 Multiprocessing → 12
- [ ] 26 RAID → 11
- [ ] 27 Demand paging → 09
- [ ] 28 RTOS → 12
- [ ] 29 IPC → 06
- [ ] 30 Clustering → 12
- [ ] 31 Socket → 06
- [ ] 32 Zombie process → 03
- [ ] 33 Starvation → 05
- [ ] 34 Deadlock detection algorithm → 07
- [ ] 35 Compaction → 08
- [ ] 36 Semaphore → 06
- [ ] 37 File access methods → 10
- [ ] 38 Internal vs external fragmentation → 08
- [ ] 39 Spooling → 11
- [ ] 40 32-bit vs 64-bit OS → 12
- [ ] 41 Boot & dual boot → 02
- [ ] 42 System calls → 02
- [ ] 43 Socket (video) → 06
- [ ] 44 Free space management → 10
- [ ] 45 File system types → 10
- [ ] 46 Blocking vs non-blocking I/O → 11
- [ ] 47 RAID and its types → 11
