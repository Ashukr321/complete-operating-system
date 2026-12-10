# 09 — Paging, Segmentation & Virtual Memory

> Day 6, 7, 8, 12 topics + interview topics 11, 12, 20, 21, 27. Diagrams: [diagrams.md](diagrams.md)

---

## 1. Paging

**Paging** is a **non-contiguous** memory management scheme: a process's memory doesn't need to be in one continuous block. This **removes external fragmentation**.

### Page and Frame
- **Page:** fixed-size block of **logical** memory (process side).
- **Frame:** fixed-size block of **physical** memory (RAM side).
- **Page size = frame size** (power of 2, e.g., 4 KB).
- Any page can go into **any free frame**.

### Logical address split
A logical address = **(page number p, page offset d)**
- If logical address space = 2^m and page size = 2^n → **p = upper (m − n) bits**, **d = lower n bits**.

### Page table
- One per process. Maps **page number → frame number**. Stored in RAM; its address is in the **Page Table Base Register (PTBR)**.
- **Page table entry (PTE)** fields: **frame number**, **valid/invalid (present) bit**, **protection bits** (R/W/X), **dirty (modified) bit**, **reference (accessed) bit**, caching disabled bit.

### Translation
`Physical address = frame_number × page_size + offset`

**Example:** page size = 1 KB (1024 B). Logical address = 2500.
- p = 2500 / 1024 = **2**, d = 2500 mod 1024 = **452**.
- Page table says page 2 → frame **5**.
- Physical = 5 × 1024 + 452 = **5572**.

### Pros / cons
- ✅ No external fragmentation, easy allocation (any free frame), supports virtual memory, sharing pages (shared libraries).
- ❌ **Internal fragmentation** in the last page (avg ½ page), page table takes memory, **two memory accesses** per reference (page table + data) → solved by TLB.

### Large page tables — solutions
- **Multilevel (hierarchical) paging** — page the page table (e.g., 2-level, 4-level on x86-64).
- **Hashed page table** — hash of page number.
- **Inverted page table** — one entry per **frame** (not per page) for the whole system.

---

## 2. TLB (Translation Lookaside Buffer)

- A small, fast **hardware cache** (associative memory) inside the MMU that stores **recent page → frame translations**.
- **Working:**
  1. CPU generates (p, d).
  2. MMU searches the TLB for p (all entries in parallel).
  3. **TLB hit:** get frame directly → access memory (1 memory access).
  4. **TLB miss:** read page table in RAM (extra memory access), get frame, **put entry in TLB** (replace using LRU, etc.), then access memory.
- Entries may carry an **ASID (Address-Space ID)** so the TLB doesn't need full flush on context switch.

**Effective Access Time (EAT) with TLB:**
`EAT = h × (t_TLB + t_mem) + (1 − h) × (t_TLB + 2 × t_mem)`

Example: TLB = 20 ns, memory = 100 ns, hit ratio = 80% →
EAT = 0.8 × 120 + 0.2 × 220 = 96 + 44 = **140 ns** (vs 200 ns without TLB).

---

## 3. Segmentation

- Memory divided into **variable-size logical segments** matching the **programmer's view**: code, data, stack, heap, functions, arrays.
- Logical address = **(segment number s, offset d)**.
- **Segment table** entry: **base** (start physical address) and **limit** (length).
- **Translation:** if `d < limit[s]` → physical = `base[s] + d`; else **trap (segmentation fault)**.

**Example:** Segment 2: base = 4300, limit = 400. Logical (2, 53) → 4300 + 53 = **4353**. Logical (2, 500) → 500 ≥ 400 → **trap**.

| Paging | Segmentation |
|---|---|
| Fixed-size pages | Variable-size segments |
| Invisible to programmer | Visible — matches program structure |
| Internal fragmentation | External fragmentation |
| Page table: frame number | Segment table: base + limit |
| Hardware decides page size | Compiler/user decides segment sizes |
| Faster, simpler | Better for protection & sharing (per-segment) |

**Segmented paging:** each segment is divided into pages (Intel x86 legacy) — combines protection of segmentation with no external fragmentation of paging.

---

## 4. Virtual Memory

- A technique that lets a process **run even if it is not completely in RAM**, giving each process the illusion of a **very large, private address space** (larger than physical memory).
- Only needed **pages** are kept in RAM; the rest stay on disk (**swap space / backing store**).

