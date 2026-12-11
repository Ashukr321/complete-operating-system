# 01 — OS Fundamentals

> Day 1 / Day 2 / Day 12 ke topics. Diagrams: [diagrams.md](diagrams.md)

---

## 1. Operating System ka main role

OS ke do main roles hote hain:
1. **Resource manager** — decide karta hai ki kis program ko CPU milega, kitni memory, kaunsa device, aur kitni der ke liye.
2. **Extended machine / interface** — ugly hardware details ko chhupata hai aur ek simple interface deta hai (disk sectors ki jagah files, raw CPU ki jagah processes).

**Interview line:** *"OS ka main role hai user aur hardware ke beech intermediary ki tarah kaam karna, resources ko efficiently manage karna, aur programs run karne ke liye ek convenient aur protected environment dena."*

---

## 2. Operating System ke Functions

| # | Function | OS kya karta hai |
|---|---|---|
| 1 | **Process management** | Processes create/terminate karna, CPU schedule karna, processes ko synchronize karna, deadlocks handle karna. |
| 2 | **Memory management** | Used/free memory track karna, allocate/deallocate karna, paging/virtual memory implement karna, ek process ki memory ko dusre se protect karna. |
| 3 | **File management** | Files aur directories create/delete karna, files ko disk par map karna, permissions manage karna. |
| 4 | **Device (I/O) management** | Drivers, buffering, caching, spooling ke through devices manage karna. |
| 5 | **Secondary storage management** | Free-space management, disk scheduling, storage allocation. |
| 6 | **Security & protection** | Authentication (passwords), authorization (permissions), isolation. |
| 7 | **Job accounting** | Har job/user ne kitna time aur resources use kiye, ye track karna. |
| 8 | **Error detection** | Hardware/software errors detect karna aur action lena. |
| 9 | **Coordination between software & users** | Compilers, interpreters, assemblers ko OS ke through resources milte hain. |
| 10 | **User interface** | CLI (shell) aur GUI. |
| 11 | **Networking / communication** | Sockets, protocols, IPC. |

---

## 3. Operating Systems ke types

### 3.1 Batch OS
- Users directly interact nahi karte. Similar needs wale jobs ko ek operator **batches** mein group karta hai aur ek ke baad ek run karta hai.
- **Pros:** bade repetitive jobs ke liye achha (payroll, bank statements).
- **Cons:** koi interaction nahi, I/O ke dauraan CPU idle baitha rehta hai, ek atka hua job baaki sabko block kar deta hai, debug karna mushkil.
- **Example:** early IBM mainframe systems.

### 3.2 Multiprogramming OS
- **Ek saath kai programs main memory mein rakhe jaate hain.** Jab running program I/O ka wait karta hai, CPU dusre ready program par switch kar deta hai.
- **Goal:** CPU utilization maximize karna (agar koi bhi job ready hai to CPU kabhi idle nahi).
- **Working:**
  1. OS multiple jobs ko memory mein load karta hai (job pool → memory).
  2. Ek job choose karke run karta hai.
  3. Jab us job ko I/O chahiye, use waiting mein bhej diya jaata hai; CPU dusra job utha leta hai.
  4. Jab I/O complete hota hai, pehla job phir se ready ho jaata hai.
- Ye usually **non-preemptive** hota hai — job tab tak chalta hai jab tak wo khud I/O ke liye wait nahi karta.

### 3.3 Multitasking / Time-sharing OS
- Multiprogramming ka logical extension. CPU jobs ke beech **itni fast** switch karta hai (**time slice / quantum** use karke) ki har user ko lagta hai uske paas apni machine hai.
- Ye **preemptive** hota hai — quantum khatam hone par timer interrupt CPU ko chheen leta hai.
- **Goal:** **response time** minimize karna.
- **Example:** Windows, Linux, macOS, Unix.
- **Working:**
  1. Har process ko ek chhota time quantum milta hai (e.g., 10–100 ms).
  2. Quantum ke end mein timer interrupt fire hota hai.
  3. OS current process ka state save karta hai (context switch) aur next wala load karta hai.
  4. Round-robin manner mein repeat hota hai.

### 3.4 Multiprocessing OS
- System mein **do ya zyada CPUs** hote hain jo memory aur bus share karte hain. Multiple processes sach mein **parallel** run hote hain.
- **Symmetric (SMP):** har CPU OS aur user processes ko barabar run karta hai.
- **Asymmetric (AMP):** ek master CPU control karta hai; baaki assigned tasks karte hain.
- **Pros:** zyada throughput, reliability (ek CPU fail ho to baaki chalte rehte hain).
- Multicore vs multiprocessor ke liye folder 12 dekho.

### 3.5 Distributed OS
- Network se connected kai independent computers user ko **ek single system** jaise dikhte hain. Har node ki apni memory aur CPU hoti hai.
- **Pros:** resource sharing, fault tolerance, scalability.
- **Example:** LOCUS, Amoeba; Hadoop/Kubernetes clusters mein modern ideas. (Details folder 12 mein.)

### 3.6 Network OS
- Server par run hota hai aur network par file sharing, printer sharing, user management provide karta hai. Users ko dusri machines ke baare mein **pata hota hai**.
- **Example:** Windows Server, Novell NetWare, Linux servers.

### 3.7 Real-Time OS (RTOS)
- **Strict deadline ke andar** respond karna zaroori hai.
- **Hard RTOS:** deadline miss = system failure (airbag, pacemaker, missile control).
- **Soft RTOS:** deadline miss hone se quality kam hoti hai lekin tolerable hai (video streaming, online games).
- **Example:** VxWorks, FreeRTOS, QNX. (Details folder 12 mein.)

