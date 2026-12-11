# 09 — Paging, Segmentation और Virtual Memory

> Day 6, 7, 8, 12 के टॉपिक्स + इंटरव्यू टॉपिक्स 11, 12, 20, 21, 27. डायग्राम: [diagrams.md](diagrams.md)

---

## 1. Paging

**Paging** एक **non-contiguous** memory management scheme है: process की मेमोरी को एक continuous block में होने की ज़रूरत नहीं है। इससे **external fragmentation खत्म हो जाता है**।

### Page और Frame
- **Page:** **logical** memory का fixed-size block (process की तरफ़)।
- **Frame:** **physical** memory का fixed-size block (RAM की तरफ़)।
- **Page size = frame size** (2 की power, e.g., 4 KB)।
- कोई भी page **किसी भी free frame** में जा सकता है।

### Logical address का split
Logical address = **(page number p, page offset d)**
- अगर logical address space = 2^m और page size = 2^n → **p = upper (m − n) bits**, **d = lower n bits**।

### Page table
- हर process की एक। **Page number → frame number** map करती है। RAM में store होती है; इसका address **Page Table Base Register (PTBR)** में होता है।
- **Page table entry (PTE)** के fields: **frame number**, **valid/invalid (present) bit**, **protection bits** (R/W/X), **dirty (modified) bit**, **reference (accessed) bit**, caching disabled bit।

### Translation
`Physical address = frame_number × page_size + offset`

**उदाहरण:** page size = 1 KB (1024 B)। Logical address = 2500।
- p = 2500 / 1024 = **2**, d = 2500 mod 1024 = **452**।
- Page table के अनुसार page 2 → frame **5**।
- Physical = 5 × 1024 + 452 = **5572**।

### फायदे / नुकसान
- ✅ कोई external fragmentation नहीं, आसान allocation (कोई भी free frame), virtual memory को support करता है, pages share हो सकते हैं (shared libraries)।
- ❌ आखिरी page में **internal fragmentation** (औसतन ½ page), page table मेमोरी लेती है, हर reference पर **दो memory accesses** (page table + data) → TLB से हल होता है।

### बड़ी page tables — समाधान
- **Multilevel (hierarchical) paging** — page table को ही page करो (e.g., 2-level, x86-64 पर 4-level)।
- **Hashed page table** — page number का hash।
- **Inverted page table** — पूरे system के लिए हर **frame** की एक entry (हर page की नहीं)।

---

## 2. TLB (Translation Lookaside Buffer)

- MMU के अंदर एक छोटा, तेज़ **hardware cache** (associative memory) जो **हाल के page → frame translations** store करता है।
- **कार्यप्रणाली:**
  1. CPU (p, d) generate करता है।
  2. MMU TLB में p को search करता है (सभी entries parallel में)।
  3. **TLB hit:** frame सीधे मिल जाता है → memory access (1 memory access)।
  4. **TLB miss:** RAM में page table पढ़ो (extra memory access), frame लो, **entry को TLB में डालो** (LRU आदि से replace), फिर memory access करो।
- Entries में **ASID (Address-Space ID)** हो सकता है ताकि context switch पर TLB को पूरा flush न करना पड़े।

**TLB के साथ Effective Access Time (EAT):**
`EAT = h × (t_TLB + t_mem) + (1 − h) × (t_TLB + 2 × t_mem)`

उदाहरण: TLB = 20 ns, memory = 100 ns, hit ratio = 80% →
EAT = 0.8 × 120 + 0.2 × 220 = 96 + 44 = **140 ns** (TLB के बिना 200 ns)।

---

## 3. Segmentation

- मेमोरी **variable-size logical segments** में बाँटी जाती है जो **programmer के view** से मेल खाते हैं: code, data, stack, heap, functions, arrays।
- Logical address = **(segment number s, offset d)**।
- **Segment table** entry: **base** (शुरुआती physical address) और **limit** (लंबाई)।
- **Translation:** अगर `d < limit[s]` → physical = `base[s] + d`; वरना **trap (segmentation fault)**।

**उदाहरण:** Segment 2: base = 4300, limit = 400। Logical (2, 53) → 4300 + 53 = **4353**। Logical (2, 500) → 500 ≥ 400 → **trap**।

