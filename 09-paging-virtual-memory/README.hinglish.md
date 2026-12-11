# 09 — Paging, Segmentation & Virtual Memory

> Day 6, 7, 8, 12 ke topics + interview topics 11, 12, 20, 21, 27. Diagrams: [diagrams.md](diagrams.md)

---

## 1. Paging

**Paging** ek **non-contiguous** memory management scheme hai: process ki memory ko ek continuous block mein hone ki zarurat nahi hai. Isse **external fragmentation khatam ho jata hai**.

### Page aur Frame
- **Page:** **logical** memory ka fixed-size block (process side).
- **Frame:** **physical** memory ka fixed-size block (RAM side).
- **Page size = frame size** (power of 2, e.g., 4 KB).
- Koi bhi page **kisi bhi free frame** mein ja sakta hai.

### Logical address split
Logical address = **(page number p, page offset d)**
- Agar logical address space = 2^m aur page size = 2^n → **p = upper (m − n) bits**, **d = lower n bits**.

### Page table
- Har process ki ek. **Page number → frame number** map karti hai. RAM mein store hoti hai; iska address **Page Table Base Register (PTBR)** mein hota hai.
- **Page table entry (PTE)** ke fields: **frame number**, **valid/invalid (present) bit**, **protection bits** (R/W/X), **dirty (modified) bit**, **reference (accessed) bit**, caching disabled bit.

### Translation
`Physical address = frame_number × page_size + offset`

**Example:** page size = 1 KB (1024 B). Logical address = 2500.
- p = 2500 / 1024 = **2**, d = 2500 mod 1024 = **452**.
- Page table kehti hai page 2 → frame **5**.
- Physical = 5 × 1024 + 452 = **5572**.

### Pros / cons
- ✅ Koi external fragmentation nahi, easy allocation (koi bhi free frame), virtual memory support karta hai, pages share ho sakte hain (shared libraries).
- ❌ Last page mein **internal fragmentation** (avg ½ page), page table memory leti hai, har reference par **do memory accesses** (page table + data) → TLB se solve hota hai.

### Badi page tables — solutions
- **Multilevel (hierarchical) paging** — page table ko hi page karo (e.g., 2-level, x86-64 par 4-level).
- **Hashed page table** — page number ka hash.
- **Inverted page table** — poore system ke liye har **frame** ki ek entry (har page ki nahi).

---

## 2. TLB (Translation Lookaside Buffer)

- MMU ke andar ek chota, fast **hardware cache** (associative memory) jo **recent page → frame translations** store karta hai.
- **Working:**
  1. CPU (p, d) generate karta hai.
  2. MMU TLB mein p search karta hai (saari entries parallel mein).
  3. **TLB hit:** frame seedha mil jata hai → memory access (1 memory access).
  4. **TLB miss:** RAM mein page table padho (extra memory access), frame lo, **entry TLB mein daalo** (LRU wagairah se replace), phir memory access karo.
- Entries mein **ASID (Address-Space ID)** ho sakta hai taaki context switch par TLB ko poora flush na karna pade.

**TLB ke saath Effective Access Time (EAT):**
`EAT = h × (t_TLB + t_mem) + (1 − h) × (t_TLB + 2 × t_mem)`

Example: TLB = 20 ns, memory = 100 ns, hit ratio = 80% →
EAT = 0.8 × 120 + 0.2 × 220 = 96 + 44 = **140 ns** (TLB ke bina 200 ns).

---

## 3. Segmentation

- Memory **variable-size logical segments** mein divide hoti hai jo **programmer ke view** se match karte hain: code, data, stack, heap, functions, arrays.
- Logical address = **(segment number s, offset d)**.
- **Segment table** entry: **base** (start physical address) aur **limit** (length).
- **Translation:** agar `d < limit[s]` → physical = `base[s] + d`; warna **trap (segmentation fault)**.

**Example:** Segment 2: base = 4300, limit = 400. Logical (2, 53) → 4300 + 53 = **4353**. Logical (2, 500) → 500 ≥ 400 → **trap**.

