# 11 — I/O, Device Drivers, Spooling & RAID

> Day 8, 11 topics + interview topics 23, 26, 39, 46, 47. Diagrams: [diagrams.md](diagrams.md)

---

## 1. I/O System Overview

- I/O devices: **block devices** (disk, SSD — read/write fixed-size blocks, seekable), **character devices** (keyboard, mouse, serial — stream of bytes), **network devices** (sockets).
- Each device has a **device controller** (hardware) with registers: **status, control, data-in, data-out**.
- CPU talks to controllers by **port-mapped I/O** or **memory-mapped I/O**.

### Ways to do I/O
| Method | How | CPU involvement |
|---|---|---|
| **Programmed I/O (polling)** | CPU keeps checking device status | High (busy waiting) |
| **Interrupt-driven I/O** | Device interrupts CPU when ready | Medium (one interrupt per word/byte) |
| **DMA (Direct Memory Access)** | DMA controller transfers a whole block between device and RAM, interrupts once at the end | Low — best for large transfers |

### Kernel I/O subsystem services
**I/O scheduling**, **buffering** (store data in memory while transferring — handles speed mismatch), **caching** (keep copy of data in fast memory), **spooling**, **device reservation**, **error handling**, **I/O protection**.

---

## 2. Device Driver and Its Role

- A **device driver** is a **kernel-level software module** that knows how to **control a specific hardware device**. It translates **generic OS requests** (read block 50) into **device-specific commands** (controller register writes).
- Usually written by the hardware manufacturer; loaded as kernel modules (`.ko` in Linux, `.sys` in Windows).

### Role / functions
1. **Abstraction** — gives the OS a uniform interface (`open`, `read`, `write`, `ioctl`) regardless of device.
2. **Initialize** the device and controller.
3. **Translate** OS requests into device commands; **send** them to the controller.
4. **Handle interrupts** from the device (ISR part of driver).
5. **Data transfer** — between device and memory (often via DMA), with buffering.
6. **Error handling** — retry, report errors.
7. **Power management** — sleep/wake devices.