| Paging | Segmentation |
|---|---|
| Fixed-size pages | Variable-size segments |
| Programmer को दिखाई नहीं देता | दिखाई देता है — program structure से मेल खाता है |
| Internal fragmentation | External fragmentation |
| Page table: frame number | Segment table: base + limit |
| Hardware page size तय करता है | Compiler/user segment sizes तय करता है |
| तेज़, सरल | Protection और sharing के लिए बेहतर (per-segment) |

**Segmented paging:** हर segment को pages में बाँटा जाता है (Intel x86 legacy) — segmentation का protection और paging का "no external fragmentation" दोनों को मिलाता है।

---

## 4. Virtual Memory

- एक technique जो process को **तब भी चलने देती है जब वह पूरा RAM में न हो**, और हर process को एक **बहुत बड़े, private address space** का भ्रम (illusion) देती है (physical memory से बड़ा)।
- सिर्फ़ ज़रूरी **pages** RAM में रखे जाते हैं; बाकी disk पर रहते हैं (**swap space / backing store**)।

**फायदे:**
1. RAM से बड़े programs भी चल सकते हैं।
2. मेमोरी में ज़्यादा processes → ज़्यादा degree of multiprogramming, CPU utilization।
3. Programs load/swap करने के लिए कम I/O (सिर्फ़ जो चाहिए वही load करो)।
4. Process isolation और आसान sharing (shared libraries, `fork()` copy-on-write)।

**कैसे implement होता है:** **demand paging** (सबसे common) या demand segmentation।

**कार्यप्रणाली:** CPU → logical address → MMU/TLB/page table → अगर page मौजूद है → physical memory; अगर मौजूद नहीं (valid bit = 0) → **page fault** → OS disk से page load करता है → page table update → instruction restart।

---

## 5. Demand Paging

- **Page को memory में तभी load करो जब उसकी ज़रूरत हो (reference हो)** — "lazy loading"।
- एक **lazy swapper** का उपयोग होता है जिसे **pager** कहते हैं (individual pages swap करता है, पूरे processes नहीं)।
- हर PTE में एक **valid–invalid bit** होता है: `v` = memory में है, `i` = memory में नहीं है (या illegal)।
- **Pure demand paging:** process को memory में **zero pages** के साथ शुरू करो; हर पहला access fault करता है।

## 6. Pre-paging

- **कई pages पहले से ही ले आओ** (जिनके जल्दी उपयोग होने की संभावना है), e.g., process शुरू होने पर या swapped process resume होने पर (उसका पिछला **working set**)।
- शुरुआत के बहुत सारे page faults कम करता है।
- जोखिम: अगर pre-paged pages उपयोग नहीं हुए → I/O और memory बर्बाद।

| Demand paging | Pre-paging |
|---|---|
| Page **सिर्फ़ reference होने पर** load करो | Pages reference होने से **पहले** load करो (prediction) |
| शुरुआत में बहुत page faults | शुरुआती page faults कम |
| कोई बर्बाद load नहीं | Unused pages भी load हो सकते हैं |
| कम memory उपयोग होती है | ज़्यादा memory उपयोग होती है |

---

## 7. Swapping vs Pager

| Swapper (swapping) | Pager (demand paging) |
|---|---|
| RAM और disk के बीच **पूरा process** move करता है | **Individual pages** move करता है |
| Medium-term scheduler का निर्णय | Page faults से trigger होता है |
| भारी (heavy) | हल्का (lightweight) |

**Swap space:** disk पर समर्पित area (Linux swap partition, Windows `pagefile.sys`)।

---

## 8. Page Fault

**Page fault** एक **trap** है जो MMU तब raise करता है जब process ऐसे page को access करता है जो **अभी RAM में नहीं है** (valid bit = `i`)।

### Page fault handling के चरण
1. Process एक page reference करता है → MMU page table check करता है → **invalid bit** → **OS को trap**।
2. OS check करता है (PCB/internal table में) कि reference **valid** है या नहीं। Invalid → process terminate (segfault)। Valid लेकिन memory में नहीं → आगे बढ़ो।
3. एक **free frame** ढूँढो (अगर कोई नहीं है → victim चुनने के लिए **page replacement algorithm** चलाओ; अगर victim dirty है, तो उसे disk पर वापस लिखो)।
4. Page को frame में load करने के लिए **disk read** schedule करो (process waiting में जाता है; CPU दूसरे processes चलाता है)।
5. I/O पूरा होने पर **page table update करो** (frame number, valid bit = `v`)।
6. जिस instruction ने fault किया था उसे **restart करो**।