**Benefits:**
1. Programs larger than RAM can run.
2. More processes in memory → higher degree of multiprogramming, CPU utilization.
3. Less I/O to load/swap programs (load only what's needed).
4. Process isolation and easy sharing (shared libraries, `fork()` copy-on-write).

**Implemented via:** **demand paging** (most common) or demand segmentation.

**Working:** CPU → logical address → MMU/TLB/page table → if page present → physical memory; if not present (valid bit = 0) → **page fault** → OS loads page from disk → update page table → restart instruction.

---

## 5. Demand Paging

- **Load a page into memory only when it is needed (referenced)** — "lazy loading".
- Uses a **lazy swapper** called a **pager** (swaps individual pages, not whole processes).
- Each PTE has a **valid–invalid bit**: `v` = in memory, `i` = not in memory (or illegal).
- **Pure demand paging:** start a process with **zero pages** in memory; every first access faults.

## 6. Pre-paging

- **Bring in several pages in advance** (that are likely to be used soon), e.g., on process start or when resuming a swapped process (its previous **working set**).
- Reduces the large number of initial page faults.
- Risk: if pre-paged pages aren't used → wasted I/O and memory.

| Demand paging | Pre-paging |
|---|---|
| Load page **only when referenced** | Load pages **before** they're referenced (prediction) |
| Many page faults at start | Fewer initial page faults |
| No wasted loads | May load unused pages |
| Less memory used | More memory used |

---

## 7. Swapping vs Pager

| Swapper (swapping) | Pager (demand paging) |
|---|---|
| Moves **entire process** between RAM and disk | Moves **individual pages** |
| Medium-term scheduler decision | Triggered by page faults |
| Heavy | Lightweight |

**Swap space:** dedicated area on disk (Linux swap partition, Windows `pagefile.sys`).

---

## 8. Page Fault

A **page fault** is a **trap** raised by the MMU when a process accesses a page that is **not currently in RAM** (valid bit = `i`).

### Page fault handling steps
1. Process references a page → MMU checks page table → **invalid bit** → **trap to OS**.
2. OS checks (in PCB/internal table) whether the reference is **valid**. Invalid → terminate process (segfault). Valid but not in memory → continue.
3. Find a **free frame** (if none → run a **page replacement algorithm** to choose a victim; if victim is dirty, write it back to disk).
4. Schedule a **disk read** to load the page into the frame (process goes to waiting; CPU runs others).
5. When I/O completes, **update page table** (frame number, valid bit = `v`).
6. **Restart the instruction** that caused the fault.

### Page fault service time
- The **total time to handle a page fault** — trap, find frame, (write victim back if dirty), read page from disk, update tables, restart. Dominated by **disk I/O** (milliseconds).

**EAT with page faults:** `EAT = (1 − p) × ma + p × page_fault_service_time` (p = page fault rate)

Example: ma = 200 ns, PFST = 8 ms, p = 1/1000 →
EAT = 0.999 × 200 + 0.001 × 8,000,000 = 199.8 + 8000 ≈ **8.2 µs** → **40× slowdown!** To keep slowdown < 10%, p must be < 1 in ~400,000.

---

## 9. Page Replacement Algorithms

When a page fault occurs and **no frame is free**, choose a **victim page** to evict. Goal: **minimum page faults**.

**Reference string:** `7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1`, **3 frames**

| Algorithm | Rule | Page faults |
|---|---|---|
| **FIFO** | Replace the **oldest** loaded page (queue) | **15** |
| **Optimal (OPT / MIN)** | Replace the page **not used for the longest time in the future** | **9** (minimum possible; needs future knowledge → benchmark only) |
| **LRU** | Replace the page **least recently used** (past) | **12** |
| **LFU / MFU** | Least / most frequently used (counters) | — |
| **Second Chance (Clock)** | FIFO + reference bit; if bit = 1, clear it and skip (give second chance) | approximates LRU |

**LRU implementation:** counters (timestamp per page) or a **stack** of page numbers; hardware approximation: reference bits / clock.

### Belady's anomaly
- In **FIFO**, **increasing the number of frames can increase page faults**.
- Example: `1 2 3 4 1 2 5 1 2 3 4 5` → **3 frames = 9 faults**, **4 frames = 10 faults**.
- **Stack algorithms** (Optimal, LRU) **never** suffer from Belady's anomaly.

---

## 10. Thrashing

- **Thrashing:** a process spends **more time paging (swapping pages in/out) than executing**.
- **Cause:** degree of multiprogramming too high → each process has **fewer frames than its working set** → constant page faults → CPU utilization drops → OS (wrongly) adds more processes → even worse.
- **Symptoms:** very high page fault rate, high disk activity, very low CPU utilization.

### Techniques to handle thrashing
1. **Working-set model:** working set = pages referenced in the last Δ references. Give each process enough frames for its working set; if Σ working sets > total frames → **suspend** a process.
2. **Page-Fault Frequency (PFF):** set upper and lower bounds on page fault rate. Above upper → give more frames; below lower → take frames away. If no free frames → suspend a process.
3. **Lower degree of multiprogramming** (medium-term scheduler swaps out processes).
4. **Local replacement** — a thrashing process can't steal frames from others.
5. Add more RAM.

---

## 11. Quick interview answers
- **Page vs frame?** Page = logical block; frame = physical block; same size.
- **Why TLB?** Avoid an extra memory access for the page table on every reference.
- **What is a page fault?** Trap when the referenced page is not in RAM.
- **Demand paging vs pre-paging?** Load on reference vs load in advance.
- **Best page replacement?** Optimal (theoretical); LRU is the practical best approximation.
- **Belady's anomaly?** More frames → more faults, only in FIFO-type algorithms.
- **Thrashing fix?** Working-set model, PFF, reduce multiprogramming.
