# 12 — Distributed OS, RTOS, Clustering, Multiprocessing, Multicore & 32 vs 64-bit

> Day 2, 8, 11, 12 topics + interview topics 22, 25, 28, 30, 40. Diagrams: [diagrams.md](diagrams.md)

---

## 1. Distributed Operating System

- A **distributed OS** manages a **collection of independent computers (nodes)** connected by a network and makes them appear to users as a **single coherent system**.
- Each node has **its own CPU and memory** (loosely coupled); they communicate by **message passing** over the network.

### Key features (transparency)
| Transparency | Meaning |
|---|---|
| **Access** | Local and remote resources accessed the same way |
| **Location** | User doesn't know where a resource is |
| **Migration** | Resources/processes can move without user noticing |
| **Replication** | Multiple copies look like one |
| **Concurrency** | Many users share resources safely |
| **Failure** | System keeps working when a node fails |

### Advantages
Resource sharing, **computation speed-up** (load sharing), **reliability / fault tolerance**, **scalability** (add nodes), communication.

### Disadvantages
Complex software, network failures/latency, security across network, difficult synchronization (no global clock — needs logical clocks like Lamport), hard debugging.

### Distributed OS vs Network OS
| Distributed OS | Network OS |
|---|---|
| Users see **one system** | Users are **aware of multiple machines** |
| Tightly integrated, same OS on all nodes | Each machine runs its own OS |
| High transparency | Low transparency |
| E.g., Amoeba, LOCUS, Plan 9 | E.g., Windows Server, Novell NetWare |

**Architectures:** client–server, peer-to-peer, three-tier/n-tier.
**Examples today:** Google's infrastructure, Hadoop/HDFS, Kubernetes clusters (distributed systems built on top of normal OSs).

---

## 2. Real-Time Operating System (RTOS)

- An OS that guarantees that tasks are completed **within strict time limits (deadlines)**. **Correctness = right result + on time.**
- Main measure: **predictability / determinism** and low **latency**, not throughput.

### Types
| Hard RTOS | Soft RTOS | Firm RTOS |
|---|---|---|
| Missing a deadline = **system failure** (catastrophic) | Missing a deadline = degraded quality, still acceptable | Late result is **useless** but not catastrophic |
| Airbags, pacemakers, flight control, ABS brakes, missile systems | Video streaming, online gaming, VoIP | Stock trading, multimedia frame decoding |

### Characteristics
- **Priority-based preemptive scheduling** (Rate Monotonic, Earliest Deadline First).
- **Minimal interrupt latency** and **dispatch latency**.
- Small footprint; often no virtual memory (avoids unpredictable page faults).
- **Priority inheritance** to avoid priority inversion.

### Examples
**VxWorks**, **FreeRTOS**, **QNX**, **RTLinux**, **Zephyr**, **ThreadX**, **µC/OS**.

| RTOS | General-purpose OS (GPOS) |
|---|---|
| Deterministic, deadline-driven | Fairness and throughput driven |
| Priority-based preemptive | Time-sharing, fair scheduling |
| Small, embedded | Large, feature-rich |
| E.g., FreeRTOS | E.g., Windows, Linux |

---

## 3. Clustering in OS

- A **cluster** is a group of **independent computers (nodes) linked by a high-speed LAN** that **work together as a single system** — typically sharing storage and running clustering software.
- Unlike multiprocessor systems, each node is a **complete computer** (loosely coupled).

### Types of clusters
| Type | Purpose | Example |
|---|---|---|
| **High-Availability (HA) / failover cluster** | If one node fails, another takes over (redundancy) | Database clusters, Windows Failover Cluster |
| **Load-balancing cluster** | Distribute requests among nodes | Web server farms |
| **High-Performance Computing (HPC) cluster** | Many nodes compute one big job in parallel | Scientific simulations, Beowulf clusters |

### Structure
- **Asymmetric clustering:** one node in **hot-standby** mode just monitors the active server; takes over on failure.
- **Symmetric clustering:** **all nodes run applications** and monitor each other — better resource use.

**Advantages:** high availability, scalability, performance, cost-effective (commodity hardware).
**Disadvantages:** complex management, network overhead, shared-storage consistency issues.

