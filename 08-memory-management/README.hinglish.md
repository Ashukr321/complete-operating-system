# 08 — Memory Management

> Day 1, 6, 10, 11, 12 ke topics + interview topics 8, 9, 10, 13, 24, 35, 38. Diagrams: [diagrams.md](diagrams.md)

---

## 1. Memory Hierarchy

Memory ek pyramid ki tarah arranged hoti hai: top par **faster, smaller, costlier**; bottom par **slower, larger, cheaper**.

| Level | Type | Typical size | Access time | Kaun manage karta hai |
|---|---|---|---|---|
| 1 | **CPU registers** | bytes–KB | < 1 ns | Compiler |
| 2 | **Cache (L1, L2, L3)** | KB–MB | 1–10 ns | Hardware |
| 3 | **Main memory (RAM)** | GB | 50–100 ns | OS |
| 4 | **SSD / Flash** | 100s GB–TB | ~10–100 µs | OS |
| 5 | **Magnetic disk (HDD)** | TB | ~5–10 ms | OS |
| 6 | **Tape / optical (backup)** | PB | seconds | OS/operator |

- Levels 1–3 **volatile** hain (power off hone par data chala jata hai); 4–6 **non-volatile** hain.
- **Hierarchy kyun?** Koi bhi ek memory ek saath fast, badi aur sasti nahi hoti. Hierarchy **locality of reference** use karke register jaisi speed lagbhag disk jaisi cost par deti hai:
  - **Temporal locality:** jo data abhi use hua hai, wo jaldi dobara use hone ke chances hain (loops).
  - **Spatial locality:** abhi use hue data ke paas wala data jaldi use hone ke chances hain (arrays).

---

## 2. Cache Memory

- **CPU aur RAM** ke beech ek choti, bahut fast memory (SRAM) jo **frequently used data/instructions ki copies** rakhti hai.
- **Cache hit:** data cache mein mil gaya. **Cache miss:** RAM mein jao, ek **block (cache line, e.g. 64 bytes)** cache mein laao.
- **Hit ratio** = hits / (hits + misses).
- **Average access time** = `h × Tc + (1 − h) × (Tc + Tm)` (ya simultaneous access ke liye `h·Tc + (1−h)·Tm`).
  - Example: Tc = 10 ns, Tm = 100 ns, h = 0.9 → 0.9×10 + 0.1×110 = **20 ns**.

### Levels
- **L1** — har core ke andar, I-cache aur D-cache mein split, sabse fast (~32–64 KB).
- **L2** — per core, thoda bada (~256 KB–1 MB).
- **L3** — saare cores ke beech shared (kai MB).

### Cache mapping techniques
| Mapping | Rule | Pros / Cons |
|---|---|---|
| **Direct mapped** | Block `j` → line `j mod (number of lines)` | Simple, fast; conflict misses bahut |
| **Fully associative** | Block **kisi bhi** line mein ja sakta hai | Sabse kam conflicts; search mehenga |
| **Set associative (k-way)** | Block → set `j mod sets`, set ke andar koi bhi line | Balance; sabse common (e.g., 8-way) |

### Write policies
- **Write-through:** cache **aur** RAM dono mein ek saath likho (simple, slower).
- **Write-back:** sirf cache mein likho; line evict hone par RAM mein likho (**dirty bit** use hota hai; faster).

### Replacement policies: LRU, FIFO, LFU, Random.

### Cache misses ke types (3 C's): **Compulsory** (pehla access), **Capacity** (cache bahut chota), **Conflict** (mapping collisions).

---

## 3. Memory Management — kya aur kyun

OS ka **memory manager**:
- Track rakhta hai ki **memory ke kaun se parts use ho rahe hain aur kiske dwara**.
- Processes ko memory **allocate** karta hai aur kaam khatam hone par **deallocate** karta hai.
- Processes ko ek dusre se **protect** karta hai.
- RAM aur disk ke beech data move karta hai (**swapping / paging**).
- Goal: kam se kam wasted memory ke saath maximum degree of multiprogramming.

---

## 4. Logical vs Physical Address

| Logical (virtual) address | Physical address |
|---|---|
| Program run hote waqt **CPU** generate karta hai | **RAM** mein actual address (memory unit ko dikhta hai) |
| **User/program** ko visible hota hai | User ko visible nahi hota |
| Sabka set = **logical address space** | Sabka set = **physical address space** |
| Physical memory se bada ho sakta hai (virtual memory) | RAM size se limited |
| **MMU** isko physical mein convert karta hai | Memory access karne ke liye use hone wali final location |