### Page fault service time
- Page fault handle करने का **कुल समय** — trap, frame ढूँढना, (dirty हो तो victim वापस लिखना), disk से page पढ़ना, tables update करना, restart। इसमें **disk I/O** (milliseconds) हावी रहता है।

**Page faults के साथ EAT:** `EAT = (1 − p) × ma + p × page_fault_service_time` (p = page fault rate)

उदाहरण: ma = 200 ns, PFST = 8 ms, p = 1/1000 →
EAT = 0.999 × 200 + 0.001 × 8,000,000 = 199.8 + 8000 ≈ **8.2 µs** → **40× slowdown!** Slowdown < 10% रखने के लिए, p को ~400,000 में 1 से कम होना चाहिए।

---

## 9. Page Replacement Algorithms

जब page fault होता है और **कोई frame free नहीं है**, तो evict करने के लिए एक **victim page** चुनो। लक्ष्य: **न्यूनतम page faults**।

**Reference string:** `7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1`, **3 frames**

| Algorithm | नियम | Page faults |
|---|---|---|
| **FIFO** | **सबसे पुराना** loaded page replace करो (queue) | **15** |
| **Optimal (OPT / MIN)** | वह page replace करो जो **भविष्य में सबसे लंबे समय तक उपयोग नहीं होगा** | **9** (न्यूनतम संभव; भविष्य की जानकारी चाहिए → सिर्फ़ benchmark) |
| **LRU** | **Least recently used** page replace करो (past) | **12** |
| **LFU / MFU** | Least / most frequently used (counters) | — |
| **Second Chance (Clock)** | FIFO + reference bit; अगर bit = 1 है, तो उसे clear करके skip करो (second chance दो) | LRU का approximation |

**LRU implementation:** counters (हर page का timestamp) या page numbers का **stack**; hardware approximation: reference bits / clock।

### Belady's anomaly
- **FIFO** में, **frames की संख्या बढ़ाने से page faults बढ़ सकते हैं**।
- उदाहरण: `1 2 3 4 1 2 5 1 2 3 4 5` → **3 frames = 9 faults**, **4 frames = 10 faults**।
- **Stack algorithms** (Optimal, LRU) में Belady's anomaly **कभी नहीं** होती।

---

## 10. Thrashing

- **Thrashing:** process **execute करने से ज़्यादा समय paging (pages in/out swap करने) में** लगाता है।
- **कारण:** degree of multiprogramming बहुत ज़्यादा → हर process के पास **अपने working set से कम frames** → लगातार page faults → CPU utilization गिरता है → OS (गलती से) और processes जोड़ता है → स्थिति और खराब।
- **लक्षण:** बहुत ज़्यादा page fault rate, ज़्यादा disk activity, बहुत कम CPU utilization।

### Thrashing को handle करने की techniques
1. **Working-set model:** working set = पिछले Δ references में reference हुए pages। हर process को उसके working set के लिए पर्याप्त frames दो; अगर Σ working sets > कुल frames → एक process को **suspend** करो।
2. **Page-Fault Frequency (PFF):** page fault rate पर upper और lower bounds set करो। Upper से ऊपर → ज़्यादा frames दो; lower से नीचे → frames वापस ले लो। अगर free frames नहीं हैं → एक process suspend करो।
3. **Degree of multiprogramming कम करो** (medium-term scheduler processes को swap out करता है)।
4. **Local replacement** — thrashing वाला process दूसरों के frames नहीं चुरा सकता।
5. और RAM जोड़ो।

---

## 11. Quick interview answers
- **Page vs frame?** Page = logical block; frame = physical block; दोनों का size समान।
- **TLB क्यों?** हर reference पर page table के लिए extra memory access से बचने के लिए।
- **Page fault क्या है?** Trap जब referenced page RAM में नहीं होता।
- **Demand paging vs pre-paging?** Reference पर load vs पहले से load।
- **सबसे अच्छा page replacement?** Optimal (theoretical); LRU practical सबसे अच्छा approximation है।
- **Belady's anomaly?** ज़्यादा frames → ज़्यादा faults, सिर्फ़ FIFO-type algorithms में।
- **Thrashing fix?** Working-set model, PFF, multiprogramming कम करो।