---

## 4. Multiprocessing / Multiprocessor System

- A system with **two or more CPUs (processors)** in **close communication**, sharing **memory, bus, clock and I/O** (**tightly coupled**).
- Also called **parallel systems**.

### Types
| Symmetric Multiprocessing (SMP) | Asymmetric Multiprocessing (AMP) |
|---|---|
| All CPUs are **peers**, each runs OS and user tasks | One **master** CPU controls; others are **slaves** with assigned tasks |
| Shared ready queue or per-CPU queues | Master schedules work |
| Most modern OSs (Windows, Linux) | Older systems, some embedded systems |

**Memory architecture:** **UMA** (Uniform Memory Access — all CPUs same access time) vs **NUMA** (Non-Uniform Memory Access — each CPU has faster local memory).

### Advantages
1. **Increased throughput** (more work in less time — though N CPUs give < N× speed due to overhead).
2. **Economy of scale** (share peripherals, storage, power).
3. **Increased reliability** — **graceful degradation / fault tolerance**: if one CPU fails, others continue.

### Issues
Cache coherence, **processor affinity** (keep a process on the same CPU for cache benefit), **load balancing** (push/pull migration), synchronization (spinlocks).

---

## 5. Multicore vs Multiprocessor

- **Multicore:** **one physical CPU chip** with **multiple cores** (each core = an independent processing unit with its own registers and L1/L2 cache; L3 usually shared).
- **Multiprocessor:** **multiple separate CPU chips** on the motherboard (each may itself be multicore).

| Multicore | Multiprocessor |
|---|---|
| Multiple cores on **one chip** | Multiple **separate CPU chips** |
| Faster on-chip communication | Communication over system bus/interconnect (slower) |
| Less power, less heat, cheaper | More power, more expensive |
| Single point of failure (the chip) | More reliable — one CPU can fail |
| Shared cache (L3) | Separate caches → cache coherence traffic |
| Laptops, phones, desktops | Servers, workstations |

**Hyper-threading / SMT:** one physical core exposes **two logical cores** by duplicating architectural state; better utilization of execution units while one thread stalls.

---

## 6. 32-bit vs 64-bit Architecture / OS

- **Bitness** = width of CPU **registers** and **memory addresses** (and typical data path).

| | 32-bit | 64-bit |
|---|---|---|
| Register width | 32 bits | 64 bits |
| Max addressable memory | **2³² = 4 GB** (practically ~3.2–3.5 GB usable on Windows; PAE allows more physical) | **2⁶⁴ = 16 EB** theoretically (current CPUs use 48–57 bits → 256 TB–128 PB) |
| Data processed per instruction | 4 bytes | 8 bytes |
| Number of general registers (x86) | 8 | 16 (x86-64) → fewer memory accesses |
| Performance | Slower for large data/memory-heavy apps | Faster, better multitasking with large RAM |
| Software compatibility | Runs only 32-bit apps | Runs 64-bit **and** 32-bit apps (WoW64 on Windows); can't run 16-bit apps |
| Drivers | 32-bit drivers | Needs **64-bit drivers** |
| Pointer size | 4 bytes | 8 bytes (programs use a bit more memory) |
| Security | Basic | Better (hardware DEP/NX, larger ASLR space, kernel patch protection) |
| Examples | Windows XP 32-bit, old Android | Windows 10/11, modern Linux, macOS (64-bit only) |

**Rule:** A **64-bit CPU can run a 32-bit or 64-bit OS**; a **32-bit CPU can run only a 32-bit OS**. A 64-bit OS needs a 64-bit CPU.

---

## 7. Quick interview answers
- **Distributed vs network OS?** Distributed = single-system image; network OS = users know about separate machines.
- **Hard vs soft RTOS?** Hard: deadline miss = failure; soft: deadline miss = degraded quality.
- **Cluster vs multiprocessor?** Cluster = separate computers over LAN (loosely coupled); multiprocessor = CPUs sharing memory in one machine (tightly coupled).
- **Multicore vs multiprocessor?** Cores on one chip vs multiple chips.
- **Why 4 GB limit on 32-bit?** 32-bit addresses can name only 2³² bytes = 4 GB.
