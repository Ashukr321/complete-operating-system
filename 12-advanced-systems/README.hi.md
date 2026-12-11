# 12 — Distributed OS, RTOS, Clustering, Multiprocessing, Multicore & 32 vs 64-bit

> Day 2, 8, 11, 12 के topics + interview topics 22, 25, 28, 30, 40. Diagrams: [diagrams.md](diagrams.md)

---

## 1. Distributed Operating System (वितरित ऑपरेटिंग सिस्टम)

- **Distributed OS** network से जुड़े **स्वतंत्र computers (nodes) के संग्रह** को manage करता है और users को उन्हें एक **single coherent system** की तरह दिखाता है।
- हर node का **अपना CPU और memory** होता है (loosely coupled); वे network पर **message passing** के द्वारा संवाद करते हैं।

### मुख्य विशेषताएँ (transparency)
| Transparency | अर्थ |
|---|---|
| **Access** | Local और remote resources एक ही तरीके से access होते हैं |
| **Location** | User को नहीं पता कि resource कहाँ है |
| **Migration** | Resources/processes user के ध्यान दिए बिना move हो सकते हैं |
| **Replication** | कई copies एक जैसी दिखती हैं |
| **Concurrency** | कई users resources को सुरक्षित रूप से share करते हैं |
| **Failure** | एक node fail होने पर भी system काम करता रहता है |

### फ़ायदे
Resource sharing, **computation speed-up** (load sharing), **reliability / fault tolerance**, **scalability** (nodes जोड़ें), communication।

### नुकसान
Complex software, network failures/latency, network के पार security, synchronization कठिन (कोई global clock नहीं — Lamport जैसे logical clocks चाहिए), debugging कठिन।

### Distributed OS vs Network OS
| Distributed OS | Network OS |
|---|---|
| Users को **एक system** दिखता है | Users को **कई machines के बारे में पता** होता है |
| Tightly integrated, सभी nodes पर एक ही OS | हर machine अपना OS चलाती है |
| High transparency | Low transparency |
| जैसे, Amoeba, LOCUS, Plan 9 | जैसे, Windows Server, Novell NetWare |

**Architectures:** client–server, peer-to-peer, three-tier/n-tier।
**आज के उदाहरण:** Google का infrastructure, Hadoop/HDFS, Kubernetes clusters (सामान्य OSs के ऊपर बने distributed systems)।

---

## 2. Real-Time Operating System (RTOS)

- ऐसा OS जो guarantee करता है कि tasks **सख़्त समय-सीमाओं (deadlines) के भीतर** पूरे होंगे। **Correctness = सही result + समय पर।**
- मुख्य माप: **predictability / determinism** और कम **latency**, throughput नहीं।

### Types (प्रकार)
| Hard RTOS | Soft RTOS | Firm RTOS |
|---|---|---|
| Deadline miss = **system failure** (विनाशकारी) | Deadline miss = quality घटती है, फिर भी स्वीकार्य | देर से आया result **बेकार** है पर विनाशकारी नहीं |
| Airbags, pacemakers, flight control, ABS brakes, missile systems | Video streaming, online gaming, VoIP | Stock trading, multimedia frame decoding |

### विशेषताएँ
- **Priority-based preemptive scheduling** (Rate Monotonic, Earliest Deadline First)।
- **न्यूनतम interrupt latency** और **dispatch latency**।
- छोटा footprint; अक्सर virtual memory नहीं होती (अप्रत्याशित page faults से बचने के लिए)।
- Priority inversion से बचने के लिए **priority inheritance**।

### उदाहरण
**VxWorks**, **FreeRTOS**, **QNX**, **RTLinux**, **Zephyr**, **ThreadX**, **µC/OS**।

| RTOS | General-purpose OS (GPOS) |
|---|---|
| Deterministic, deadline-driven | Fairness और throughput driven |
| Priority-based preemptive | Time-sharing, fair scheduling |
| छोटा, embedded | बड़ा, feature-rich |
| जैसे, FreeRTOS | जैसे, Windows, Linux |

---

## 3. OS में Clustering

- **Cluster** **high-speed LAN से जुड़े स्वतंत्र computers (nodes)** का समूह है जो **एक single system की तरह साथ काम करते हैं** — आमतौर पर storage share करते हैं और clustering software चलाते हैं।
- Multiprocessor systems के विपरीत, हर node एक **पूरा computer** है (loosely coupled)।

### Clusters के प्रकार
| Type | उद्देश्य | उदाहरण |
|---|---|---|
| **High-Availability (HA) / failover cluster** | एक node fail हो तो दूसरा उसका काम संभाल लेता है (redundancy) | Database clusters, Windows Failover Cluster |
| **Load-balancing cluster** | Requests को nodes में बाँटना | Web server farms |
| **High-Performance Computing (HPC) cluster** | कई nodes एक बड़े job को parallel में compute करते हैं | Scientific simulations, Beowulf clusters |

### Structure (संरचना)
- **Asymmetric clustering:** एक node **hot-standby** mode में केवल active server को monitor करता है; failure पर काम संभाल लेता है।
- **Symmetric clustering:** **सभी nodes applications चलाते हैं** और एक-दूसरे को monitor करते हैं — बेहतर resource उपयोग।

**फ़ायदे:** high availability, scalability, performance, cost-effective (commodity hardware)।
**नुकसान:** complex management, network overhead, shared-storage consistency issues।