**Compile-time** aur **load-time** binding mein logical = physical hota hai. **Execution-time** binding (modern OSs) mein dono alag hote hain aur MMU run time par translate karta hai.

### Base address (relocation register)
- Wo **starting physical address** jahan process RAM mein load hota hai. **Base / relocation register** mein store hota hai.
- **Limit register:** process ki address range ka size (protection ke liye).

### Offset
- **Offset (displacement)** = kisi block/segment/page ke **start se** ek byte ki doori.
- `Physical address = Base address + Offset` (contiguous) ya `Frame base + offset` (paging).

**Example:** base = 14000, limit = 3000, logical address = 346 → check 346 < 3000 ✓ → physical = 14000 + 346 = **14346**. Logical 3500 → ≥ limit → **trap: addressing error** (segmentation fault).

---

## 5. Memory Management Unit (MMU)

- Ek **hardware unit** (CPU ke andar) jo **run time par logical addresses ko physical addresses mein translate** karta hai.
- **Working (simple relocation scheme):**
  1. CPU logical address `L` generate karta hai.
  2. MMU `L` ko **limit register** se compare karta hai → agar `L ≥ limit` → OS ko trap.
  3. Warna MMU **relocation (base) register** add karta hai: `physical = base + L`.
  4. Physical address memory ko jata hai.
- **Paging** ke saath, MMU address ko (page number, offset) mein split karta hai, frame paane ke liye **page table / TLB** lookup karta hai. (Folder 09 dekho.)
- Ye **protection** (read/write/execute bits) bhi enforce karta hai aur **page faults** raise karta hai.

---

## 6. Memory Allocation Methods (physical memory mein)

```
Memory allocation
├── Contiguous
│   ├── Fixed (static) partitioning
│   └── Variable (dynamic) partitioning  → first / next / best / worst fit
└── Non-contiguous
    ├── Paging
    ├── Segmentation
    └── Segmented paging
```

### 6.1 Contiguous memory allocation
- Har process ko memory ka **ek single continuous block** milta hai.
- Protection ke liye base + limit registers use hote hain.
- Simple, fast address translation, lekin **fragmentation** ki problem hoti hai aur poora process memory mein hona chahiye.

### 6.2 Fixed (static) partitioning
- Memory **boot time par fixed partitions** mein divide hoti hai (sizes equal ya unequal ho sakte hain). Har partition mein **ek process** hota hai.
- **Working:** process ko aise partition mein rakha jata hai jo uske liye kaafi bada ho; partition ke andar ki unused space waste hoti hai.
- **Problems:**
  1. **Internal fragmentation** — partition ke andar unused space.
  2. **Process size par limit** — sabse bade partition se bada process run nahi ho sakta.
  3. **Degree of multiprogramming par limit** — partitions ki sankhya.
  4. External fragmentation bhi ho sakta hai (free partitions waiting processes ke liye bahut chote).
- **Example:** 4 MB ke partitions; 3 MB ka process → 1 MB internal fragmentation.

### 6.3 Dynamic (variable) partitioning
- Partitions **run time par create** hote hain, **bilkul utne size ke jitna process ko chahiye**.
- **Koi internal fragmentation nahi**; processes ki number/size par koi limit nahi (total RAM ke alawa).
- **Problem:** jaise-jaise processes nikalte hain, memory **bahut saare chote holes** ban jati hai → **external fragmentation**.
- Allocate/deallocate karna mushkil; ek **free list** aur ek allocation strategy chahiye.

### 6.4 Free list
- OS dwara maintain ki gayi **free memory blocks (holes) ki linked list**. Har node **start address aur size** store karta hai (aur next hole ka pointer).
- Allocation par: suitable hole dhundho (fit algorithm se), use split karo.
- Deallocation par: block wapas add karo aur **adjacent holes ko coalesce (merge) karo**.
- Alternative: **bitmap** (har allocation unit ke liye ek bit).

### 6.5 Placement algorithms (fits)

**Example:** Free holes = **100, 500, 200, 300, 600 KB** (isi order mein). Requests: **212, 417, 112, 426 KB**.

