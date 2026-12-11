# 00 — Operating System Roadmap

> `resources/Operating system day planing.pdf` (12-day plan) और `resources/operating system interview topic.pdf` (47 interview topics) से बनाया गया है।
> इस page के diagrams: [diagrams.md](diagrams.md)

---

## 1. Operating System क्या है?

**Operating System (OS)** एक system software है जो **user/applications** और **computer hardware** के बीच में बैठता है। यह hardware resources (CPU, memory, disk, I/O devices) को manage करता है और common services देता है, ताकि programs hardware की details जाने बिना run हो सकें।

**सरल परिभाषा (interview line):**
> "OS एक resource manager और एक control program है। यह programs को CPU, memory और I/O निष्पक्ष (fairly) और कुशलता से allocate करता है, और users को machine इस्तेमाल करने के लिए एक सुविधाजनक interface देता है।"

### OS के दो दृष्टिकोण (views)
| View | अर्थ |
|---|---|
| **User view** | OS इस्तेमाल करने में आसान होना चाहिए (GUI, shell, सुविधा)। |
| **System view** | OS एक **resource allocator** है (CPU/memory/disk किसे मिलेगा) और एक **control program** है (errors और दुरुपयोग को रोकता है)। |

### OS के लक्ष्य (Goals)
1. **Convenience (सुविधा)** — computer को इस्तेमाल करना आसान बनाना।
2. **Efficiency (दक्षता)** — hardware resources का अच्छा उपयोग करना (CPU को busy रखना)।
3. **Ability to evolve** — नए features जोड़े जा सकें, पुराने तोड़े बिना।
4. **Protection & security** — programs और users को एक-दूसरे से अलग (isolate) रखना।

### उदाहरण
Windows, Linux (Ubuntu, Fedora), macOS, Android, iOS, FreeRTOS (real-time), Unix.

---

## 2. Operating System का Architecture

### 2.1 Computer system का layered view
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
- **Kernel**: OS का core (मूल भाग)। हमेशा memory में resident रहता है। **Kernel mode** (privileged) में run होता है। Process scheduling, memory, devices, system calls handle करता है।
- **Shell**: user interface (command line जैसे `bash`, `PowerShell`, या GUI)। यह user के commands पढ़ता है और **system calls** के ज़रिए kernel से काम करवाता है।

### 2.3 User mode vs Kernel mode (dual-mode operation)
- CPU में एक **mode bit** होता है: `1 = user mode`, `0 = kernel mode`।
- User programs **user mode** में run होते हैं — वे सीधे hardware को touch नहीं कर सकते।
- जब किसी program को कोई service चाहिए (file पढ़ना, process create करना), तो वह एक **system call** करता है → एक **trap** CPU को **kernel mode** में switch करता है → kernel काम करता है → वापस user mode में return होता है।
- इससे system buggy या malicious programs से सुरक्षित रहता है।

### 2.4 OS structures (kernel architecture के प्रकार)

| Structure | कैसे काम करता है | फायदे | नुकसान | उदाहरण |
|---|---|---|---|---|
| **Simple / Monolithic-ish** | कोई साफ़ separation नहीं; apps hardware तक पहुँच सकते हैं | Fast, छोटा | Unsafe, एक bug सब कुछ crash कर देता है | MS-DOS |
| **Monolithic kernel** | सभी services (FS, drivers, memory, scheduling) एक बड़े kernel space में | बहुत fast (kernel के अंदर function calls) | Maintain करना कठिन; एक driver bug kernel को crash कर सकता है | Linux, traditional Unix |
| **Layered** | OS layers में बँटा होता है; layer N सिर्फ़ layer N-1 का उपयोग करती है | Debug और verify करना आसान | धीमा (कई layers से गुज़रना पड़ता है); layers define करना कठिन | THE OS |
| **Microkernel** | Kernel में केवल न्यूनतम चीज़ें (IPC, basic scheduling, memory); FS, drivers user-space servers के रूप में run होते हैं | Reliable, secure, extend करना आसान | Message passing के कारण धीमा (IPC overhead) | Minix, QNX, L4 |
| **Modular** | Core kernel + loadable kernel modules (LKMs) | Microkernel जैसा flexible, monolithic जैसा fast | Modules फिर भी kernel space में run होते हैं | Linux (modules), Solaris |
| **Hybrid** | Monolithic + microkernel का मिश्रण | Speed और modularity का संतुलन | Complex | Windows NT, macOS (XNU) |
| **Exokernel** | Kernel सिर्फ़ hardware को protect/multiplex करता है; apps resources manage करते हैं | Apps को अधिकतम control | App developers के लिए complex | MIT research |