| Paging | Segmentation |
|---|---|
| Fixed-size pages | Variable-size segments |
| Programmer ko invisible | Visible — program structure se match karta hai |
| Internal fragmentation | External fragmentation |
| Page table: frame number | Segment table: base + limit |
| Hardware page size decide karta hai | Compiler/user segment sizes decide karta hai |
| Faster, simpler | Protection & sharing ke liye better (per-segment) |

**Segmented paging:** har segment pages mein divide hota hai (Intel x86 legacy) — segmentation ka protection aur paging ka "no external fragmentation" dono combine karta hai.

---

## 4. Virtual Memory

- Ek technique jo process ko **tab bhi run hone deti hai jab wo poora RAM mein na ho**, aur har process ko ek **bahut bade, private address space** ka illusion deti hai (physical memory se bada).
- Sirf zaruri **pages** RAM mein rakhe jate hain; baaki disk par rehte hain (**swap space / backing store**).

**Benefits:**
1. RAM se bade programs bhi run ho sakte hain.
2. Memory mein zyada processes → higher degree of multiprogramming, CPU utilization.
3. Programs load/swap karne ke liye kam I/O (sirf jo chahiye wahi load karo).
4. Process isolation aur easy sharing (shared libraries, `fork()` copy-on-write).

**Kaise implement hota hai:** **demand paging** (sabse common) ya demand segmentation.

**Working:** CPU → logical address → MMU/TLB/page table → agar page present hai → physical memory; agar present nahi (valid bit = 0) → **page fault** → OS disk se page load karta hai → page table update → instruction restart.

---

## 5. Demand Paging

- **Page ko memory mein tabhi load karo jab uski zarurat ho (reference ho)** — "lazy loading".
- Ek **lazy swapper** use hota hai jise **pager** kehte hain (individual pages swap karta hai, poore processes nahi).
- Har PTE mein ek **valid–invalid bit** hota hai: `v` = memory mein hai, `i` = memory mein nahi hai (ya illegal).
- **Pure demand paging:** process ko memory mein **zero pages** ke saath start karo; har pehla access fault karta hai.

## 6. Pre-paging

- **Kai pages pehle se hi le aao** (jo jaldi use hone ke chances hain), e.g., process start hone par ya swapped process resume hone par (uska pichla **working set**).
- Shuru ke bahut saare page faults kam karta hai.
- Risk: agar pre-paged pages use nahi hue → I/O aur memory waste.

| Demand paging | Pre-paging |
|---|---|
| Page **sirf reference hone par** load karo | Pages reference hone se **pehle** load karo (prediction) |
| Start mein bahut page faults | Shuru ke page faults kam |
| Koi wasted load nahi | Unused pages bhi load ho sakte hain |
| Kam memory use hoti hai | Zyada memory use hoti hai |

---

## 7. Swapping vs Pager

| Swapper (swapping) | Pager (demand paging) |
|---|---|
| RAM aur disk ke beech **poora process** move karta hai | **Individual pages** move karta hai |
| Medium-term scheduler ka decision | Page faults se trigger hota hai |
| Heavy | Lightweight |

**Swap space:** disk par dedicated area (Linux swap partition, Windows `pagefile.sys`).

---

## 8. Page Fault

**Page fault** ek **trap** hai jo MMU tab raise karta hai jab process aise page ko access karta hai jo **abhi RAM mein nahi hai** (valid bit = `i`).

### Page fault handling steps
1. Process ek page reference karta hai → MMU page table check karta hai → **invalid bit** → **OS ko trap**.
2. OS check karta hai (PCB/internal table mein) ki reference **valid** hai ya nahi. Invalid → process terminate (segfault). Valid lekin memory mein nahi → aage badho.
3. Ek **free frame** dhundho (agar koi nahi hai → victim chunne ke liye **page replacement algorithm** chalao; agar victim dirty hai, to use disk par wapas likho).
4. Page ko frame mein load karne ke liye **disk read** schedule karo (process waiting mein jata hai; CPU dusre processes chalata hai).
5. I/O complete hone par **page table update karo** (frame number, valid bit = `v`).
6. Jis instruction ne fault kiya tha use **restart karo**.