### 3.8 Mobile / Embedded OS
- Mobile: Android, iOS — battery, touch, sensors ke liye optimized.
- Embedded: washing machines, routers jaise devices mein run hota hai; chhota aur fixed-purpose.

### 3.9 Real-world application use cases

| OS type | Aaj kahan use hota hai | Ye type kyun fit hota hai |
|---|---|---|
| **Batch** | Bank end-of-day settlement, payroll runs, nightly ETL / report jobs (cron, mainframe JCL, Spark batch jobs) | Huge volume, koi user wait nahi kar raha, jab systems idle hon tab run karo |
| **Multiprogramming** | Koi bhi server jo ek DB process ko busy rakhta hai jab dusra disk/network par wait kar raha ho | I/O waits ke dauraan CPU ko busy rakhta hai |
| **Multitasking / Time-sharing** | Tumhara laptop: browser + VS Code + Spotify ek saath; kai users dwara shared SSH servers | Fast response, har user/app ko lagta hai CPU uske paas hai |
| **Multiprocessing** | Web servers (har core par Nginx workers), databases, video rendering, multi-core servers par ML training | True parallelism → zyada throughput |
| **Distributed** | Google search, Kubernetes clusters, Hadoop/Spark, Cassandra, blockchain nodes | Ek machine se aage scale karo, node failures survive karo |
| **Network** | Office file/print servers, Windows Server par Active Directory login, NAS boxes | Central user management aur shared resources |
| **Hard RTOS** | Car airbag & ABS controllers, pacemakers, flight control, industrial robots, Mars rovers (VxWorks) | Late answer matlab galat answer |
| **Soft RTOS** | Video calls (Zoom), live streaming, online gaming, VoIP, stock trading feeds | Kabhi-kabhi delay sirf quality kam karta hai |
| **Mobile** | Android / iOS phones, smartwatches (Wear OS, watchOS) | Battery, touch, sensors, app sandboxing |
| **Embedded** | Smart TVs, routers, washing machines, IoT sensors, ATMs, POS terminals (embedded Linux, FreeRTOS, Zephyr) | Chhota, sasta, ek kaam reliably karta hai |

**Interview line:** "Phone ek mix hai — Android ek multiprocessor chip par chalne wala multitasking mobile OS hai, jabki uska modem ek alag RTOS run karta hai." Real systems usually kai types ko combine karte hain.

---

## 4. Multiprogramming vs Multitasking vs Multiprocessing

| Feature | Multiprogramming | Multitasking | Multiprocessing |
|---|---|---|---|
| Idea | Memory mein kai programs, jab ek I/O ka wait kare tab CPU switch karta hai | CPU tasks ke beech time slice se switch karta hai | Kai CPUs tasks ko parallel mein run karte hain |
| CPUs | 1 | 1 (ya zyada) | 2+ |
| Preemption | Usually non-preemptive | Preemptive (timer) | Dono mein se koi bhi |
| Goal | Max CPU utilization | Min response time | Max throughput / parallelism |
| User interaction | Focus nahi | Haan | Haan |

---

## 5. Degree of Multiprogramming

- **Definition:** ek time par **main memory mein present processes ki sankhya** (run hone ke liye ready).
- **Long-term scheduler** (job scheduler) isse control karta hai.
- Higher degree → better CPU utilization, **ek point tak**. Agar bahut zyada ho jaaye, to processes ko enough frames nahi milte → bahut zyada page faults → **thrashing** (CPU utilization sharply gir jaata hai). Folder 09 dekho.
- **Stable state:** process creation ka average rate = memory chhodne wale processes ka average rate.

---

## 6. Preemption vs Non-preemption

| | Preemptive | Non-preemptive |
|---|---|---|
| Matlab | OS running process se **zabardasti CPU le sakta hai** (timer interrupt, higher-priority arrival). | Ek baar process ko CPU mil gaya, to wo use **tab tak rakhta hai jab tak finish ya block na ho** (I/O ka wait). |
| Response time | Better | Worse (short jobs long jobs ke peeche wait kar sakte hain) |
| Overhead | Zyada context switches | Kam context switches |
| Starvation | Low-priority processes ke liye possible | Long job ke peeche short jobs ke liye possible (convoy effect) |
| Shared data | Synchronization chahiye (race conditions possible) | Simpler |
| Algorithms | Round Robin, SRTF, Preemptive Priority | FCFS, SJF, Non-preemptive Priority |

**Example:** Process A (burst 10) run ho raha hai. Process B (burst 2, higher priority) t=3 par aata hai.
- Preemptive → A t=3 par ruk jaata hai, B 3–5 run hota hai, A resume hota hai.
- Non-preemptive → A 10 tak run hota hai, phir B.

---

## 7. Quick interview answers
- **OS kya hai?** System software jo hardware resources manage karta hai aur programs ko services deta hai.
- **Kya OS ek process hai?** Kernel ek normal process nahi hai; ye kernel mode mein run hota hai aur system calls/interrupts ke through processes ki taraf se execute karta hai.
- **Multiprogramming vs multitasking?** Multiprogramming I/O wait par switch karta hai (utilization); multitasking time slice par switch karta hai (responsiveness).
- **Preemption kyun?** Responsiveness aur fairness guarantee karne ke liye; ek process ko CPU par kabza karne se rokta hai.
