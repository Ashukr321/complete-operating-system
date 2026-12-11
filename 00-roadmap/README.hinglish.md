# 00 — Operating System Roadmap

> `resources/Operating system day planing.pdf` (12-day plan) aur `resources/operating system interview topic.pdf` (47 interview topics) se banaya gaya hai.
> Is page ke diagrams: [diagrams.md](diagrams.md)

---

## 1. Operating System kya hai?

**Operating System (OS)** ek system software hai jo **user/applications** aur **computer hardware** ke beech mein baithta hai. Ye hardware resources (CPU, memory, disk, I/O devices) ko manage karta hai aur common services deta hai, taaki programs bina hardware details jaane run ho sakein.

**Simple definition (interview line):**
> "OS ek resource manager aur ek control program hai. Ye programs ko CPU, memory aur I/O fairly aur efficiently allocate karta hai, aur users ko machine use karne ke liye ek convenient interface deta hai."

### OS ke do views
| View | Matlab |
|---|---|
| **User view** | OS use karne mein easy hona chahiye (GUI, shell, convenience). |
| **System view** | OS ek **resource allocator** hai (CPU/memory/disk kisko milega) aur ek **control program** hai (errors aur misuse ko rokta hai). |

### OS ke goals
1. **Convenience** — computer ko use karna easy banana.
2. **Efficiency** — hardware resources ka achha use karna (CPU ko busy rakhna).
3. **Ability to evolve** — naye features add ho sakein bina purane features tode.
4. **Protection & security** — programs aur users ko ek dusre se isolate karna.

### Examples
Windows, Linux (Ubuntu, Fedora), macOS, Android, iOS, FreeRTOS (real-time), Unix.

---

## 2. Operating System ka Architecture

### 2.1 Computer system ka layered view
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
- **Kernel**: OS ka core. Hamesha memory mein resident rehta hai. **Kernel mode** (privileged) mein run hota hai. Process scheduling, memory, devices, system calls handle karta hai.
- **Shell**: user interface (command line jaise `bash`, `PowerShell`, ya GUI). Ye user ke commands padhta hai aur **system calls** ke through kernel se kaam karwata hai.

### 2.3 User mode vs Kernel mode (dual-mode operation)
- CPU mein ek **mode bit** hota hai: `1 = user mode`, `0 = kernel mode`.
- User programs **user mode** mein run hote hain — wo directly hardware ko touch nahi kar sakte.
- Jab program ko koi service chahiye (file read karna, process create karna), wo ek **system call** karta hai → ek **trap** CPU ko **kernel mode** mein switch karta hai → kernel kaam karta hai → wapas user mode mein return hota hai.
- Isse system buggy ya malicious programs se protect rehta hai.

### 2.4 OS structures (kernel architecture ke types)

| Structure | Kaise kaam karta hai | Pros | Cons | Example |
|---|---|---|---|---|
| **Simple / Monolithic-ish** | Koi clean separation nahi; apps hardware tak pahunch sakte hain | Fast, chhota | Unsafe, ek bug sab crash kar deta hai | MS-DOS |
| **Monolithic kernel** | Saari services (FS, drivers, memory, scheduling) ek bade kernel space mein | Bahut fast (kernel ke andar function calls) | Maintain karna mushkil; ek driver bug kernel crash kar sakta hai | Linux, traditional Unix |
| **Layered** | OS layers mein split hota hai; layer N sirf layer N-1 use karti hai | Debug aur verify karna easy | Slow (kai layers se guzarna padta hai); layers define karna mushkil | THE OS |
| **Microkernel** | Kernel mein sirf minimal cheezein (IPC, basic scheduling, memory); FS, drivers user-space servers ki tarah run hote hain | Reliable, secure, extend karna easy | Message passing ki wajah se slow (IPC overhead) | Minix, QNX, L4 |
| **Modular** | Core kernel + loadable kernel modules (LKMs) | Microkernel jaisa flexible, monolithic jaisa fast | Modules phir bhi kernel space mein run hote hain | Linux (modules), Solaris |
| **Hybrid** | Monolithic + microkernel ka mix | Speed aur modularity ka balance | Complex | Windows NT, macOS (XNU) |
| **Exokernel** | Kernel sirf hardware ko protect/multiplex karta hai; apps resources manage karte hain | Apps ko maximum control | App developers ke liye complex | MIT research |