### Types
- **Kernel-mode drivers** (most — disk, network, GPU) vs **user-mode drivers** (some USB, printers — safer, crash doesn't kill OS).
- **Character drivers**, **block drivers**, **network drivers**.
- **Virtual device drivers** (for VMs, e.g., virtual network adapters).

**Flow:** Application → system call → kernel I/O subsystem → **device driver** → device controller → device → interrupt → driver → kernel → application.

---

## 3. Spooling

- **SPOOL = Simultaneous Peripheral Operations On-Line.**
- Data for a **slow device** (printer) is first written to a **buffer/queue on disk (spool)**; the device takes jobs from the spool **one by one** at its own speed.
- **Example:** Many users print at the same time → jobs go to the **print spooler queue** → printer prints them in order. Users can continue working immediately.

**How it works:**
1. Process writes output to a spool file on disk (fast).
2. Spooler daemon (`lpd`, Windows Print Spooler) queues jobs.
3. Device processes jobs from the queue in order (FIFO or priority).

**Advantages:** overlaps I/O of one job with computation of others → better CPU utilization; lets a **non-shareable device appear shareable** (helps prevent deadlock on printers); users don't wait for the slow device; jobs can be prioritized/cancelled.
**Disadvantages:** needs disk space; spool can become very large; extra disk I/O.

| Spooling | Buffering |
|---|---|
| Uses **disk** as a large buffer | Uses **main memory** buffer |
| Overlaps I/O of one job with computation of **other jobs** | Overlaps I/O and computation of the **same job** |
| Can hold many jobs | Limited by memory size |

---

## 4. Blocking vs Non-blocking I/O

| | Blocking (synchronous) I/O | Non-blocking I/O | Asynchronous I/O |
|---|---|---|---|
| Call behavior | Process is **suspended until I/O completes** | Call **returns immediately** with whatever data is available (maybe none / `EAGAIN`) | Call returns immediately; OS **notifies later** (callback/signal/event) when I/O is done |
| Process state | Running → Waiting | Stays running; must check/poll again | Stays running |
| Programming | Simple, easy to understand | More complex (loops, `select`/`poll`/`epoll`) | Most complex |
| Use case | Simple programs, one task per thread | Servers handling many connections, UI responsiveness | High-performance servers (IOCP, io_uring), Node.js |
| Example | `read()` on a socket waits for data | `read()` with `O_NONBLOCK` | `aio_read()`, Windows overlapped I/O |

**I/O multiplexing:** `select()`, `poll()`, `epoll()` (Linux), `kqueue` (BSD) — one thread watches many file descriptors and only reads those that are ready.

---

## 5. RAID (Redundant Array of Independent Disks)

- **RAID** combines **multiple physical disks** into **one logical unit** for **performance**, **reliability (redundancy)**, or both.
- Key techniques:
  - **Striping** — split data across disks → parallel I/O → speed.
  - **Mirroring** — duplicate data on two disks → redundancy.
  - **Parity** — store XOR-computed parity so lost data can be rebuilt.
- **Hardware RAID** (dedicated controller) vs **software RAID** (OS — Linux `mdadm`, Windows Storage Spaces).

### RAID levels

| Level | Technique | Min disks | Fault tolerance | Usable capacity | Performance | Use |
|---|---|---|---|---|---|---|
| **RAID 0** | Striping, no redundancy | 2 | **None** — 1 disk fails = all data lost | 100% | Fastest read & write | Gaming, temp/scratch data |
| **RAID 1** | Mirroring | 2 | 1 disk (per mirror) | 50% | Fast read, normal write | OS disks, small critical data |
| **RAID 2** | Bit-level striping + Hamming code | many | 1 | — | — | Obsolete |
| **RAID 3** | Byte-level striping + dedicated parity disk | 3 | 1 | (n−1)/n | Good sequential | Rare |
| **RAID 4** | Block-level striping + **dedicated** parity disk | 3 | 1 | (n−1)/n | Parity disk is a write bottleneck | Rare |
| **RAID 5** | Block-level striping + **distributed** parity | 3 | **1 disk** | (n−1)/n | Good read, slower write (parity calc) | File/app servers |
| **RAID 6** | Block striping + **double** distributed parity | 4 | **2 disks** | (n−2)/n | Slower write than RAID 5 | Large arrays, archives |
| **RAID 10 (1+0)** | **Mirror then stripe** | 4 | 1 per mirror pair (up to half the disks) | 50% | Very fast + redundant | Databases, high-performance servers |
| **RAID 01 (0+1)** | Stripe then mirror | 4 | Less tolerant than RAID 10 | 50% | Fast | Less common |

**Capacity example (4 × 1 TB disks):** RAID 0 = 4 TB, RAID 1 (2 pairs) / RAID 10 = 2 TB, RAID 5 = 3 TB, RAID 6 = 2 TB.

**Parity example (RAID 5):** D1 = 1010, D2 = 0110 → P = D1 ⊕ D2 = 1100. If D2 is lost: D2 = D1 ⊕ P = 1010 ⊕ 1100 = 0110 ✓.

> **RAID is not a backup** — it protects against disk failure, not against deletion, corruption, ransomware or fire.

---

## 6. Quick interview answers
- **Role of device driver?** Translate generic OS I/O requests into device-specific commands, handle device interrupts.
- **Spooling full form & example?** Simultaneous Peripheral Operations On-Line — print queue.
- **Blocking vs non-blocking?** Blocking waits for I/O; non-blocking returns immediately.
- **DMA why?** Transfer large blocks without CPU copying each byte.
- **RAID 5 vs RAID 10?** RAID 5: parity, more capacity, slower writes, 1 disk tolerance. RAID 10: mirroring + striping, faster, 50% capacity.