---

## 4. Multiprocessing / Multiprocessor System

- ऐसा system जिसमें **दो या अधिक CPUs (processors)** **निकट संपर्क (close communication)** में होते हैं, और **memory, bus, clock और I/O** share करते हैं (**tightly coupled**)।
- इन्हें **parallel systems** भी कहते हैं।

### Types (प्रकार)
| Symmetric Multiprocessing (SMP) | Asymmetric Multiprocessing (AMP) |
|---|---|
| सभी CPUs **peers** (बराबर) हैं, हर एक OS और user tasks चलाता है | एक **master** CPU control करता है; बाकी **slaves** हैं जिन्हें tasks assign होते हैं |
| Shared ready queue या per-CPU queues | Master काम schedule करता है |
| अधिकतर आधुनिक OSs (Windows, Linux) | पुराने systems, कुछ embedded systems |

**Memory architecture:** **UMA** (Uniform Memory Access — सभी CPUs का समान access time) vs **NUMA** (Non-Uniform Memory Access — हर CPU की अपनी तेज़ local memory)।

### फ़ायदे
1. **बढ़ा हुआ throughput** (कम समय में अधिक काम — लेकिन overhead के कारण N CPUs < N× speed देते हैं)।
2. **Economy of scale** (peripherals, storage, power share होते हैं)।
3. **बढ़ी हुई reliability** — **graceful degradation / fault tolerance**: एक CPU fail हो तो बाकी चलते रहते हैं।

### Issues (समस्याएँ)
Cache coherence, **processor affinity** (cache लाभ के लिए process को उसी CPU पर रखना), **load balancing** (push/pull migration), synchronization (spinlocks)।

---

## 5. Multicore vs Multiprocessor

- **Multicore:** **एक physical CPU chip** जिसमें **कई cores** होते हैं (हर core = एक स्वतंत्र processing unit जिसके अपने registers और L1/L2 cache होते हैं; L3 आमतौर पर shared)।
- **Multiprocessor:** motherboard पर **कई अलग-अलग CPU chips** (हर एक स्वयं multicore हो सकता है)।

| Multicore | Multiprocessor |
|---|---|
| **एक chip** पर कई cores | कई **अलग CPU chips** |
| तेज़ on-chip communication | System bus/interconnect पर communication (धीमा) |
| कम power, कम heat, सस्ता | अधिक power, अधिक महँगा |
| Single point of failure (chip) | अधिक reliable — एक CPU fail हो सकता है |
| Shared cache (L3) | अलग caches → cache coherence traffic |
| Laptops, phones, desktops | Servers, workstations |

**Hyper-threading / SMT:** एक physical core architectural state को duplicate करके **दो logical cores** दिखाता है; जब एक thread रुकता (stall) है तब execution units का बेहतर उपयोग होता है।

---

## 6. 32-bit vs 64-bit Architecture / OS

- **Bitness** = CPU **registers** और **memory addresses** की चौड़ाई (width) (और सामान्य data path)।

| | 32-bit | 64-bit |
|---|---|---|
| Register width | 32 bits | 64 bits |
| Max addressable memory | **2³² = 4 GB** (Windows पर व्यावहारिक रूप से ~3.2–3.5 GB usable; PAE अधिक physical की अनुमति देता है) | सैद्धांतिक रूप से **2⁶⁴ = 16 EB** (वर्तमान CPUs 48–57 bits उपयोग करते हैं → 256 TB–128 PB) |
| हर instruction में process होने वाला data | 4 bytes | 8 bytes |
| General registers की संख्या (x86) | 8 | 16 (x86-64) → कम memory accesses |
| Performance | बड़े data/memory-heavy apps के लिए धीमा | तेज़, बड़ी RAM के साथ बेहतर multitasking |
| Software compatibility | केवल 32-bit apps चलाता है | 64-bit **और** 32-bit apps चलाता है (Windows पर WoW64); 16-bit apps नहीं चला सकता |
| Drivers | 32-bit drivers | **64-bit drivers** चाहिए |
| Pointer size | 4 bytes | 8 bytes (programs थोड़ी अधिक memory उपयोग करते हैं) |
| Security | Basic | बेहतर (hardware DEP/NX, बड़ा ASLR space, kernel patch protection) |
| उदाहरण | Windows XP 32-bit, पुराना Android | Windows 10/11, modern Linux, macOS (केवल 64-bit) |

**नियम:** **64-bit CPU 32-bit या 64-bit OS चला सकता है**; **32-bit CPU केवल 32-bit OS चला सकता है**। 64-bit OS को 64-bit CPU चाहिए।

---

## 7. Quick interview answers (त्वरित इंटरव्यू उत्तर)
- **Distributed vs network OS?** Distributed = single-system image; network OS = users को अलग-अलग machines के बारे में पता होता है।
- **Hard vs soft RTOS?** Hard: deadline miss = failure; soft: deadline miss = quality में गिरावट।
- **Cluster vs multiprocessor?** Cluster = LAN पर अलग computers (loosely coupled); multiprocessor = एक machine में memory share करने वाले CPUs (tightly coupled)।
- **Multicore vs multiprocessor?** एक chip पर cores vs कई chips।
- **32-bit पर 4 GB limit क्यों?** 32-bit addresses केवल 2³² bytes = 4 GB को address कर सकते हैं।