### 2.5 OS ke main components (subsystems)
1. **Process management** — processes create/delete karna, scheduling, synchronization, deadlock handling.
2. **Memory management** — track karna kaun si memory kaun use kar raha hai, allocate/free, virtual memory.
3. **File management** — files, directories, permissions, disk par mapping.
4. **I/O / Device management** — device drivers, buffering, spooling.
5. **Secondary storage management** — free space management, disk scheduling, RAID.
6. **Protection & security** — access control, authentication.
7. **Networking** — sockets, protocols.
8. **User interface** — CLI, GUI.

---

## 3. Folder map (isi order mein padho)

| # | Folder | Kya cover karta hai |
|---|---|---|
| 00 | [00-roadmap](../00-roadmap) | OS kya hai, architecture, plan |
| 01 | [01-os-fundamentals](../01-os-fundamentals) | Functions, role, OS ke types, multiprogramming, multitasking, preemption |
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

## 4. Day-by-day plan (PDF se) → kahan padhna hai

| Day | Topics (plan se) | Folder(s) |
|---|---|---|
| **Day 1** | OS ke functions & main role, OS ke types, process states, multithreading & multitasking, memory hierarchy, multiprogramming, preemption vs non-preemption, process, schedulers ke types | 01, 03, 04, 08 |
| **Day 2** | Context switching, distributed & real-time OS, interrupts ke types, BIOS, system calls, PCB structure, CMOS (full form, working, "complementary" kyun), degree of multiprogramming | 02, 03, 12, 01 |
| **Day 3** | Process, process life cycle, PCB working, process table, scheduler & uske types, scheduling ke goals | 03, 05 |
| **Day 4** | **Revision** (Days 1–3) | — |
| **Day 5** | FCFS, Priority, Round Robin, SJF, SRTF, Multilevel Queue, threads, AT, BT, Gantt chart, CT, TAT, WT | 05, 04 |
| **Day 6** | Logical/physical address, base address, offset, MMU, contiguous allocation, fixed partitioning, internal fragmentation, dynamic allocation, fragmentation, virtual memory, deadlock, cache, compaction, free list, first/next/best/worst fit | 08, 07, 09 |
| **Day 7** | Page & frame, page table, TLB, segmentation, virtual memory | 09 |
| **Day 8** | Device driver, RAID, demand paging, IPC, clustering, swapping, pager, page fault, page fault service time, page replacement, thrashing | 11, 09, 06, 12 |
| **Day 9** | **Revision** (Days 5–8) | — |
| **Day 10** | Socket, zombie process, starvation, deadlock detection algorithm, compaction | 06, 03, 05, 07, 08 |
| **Day 11** | Semaphore, file types & access methods, internal vs external fragmentation, spooling, 32 vs 64-bit | 06, 10, 08, 11, 12 |
| **Day 12** | Demand paging vs pre-paging, physical vs logical address, scheduler vs dispatcher, preemptive vs non-preemptive, multicore vs multiprocessor | 09, 08, 03, 01, 12 |
| **Day 13** | **Final revision** | sab |

> *"Dheere progress karna, bilkul progress na karne se behtar hai."*

---

## 5. Interview topic checklist (PDF ke 47 topics)

- [ ] 1 OS ke functions → 01
- [ ] 2 OS ke types → 01
- [ ] 3 OS structure → 00 (yahi page)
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
- [ ] 23 Device driver & uska role → 11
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
- [ ] 47 RAID aur uske types → 11