### Page fault service time
- Page fault handle karne ka **total time** — trap, frame dhundhna, (dirty ho to victim wapas likhna), disk se page padhna, tables update karna, restart. Isme **disk I/O** (milliseconds) dominate karta hai.

**Page faults ke saath EAT:** `EAT = (1 − p) × ma + p × page_fault_service_time` (p = page fault rate)

Example: ma = 200 ns, PFST = 8 ms, p = 1/1000 →
EAT = 0.999 × 200 + 0.001 × 8,000,000 = 199.8 + 8000 ≈ **8.2 µs** → **40× slowdown!** Slowdown < 10% rakhne ke liye, p ko ~400,000 mein 1 se kam hona chahiye.

---

## 9. Page Replacement Algorithms

Jab page fault hota hai aur **koi frame free nahi hai**, to evict karne ke liye ek **victim page** chuno. Goal: **minimum page faults**.

**Reference string:** `7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1`, **3 frames**

| Algorithm | Rule | Page faults |
|---|---|---|
| **FIFO** | **Sabse purana** loaded page replace karo (queue) | **15** |
| **Optimal (OPT / MIN)** | Wo page replace karo jo **future mein sabse lambe time tak use nahi hoga** | **9** (minimum possible; future knowledge chahiye → sirf benchmark) |
| **LRU** | **Least recently used** page replace karo (past) | **12** |
| **LFU / MFU** | Least / most frequently used (counters) | — |
| **Second Chance (Clock)** | FIFO + reference bit; agar bit = 1 hai, use clear karke skip karo (second chance do) | LRU ko approximate karta hai |

**LRU implementation:** counters (har page ka timestamp) ya page numbers ka **stack**; hardware approximation: reference bits / clock.

### Belady's anomaly
- **FIFO** mein, **frames ki number badhane se page faults badh sakte hain**.
- Example: `1 2 3 4 1 2 5 1 2 3 4 5` → **3 frames = 9 faults**, **4 frames = 10 faults**.
- **Stack algorithms** (Optimal, LRU) mein Belady's anomaly **kabhi nahi** hoti.

---

## 10. Thrashing

- **Thrashing:** process **execute karne se zyada time paging (pages in/out swap karne) mein** lagata hai.
- **Cause:** degree of multiprogramming bahut high → har process ke paas **apne working set se kam frames** → lagatar page faults → CPU utilization girta hai → OS (galti se) aur processes add karta hai → aur bhi bura.
- **Symptoms:** bahut high page fault rate, high disk activity, bahut low CPU utilization.

### Thrashing handle karne ki techniques
1. **Working-set model:** working set = last Δ references mein reference hue pages. Har process ko uske working set ke liye kaafi frames do; agar Σ working sets > total frames → ek process ko **suspend** karo.
2. **Page-Fault Frequency (PFF):** page fault rate par upper aur lower bounds set karo. Upper se upar → zyada frames do; lower se neeche → frames wapas le lo. Agar free frames nahi hain → ek process suspend karo.
3. **Degree of multiprogramming kam karo** (medium-term scheduler processes ko swap out karta hai).
4. **Local replacement** — thrashing wala process dusron ke frames nahi chura sakta.
5. Aur RAM add karo.

---

## 11. Quick interview answers
- **Page vs frame?** Page = logical block; frame = physical block; dono same size.
- **TLB kyun?** Har reference par page table ke liye extra memory access se bachne ke liye.
- **Page fault kya hai?** Trap jab referenced page RAM mein nahi hota.
- **Demand paging vs pre-paging?** Reference par load vs pehle se load.
- **Best page replacement?** Optimal (theoretical); LRU practical best approximation hai.
- **Belady's anomaly?** Zyada frames → zyada faults, sirf FIFO-type algorithms mein.
- **Thrashing fix?** Working-set model, PFF, multiprogramming kam karo.
