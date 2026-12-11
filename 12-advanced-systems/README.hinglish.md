# 12 — Distributed OS, RTOS, Clustering, Multiprocessing, Multicore & 32 vs 64-bit

> Day 2, 8, 11, 12 ke topics + interview topics 22, 25, 28, 30, 40. Diagrams: [diagrams.md](diagrams.md)

---

## 1. Distributed Operating System

- **Distributed OS** network se connected **independent computers (nodes) ke collection** ko manage karta hai aur users ko unhe ek **single coherent system** ki tarah dikhata hai.
- Har node ka **apna CPU aur memory** hota hai (loosely coupled); wo network pe **message passing** se communicate karte hain.

### Key features (transparency)
| Transparency | Matlab |
|---|---|
| **Access** | Local aur remote resources same tarike se access hote hain |
| **Location** | User ko nahi pata resource kahan hai |
| **Migration** | Resources/processes user ke notice kiye bina move ho sakte hain |
| **Replication** | Multiple copies ek jaisi dikhti hain |
| **Concurrency** | Bahut saare users resources safely share karte hain |
| **Failure** | Ek node fail hone pe bhi system kaam karta rehta hai |

### Advantages
Resource sharing, **computation speed-up** (load sharing), **reliability / fault tolerance**, **scalability** (nodes add karo), communication.

### Disadvantages
Complex software, network failures/latency, network ke across security, synchronization mushkil (koi global clock nahi — Lamport jaise logical clocks chahiye), debugging mushkil.

### Distributed OS vs Network OS
| Distributed OS | Network OS |
|---|---|
| Users ko **ek system** dikhta hai | Users ko **multiple machines ke baare mein pata** hota hai |
| Tightly integrated, saare nodes pe same OS | Har machine apna OS chalati hai |
| High transparency | Low transparency |
| E.g., Amoeba, LOCUS, Plan 9 | E.g., Windows Server, Novell NetWare |

**Architectures:** client–server, peer-to-peer, three-tier/n-tier.
**Aaj ke examples:** Google ka infrastructure, Hadoop/HDFS, Kubernetes clusters (normal OSs ke upar bane distributed systems).

---

## 2. Real-Time Operating System (RTOS)

- Aisa OS jo guarantee karta hai ki tasks **strict time limits (deadlines) ke andar** complete honge. **Correctness = sahi result + time pe.**
- Main measure: **predictability / determinism** aur low **latency**, throughput nahi.

### Types
| Hard RTOS | Soft RTOS | Firm RTOS |
|---|---|---|
| Deadline miss = **system failure** (catastrophic) | Deadline miss = quality degrade hoti hai, phir bhi acceptable | Late result **useless** hai par catastrophic nahi |
| Airbags, pacemakers, flight control, ABS brakes, missile systems | Video streaming, online gaming, VoIP | Stock trading, multimedia frame decoding |

### Characteristics
- **Priority-based preemptive scheduling** (Rate Monotonic, Earliest Deadline First).
- **Minimal interrupt latency** aur **dispatch latency**.
- Chhota footprint; aksar virtual memory nahi hoti (unpredictable page faults se bachne ke liye).
- Priority inversion se bachne ke liye **priority inheritance**.

### Examples
**VxWorks**, **FreeRTOS**, **QNX**, **RTLinux**, **Zephyr**, **ThreadX**, **µC/OS**.

| RTOS | General-purpose OS (GPOS) |
|---|---|
| Deterministic, deadline-driven | Fairness aur throughput driven |
| Priority-based preemptive | Time-sharing, fair scheduling |
| Chhota, embedded | Bada, feature-rich |
| E.g., FreeRTOS | E.g., Windows, Linux |

---

## 3. OS mein Clustering

- **Cluster** **high-speed LAN se linked independent computers (nodes)** ka group hai jo **ek single system ki tarah saath kaam karte hain** — typically storage share karte hain aur clustering software chalate hain.
- Multiprocessor systems ke unlike, har node ek **complete computer** hai (loosely coupled).

### Clusters ke types
| Type | Purpose | Example |
|---|---|---|
| **High-Availability (HA) / failover cluster** | Ek node fail ho to doosra take over kar leta hai (redundancy) | Database clusters, Windows Failover Cluster |
| **Load-balancing cluster** | Requests ko nodes mein distribute karna | Web server farms |
| **High-Performance Computing (HPC) cluster** | Bahut saare nodes ek bade job ko parallel mein compute karte hain | Scientific simulations, Beowulf clusters |

### Structure
- **Asymmetric clustering:** ek node **hot-standby** mode mein sirf active server ko monitor karta hai; failure pe take over karta hai.
- **Symmetric clustering:** **saare nodes applications chalate hain** aur ek doosre ko monitor karte hain — better resource use.

**Advantages:** high availability, scalability, performance, cost-effective (commodity hardware).
**Disadvantages:** complex management, network overhead, shared-storage consistency issues.