| Algorithm | Rule | Result |
|---|---|---|
| **First Fit** | **Shuru se** scan karo; **pehla** kaafi bada hole le lo | 212→500 (288 bacha), 417→600 (183 bacha), 112→288 (176 bacha), **426 ko wait karna padega** |
| **Next Fit** | First fit jaisa, lekin scan **wahan se shuru karo jahan pichli search ruki thi** (circular) | 212→500, 417→600, 112→ 600 mein bache 183 mein (71 bacha), **426 ko wait karna padega** |
| **Best Fit** | **Poori list** search karo; jo fit ho uska **sabse chota** hole lo | 212→300 (88), 417→500 (83), 112→200 (88), 426→600 (174) — **sab fit** |
| **Worst Fit** | Poori list search karo; **sabse bada** hole lo | 212→600 (388), 417→500 (83), 112→388 (276), **426 ko wait karna padega** |

| | Speed | Leftover holes | Notes |
|---|---|---|---|
| First fit | Fast | Chote holes start mein jama hote hain | Practice mein generally overall best |
| Next fit | Fastest | Allocation evenly spread hota hai | First fit se thoda worse fragmentation |
| Best fit | Slow (full scan jab tak sorted na ho) | **Tiny unusable holes** banata hai | Har allocation par sabse kam memory waste |
| Worst fit | Slow (full scan) | Bade holes chhodta hai jo baad mein use ho sakein | Practice mein usually worst |

---

## 7. Fragmentation

**Fragmentation** = free memory hai lekin **effectively use nahi ho sakti**.

| Internal fragmentation | External fragmentation |
|---|---|
| Allocated block ke **andar** wasted space | Allocated blocks ke **beech** wasted space |
| Allocated block > requested size | Total free memory kaafi hai, lekin **contiguous nahi** |
| **Fixed partitioning, paging** (last page) mein hota hai | **Dynamic partitioning, segmentation** mein hota hai |
| Fix: chote/variable block sizes, best fit | Fix: **compaction**, paging, segmentation with paging |
| Example: 4 KB page, process ko 4097 B chahiye → doosra page 4095 B waste karta hai | 50 KB + 30 KB + 40 KB ke holes = 120 KB free, lekin 100 KB ka process fit nahi ho sakta |

**50-percent rule** (first fit): N allocated blocks ke liye, lagbhag **0.5 N** blocks external fragmentation mein lost ho jate hain (≈ ek-tihai memory unusable).

---

## 8. Compaction (Memory ka defragmentation)

- **Compaction** = **saare allocated processes ko memory ke ek end par shuffle (move) karna** taaki saare free holes merge hokar **ek bada contiguous free block** ban jayein.
- **Kyun chahiye?** **External fragmentation** solve karne ke liye — taaki bada process load ho sake, bhale hi free memory bikhri hui thi.
- **Requirements:** **dynamic relocation** (execution-time binding) — process move karne ke baad sirf uska base register change hota hai.
- **Drawbacks:** **bahut mehenga** (memory copy karna, CPU busy, processes paused); static relocation ke saath possible nahi; chal raha I/O isse tricky bana deta hai.
- **Alternatives:** paging aur segmentation (non-contiguous allocation allow karte hain → compact karne ki zarurat nahi).
- **Disk defragmentation** wahi idea hai jo HDD par files par apply hota hai (file ke blocks ko ek saath rakho taaki reads fast ho). SSD par zarurat nahi.

---

## 9. Swapping

- Poore process ko **RAM se disk (swap space / backing store) par bahar** le jana aur baad mein **wapas andar** laana.
- Memory free karne ya multiprogramming badhane ke liye **medium-term scheduler** ye karta hai.
- **Swap time** zyadatar **transfer time** hota hai ∝ process size. (Details folder 09 mein.)

---

## 10. Quick interview answers
- **Memory hierarchy kyun?** Locality use karke sasti memory ki cost par fast memory ki speed paana.
- **Logical vs physical address?** CPU-generated vs actual RAM address; MMU convert karta hai.
- **Address translation kaun karta hai?** MMU (hardware), base/limit ya page tables use karke.
- **Kaun sa fit best hai?** Best fit memory achhe se use karta hai lekin slow hai aur tiny holes chhodta hai; first fit usually sabse fast aur kaafi achha hai.
- **Internal vs external fragmentation?** Allocated block ke andar vs blocks ke beech.
- **External fragmentation kaise solve karein?** Compaction, paging, segmentation.
