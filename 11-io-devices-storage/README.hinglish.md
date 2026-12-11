# 11 — I/O, Device Drivers, Spooling & RAID

> Day 8, 11 ke topics + interview topics 23, 26, 39, 46, 47. Diagrams: [diagrams.md](diagrams.md)

---

## 1. I/O System Overview

- I/O devices: **block devices** (disk, SSD — fixed-size blocks read/write karte hain, seekable), **character devices** (keyboard, mouse, serial — bytes ka stream), **network devices** (sockets).
- Har device ka ek **device controller** (hardware) hota hai jisme registers hote hain: **status, control, data-in, data-out**.
- CPU controllers se **port-mapped I/O** ya **memory-mapped I/O** ke through baat karta hai.

### I/O karne ke tarike
| Method | Kaise | CPU involvement |
|---|---|---|
| **Programmed I/O (polling)** | CPU baar-baar device status check karta rehta hai | High (busy waiting) |
| **Interrupt-driven I/O** | Device ready hone pe CPU ko interrupt karta hai | Medium (har word/byte pe ek interrupt) |
| **DMA (Direct Memory Access)** | DMA controller poora block device aur RAM ke beech transfer karta hai, end mein sirf ek baar interrupt karta hai | Low — large transfers ke liye best |

### Kernel I/O subsystem services
**I/O scheduling**, **buffering** (transfer ke time data ko memory mein store karna — speed mismatch handle karta hai), **caching** (data ki copy fast memory mein rakhna), **spooling**, **device reservation**, **error handling**, **I/O protection**.

---

## 2. Device Driver aur Uska Role

- **Device driver** ek **kernel-level software module** hai jo jaanta hai ki **ek specific hardware device ko kaise control karna hai**. Ye **generic OS requests** (read block 50) ko **device-specific commands** (controller register writes) mein translate karta hai.
- Usually hardware manufacturer likhta hai; kernel modules ki tarah load hote hain (Linux mein `.ko`, Windows mein `.sys`).

### Role / functions
1. **Abstraction** — device chahe koi bhi ho, OS ko ek uniform interface (`open`, `read`, `write`, `ioctl`) deta hai.
2. Device aur controller ko **initialize** karta hai.
3. OS requests ko device commands mein **translate** karta hai; unhe controller ko **send** karta hai.
4. Device se aane wale **interrupts handle** karta hai (driver ka ISR part).
5. **Data transfer** — device aur memory ke beech (aksar DMA ke through), buffering ke saath.
6. **Error handling** — retry, errors report karna.
7. **Power management** — devices ko sleep/wake karna.

### Types
- **Kernel-mode drivers** (zyada tar — disk, network, GPU) vs **user-mode drivers** (kuch USB, printers — safer, crash hone pe OS nahi marta).
- **Character drivers**, **block drivers**, **network drivers**.
- **Virtual device drivers** (VMs ke liye, jaise virtual network adapters).

**Flow:** Application → system call → kernel I/O subsystem → **device driver** → device controller → device → interrupt → driver → kernel → application.

---

## 3. Spooling

- **SPOOL = Simultaneous Peripheral Operations On-Line.**
- **Slow device** (printer) ka data pehle **disk pe ek buffer/queue (spool)** mein likha jaata hai; device apni speed se spool se jobs **ek-ek karke** uthata hai.
- **Example:** Bahut saare users ek saath print karte hain → jobs **print spooler queue** mein jaati hain → printer unhe order mein print karta hai. Users turant apna kaam continue kar sakte hain.

**Kaise kaam karta hai:**
1. Process output ko disk pe ek spool file mein likhta hai (fast).
2. Spooler daemon (`lpd`, Windows Print Spooler) jobs ko queue karta hai.
3. Device queue se jobs ko order mein process karta hai (FIFO ya priority).

**Advantages:** ek job ka I/O doosre jobs ke computation ke saath overlap hota hai → better CPU utilization; ek **non-shareable device ko shareable jaisa dikhata hai** (printers pe deadlock rokne mein help karta hai); users ko slow device ka wait nahi karna padta; jobs ko prioritize/cancel kar sakte hain.
**Disadvantages:** disk space chahiye; spool bahut bada ho sakta hai; extra disk I/O.

| Spooling | Buffering |
|---|---|
| **Disk** ko ek bade buffer ki tarah use karta hai | **Main memory** buffer use karta hai |
| Ek job ka I/O **doosre jobs** ke computation ke saath overlap karta hai | **Same job** ke I/O aur computation ko overlap karta hai |
| Bahut saari jobs hold kar sakta hai | Memory size se limited |

---

## 4. Blocking vs Non-blocking I/O