---

## 4. Multiprocessing / Multiprocessor System

- Aisa system jisme **do ya zyada CPUs (processors)** **close communication** mein hote hain, aur **memory, bus, clock aur I/O** share karte hain (**tightly coupled**).
- Inhe **parallel systems** bhi kehte hain.

### Types
| Symmetric Multiprocessing (SMP) | Asymmetric Multiprocessing (AMP) |
|---|---|
| Saare CPUs **peers** hain, har ek OS aur user tasks chalata hai | Ek **master** CPU control karta hai; baaki **slaves** hain jinhe tasks assign hote hain |
| Shared ready queue ya per-CPU queues | Master kaam schedule karta hai |
| Zyada tar modern OSs (Windows, Linux) | Purane systems, kuch embedded systems |

**Memory architecture:** **UMA** (Uniform Memory Access — saare CPUs ka same access time) vs **NUMA** (Non-Uniform Memory Access — har CPU ki apni faster local memory).

### Advantages
1. **Increased throughput** (kam time mein zyada kaam — lekin overhead ki wajah se N CPUs < N× speed dete hain).
2. **Economy of scale** (peripherals, storage, power share hote hain).
3. **Increased reliability** — **graceful degradation / fault tolerance**: ek CPU fail ho to baaki chalte rehte hain.

### Issues
Cache coherence, **processor affinity** (cache benefit ke liye process ko same CPU pe rakhna), **load balancing** (push/pull migration), synchronization (spinlocks).

---

## 5. Multicore vs Multiprocessor

- **Multicore:** **ek physical CPU chip** jisme **multiple cores** hote hain (har core = ek independent processing unit jiske apne registers aur L1/L2 cache hote hain; L3 usually shared).
- **Multiprocessor:** motherboard pe **multiple separate CPU chips** (har ek khud multicore ho sakta hai).

| Multicore | Multiprocessor |
|---|---|
| **Ek chip** pe multiple cores | Multiple **separate CPU chips** |
| Faster on-chip communication | System bus/interconnect pe communication (slower) |
| Kam power, kam heat, sasta | Zyada power, zyada mehenga |
| Single point of failure (chip) | Zyada reliable — ek CPU fail ho sakta hai |
| Shared cache (L3) | Separate caches → cache coherence traffic |
| Laptops, phones, desktops | Servers, workstations |

**Hyper-threading / SMT:** ek physical core architectural state duplicate karke **do logical cores** expose karta hai; jab ek thread stall hota hai tab execution units ka better utilization hota hai.

---

## 6. 32-bit vs 64-bit Architecture / OS

- **Bitness** = CPU **registers** aur **memory addresses** ki width (aur typical data path).

| | 32-bit | 64-bit |
|---|---|---|
| Register width | 32 bits | 64 bits |
| Max addressable memory | **2³² = 4 GB** (Windows pe practically ~3.2–3.5 GB usable; PAE zyada physical allow karta hai) | Theoretically **2⁶⁴ = 16 EB** (current CPUs 48–57 bits use karte hain → 256 TB–128 PB) |
| Har instruction mein process hone wala data | 4 bytes | 8 bytes |
| General registers ki sankhya (x86) | 8 | 16 (x86-64) → kam memory accesses |
| Performance | Large data/memory-heavy apps ke liye slower | Faster, large RAM ke saath better multitasking |
| Software compatibility | Sirf 32-bit apps chalata hai | 64-bit **aur** 32-bit apps chalata hai (Windows pe WoW64); 16-bit apps nahi chala sakta |
| Drivers | 32-bit drivers | **64-bit drivers** chahiye |
| Pointer size | 4 bytes | 8 bytes (programs thodi zyada memory use karte hain) |
| Security | Basic | Better (hardware DEP/NX, bada ASLR space, kernel patch protection) |
| Examples | Windows XP 32-bit, purana Android | Windows 10/11, modern Linux, macOS (sirf 64-bit) |

**Rule:** **64-bit CPU 32-bit ya 64-bit OS chala sakta hai**; **32-bit CPU sirf 32-bit OS chala sakta hai**. 64-bit OS ko 64-bit CPU chahiye.

---

## 7. Quick interview answers
- **Distributed vs network OS?** Distributed = single-system image; network OS = users ko alag-alag machines ke baare mein pata hota hai.
- **Hard vs soft RTOS?** Hard: deadline miss = failure; soft: deadline miss = quality degrade.
- **Cluster vs multiprocessor?** Cluster = LAN pe alag computers (loosely coupled); multiprocessor = ek machine mein memory share karne wale CPUs (tightly coupled).
- **Multicore vs multiprocessor?** Ek chip pe cores vs multiple chips.
- **32-bit pe 4 GB limit kyun?** 32-bit addresses sirf 2³² bytes = 4 GB ko name kar sakte hain.