### 2.5 OS के मुख्य components (subsystems)
1. **Process management** — processes create/delete करना, scheduling, synchronization, deadlock handling।
2. **Memory management** — track करना कि कौन सी memory कौन इस्तेमाल कर रहा है, allocate/free, virtual memory।
3. **File management** — files, directories, permissions, disk पर mapping।
4. **I/O / Device management** — device drivers, buffering, spooling।
5. **Secondary storage management** — free space management, disk scheduling, RAID।
6. **Protection & security** — access control, authentication।
7. **Networking** — sockets, protocols।
8. **User interface** — CLI, GUI।

---

## 3. Folder map (इसी क्रम में पढ़ें)

| # | Folder | क्या cover करता है |
|---|---|---|
| 00 | [00-roadmap](../00-roadmap) | OS क्या है, architecture, plan |
| 01 | [01-os-fundamentals](../01-os-fundamentals) | Functions, role, OS के प्रकार, multiprogramming, multitasking, preemption |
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

## 4. दिन-प्रतिदिन plan (PDF से) → कहाँ पढ़ना है

| Day | Topics (plan से) | Folder(s) |
|---|---|---|
| **Day 1** | OS के functions व मुख्य role, OS के प्रकार, process states, multithreading व multitasking, memory hierarchy, multiprogramming, preemption vs non-preemption, process, schedulers के प्रकार | 01, 03, 04, 08 |
| **Day 2** | Context switching, distributed व real-time OS, interrupts के प्रकार, BIOS, system calls, PCB structure, CMOS (full form, working, "complementary" क्यों), degree of multiprogramming | 02, 03, 12, 01 |
| **Day 3** | Process, process life cycle, PCB working, process table, scheduler व उसके प्रकार, scheduling के लक्ष्य | 03, 05 |
| **Day 4** | **Revision** (Days 1–3) | — |
| **Day 5** | FCFS, Priority, Round Robin, SJF, SRTF, Multilevel Queue, threads, AT, BT, Gantt chart, CT, TAT, WT | 05, 04 |
| **Day 6** | Logical/physical address, base address, offset, MMU, contiguous allocation, fixed partitioning, internal fragmentation, dynamic allocation, fragmentation, virtual memory, deadlock, cache, compaction, free list, first/next/best/worst fit | 08, 07, 09 |
| **Day 7** | Page व frame, page table, TLB, segmentation, virtual memory | 09 |
| **Day 8** | Device driver, RAID, demand paging, IPC, clustering, swapping, pager, page fault, page fault service time, page replacement, thrashing | 11, 09, 06, 12 |
| **Day 9** | **Revision** (Days 5–8) | — |
| **Day 10** | Socket, zombie process, starvation, deadlock detection algorithm, compaction | 06, 03, 05, 07, 08 |
| **Day 11** | Semaphore, file types व access methods, internal vs external fragmentation, spooling, 32 vs 64-bit | 06, 10, 08, 11, 12 |
| **Day 12** | Demand paging vs pre-paging, physical vs logical address, scheduler vs dispatcher, preemptive vs non-preemptive, multicore vs multiprocessor | 09, 08, 03, 01, 12 |
| **Day 13** | **Final revision** | सभी |

> *"धीमी प्रगति, कोई प्रगति न होने से बेहतर है।"*

---

## 5. Interview topic checklist (PDF के 47 topics)

- [ ] 1 OS के functions → 01
- [ ] 2 OS के प्रकार → 01
- [ ] 3 OS structure → 00 (यही page)
- [ ] 4 Process states → 03
- [ ] 5 Thread → 04
- [ ] 6 Multithreading vs multitasking → 04
- [ ] 7 Context switching → 03
- [ ] 8 Memory hierarchy → 08
- [ ] 9 Memory management → 08
- [ ] 10 Static व dynamic memory partitioning → 08
- [ ] 11 Paging → 09
- [ ] 12 Segmentation → 09
- [ ] 13 Fragmentation → 08
- [ ] 14 Process scheduling → 05
- [ ] 15 File concept, types, attributes → 10
- [ ] 16 File system mounting → 10
- [ ] 17 Concurrency व synchronization → 06
- [ ] 18 Deadlock → 07
- [ ] 19 Deadlock characteristics / prevention → 07
- [ ] 20 Virtual memory → 09
- [ ] 21 Thrashing → 09
- [ ] 22 Distributed system → 12
- [ ] 23 Device driver व उसका role → 11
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
- [ ] 41 Boot व dual boot → 02
- [ ] 42 System calls → 02
- [ ] 43 Socket (video) → 06
- [ ] 44 Free space management → 10
- [ ] 45 File system types → 10
- [ ] 46 Blocking vs non-blocking I/O → 11
- [ ] 47 RAID और उसके प्रकार → 11