| | Blocking (synchronous) I/O | Non-blocking I/O | Asynchronous I/O |
|---|---|---|---|
| Call behavior | Process **I/O complete hone tak suspend** rehta hai | Call jo bhi data available hai uske saath **turant return** hoti hai (shayad kuch nahi / `EAGAIN`) | Call turant return hoti hai; I/O done hone pe OS **baad mein notify** karta hai (callback/signal/event) |
| Process state | Running → Waiting | Running hi rehta hai; dobara check/poll karna padta hai | Running hi rehta hai |
| Programming | Simple, samajhna aasan | Zyada complex (loops, `select`/`poll`/`epoll`) | Sabse complex |
| Use case | Simple programs, har thread pe ek task | Bahut saare connections handle karne wale servers, UI responsiveness | High-performance servers (IOCP, io_uring), Node.js |
| Example | Socket pe `read()` data ka wait karta hai | `O_NONBLOCK` ke saath `read()` | `aio_read()`, Windows overlapped I/O |

**I/O multiplexing:** `select()`, `poll()`, `epoll()` (Linux), `kqueue` (BSD) — ek thread bahut saare file descriptors ko watch karta hai aur sirf unhe read karta hai jo ready hain.

---

## 5. RAID (Redundant Array of Independent Disks)

- **RAID** **multiple physical disks** ko **ek logical unit** mein combine karta hai — **performance**, **reliability (redundancy)**, ya dono ke liye.
- Key techniques:
  - **Striping** — data ko disks mein split karo → parallel I/O → speed.
  - **Mirroring** — data ko do disks pe duplicate karo → redundancy.
  - **Parity** — XOR se compute ki gayi parity store karo taaki lost data rebuild ho sake.
- **Hardware RAID** (dedicated controller) vs **software RAID** (OS — Linux `mdadm`, Windows Storage Spaces).

### RAID levels

| Level | Technique | Min disks | Fault tolerance | Usable capacity | Performance | Use |
|---|---|---|---|---|---|---|
| **RAID 0** | Striping, koi redundancy nahi | 2 | **None** — 1 disk fail = saara data lost | 100% | Sabse fast read & write | Gaming, temp/scratch data |
| **RAID 1** | Mirroring | 2 | 1 disk (har mirror mein) | 50% | Fast read, normal write | OS disks, chhota critical data |
| **RAID 2** | Bit-level striping + Hamming code | many | 1 | — | — | Obsolete |
| **RAID 3** | Byte-level striping + dedicated parity disk | 3 | 1 | (n−1)/n | Acchi sequential | Rare |
| **RAID 4** | Block-level striping + **dedicated** parity disk | 3 | 1 | (n−1)/n | Parity disk write bottleneck ban jaati hai | Rare |
| **RAID 5** | Block-level striping + **distributed** parity | 3 | **1 disk** | (n−1)/n | Accha read, slower write (parity calc) | File/app servers |
| **RAID 6** | Block striping + **double** distributed parity | 4 | **2 disks** | (n−2)/n | RAID 5 se slower write | Large arrays, archives |
| **RAID 10 (1+0)** | **Pehle mirror phir stripe** | 4 | Har mirror pair mein 1 (aadhi disks tak) | 50% | Bahut fast + redundant | Databases, high-performance servers |
| **RAID 01 (0+1)** | Pehle stripe phir mirror | 4 | RAID 10 se kam tolerant | 50% | Fast | Kam common |

**Capacity example (4 × 1 TB disks):** RAID 0 = 4 TB, RAID 1 (2 pairs) / RAID 10 = 2 TB, RAID 5 = 3 TB, RAID 6 = 2 TB.

**Parity example (RAID 5):** D1 = 1010, D2 = 0110 → P = D1 ⊕ D2 = 1100. Agar D2 lost ho jaaye: D2 = D1 ⊕ P = 1010 ⊕ 1100 = 0110 ✓.

> **RAID backup nahi hai** — ye disk failure se bachata hai, deletion, corruption, ransomware ya aag se nahi.

---

## 6. Quick interview answers
- **Device driver ka role?** Generic OS I/O requests ko device-specific commands mein translate karna, device interrupts handle karna.
- **Spooling full form & example?** Simultaneous Peripheral Operations On-Line — print queue.
- **Blocking vs non-blocking?** Blocking I/O ka wait karta hai; non-blocking turant return karta hai.
- **DMA kyun?** CPU ke har byte copy kiye bina large blocks transfer karne ke liye.
- **RAID 5 vs RAID 10?** RAID 5: parity, zyada capacity, slower writes, 1 disk tolerance. RAID 10: mirroring + striping, faster, 50% capacity.
