# 08 — मेमोरी मैनेजमेंट (Memory Management)

> Day 1, 6, 10, 11, 12 के टॉपिक्स + इंटरव्यू टॉपिक्स 8, 9, 10, 13, 24, 35, 38. डायग्राम: [diagrams.md](diagrams.md)

---

## 1. Memory Hierarchy

मेमोरी एक पिरामिड की तरह व्यवस्थित होती है: ऊपर **faster, smaller, costlier**; नीचे **slower, larger, cheaper**।

| Level | Type | सामान्य size | Access time | कौन manage करता है |
|---|---|---|---|---|
| 1 | **CPU registers** | bytes–KB | < 1 ns | Compiler |
| 2 | **Cache (L1, L2, L3)** | KB–MB | 1–10 ns | Hardware |
| 3 | **Main memory (RAM)** | GB | 50–100 ns | OS |
| 4 | **SSD / Flash** | 100s GB–TB | ~10–100 µs | OS |
| 5 | **Magnetic disk (HDD)** | TB | ~5–10 ms | OS |
| 6 | **Tape / optical (backup)** | PB | seconds | OS/operator |

- Levels 1–3 **volatile** हैं (power off होने पर data खो जाता है); 4–6 **non-volatile** हैं।
- **Hierarchy क्यों?** कोई भी एक मेमोरी एक साथ fast, बड़ी और सस्ती नहीं होती। Hierarchy **locality of reference** का उपयोग करके register जैसी speed लगभग disk जैसी cost पर देती है:
  - **Temporal locality:** हाल ही में उपयोग हुआ data जल्दी दोबारा उपयोग होने की संभावना है (loops)।
  - **Spatial locality:** हाल ही में उपयोग हुए data के पास वाला data जल्दी उपयोग होने की संभावना है (arrays)।

---

## 2. Cache Memory

- **CPU और RAM** के बीच एक छोटी, बहुत तेज़ मेमोरी (SRAM) जो **बार-बार उपयोग होने वाले data/instructions की copies** रखती है।
- **Cache hit:** data cache में मिल गया। **Cache miss:** RAM में जाओ, एक **block (cache line, e.g. 64 bytes)** cache में लाओ।
- **Hit ratio** = hits / (hits + misses)।
- **Average access time** = `h × Tc + (1 − h) × (Tc + Tm)` (या simultaneous access के लिए `h·Tc + (1−h)·Tm`)।
  - उदाहरण: Tc = 10 ns, Tm = 100 ns, h = 0.9 → 0.9×10 + 0.1×110 = **20 ns**।

### Levels
- **L1** — हर core के अंदर, I-cache और D-cache में split, सबसे तेज़ (~32–64 KB)।
- **L2** — per core, बड़ा (~256 KB–1 MB)।
- **L3** — सभी cores के बीच shared (कई MB)।

### Cache mapping techniques
| Mapping | नियम | Pros / Cons |
|---|---|---|
| **Direct mapped** | Block `j` → line `j mod (number of lines)` | सरल, तेज़; बहुत सारे conflict misses |
| **Fully associative** | Block **किसी भी** line में जा सकता है | सबसे कम conflicts; search महँगा |
| **Set associative (k-way)** | Block → set `j mod sets`, set के अंदर कोई भी line | संतुलन; सबसे common (e.g., 8-way) |

### Write policies
- **Write-through:** cache **और** RAM दोनों में एक साथ लिखो (सरल, धीमा)।
- **Write-back:** सिर्फ़ cache में लिखो; line evict होने पर RAM में लिखो (**dirty bit** का उपयोग; तेज़)।

### Replacement policies: LRU, FIFO, LFU, Random.

### Cache misses के प्रकार (3 C's): **Compulsory** (पहला access), **Capacity** (cache बहुत छोटा), **Conflict** (mapping collisions)।

---

## 3. Memory Management — क्या और क्यों

OS का **memory manager**:
- ट्रैक रखता है कि **मेमोरी के कौन से हिस्से उपयोग में हैं और किसके द्वारा**।
- Processes को मेमोरी **allocate** करता है और काम खत्म होने पर **deallocate** करता है।
- Processes को एक-दूसरे से **protect** करता है।
- RAM और disk के बीच data move करता है (**swapping / paging**)।
- लक्ष्य: न्यूनतम wasted memory के साथ अधिकतम degree of multiprogramming।

---

## 4. Logical vs Physical Address

| Logical (virtual) address | Physical address |
|---|---|
| Program चलते समय **CPU** द्वारा generate होता है | **RAM** में वास्तविक address (memory unit को दिखता है) |
| **User/program** को दिखाई देता है | User को दिखाई नहीं देता |
| सभी का set = **logical address space** | सभी का set = **physical address space** |
| Physical memory से बड़ा हो सकता है (virtual memory) | RAM size से सीमित |
| **MMU** द्वारा physical में बदला जाता है | Memory access करने के लिए उपयोग होने वाली अंतिम location |

**Compile-time** और **load-time** binding में logical = physical होता है। **Execution-time** binding (आधुनिक OSs) में ये अलग होते हैं और MMU run time पर translate करता है।

### Base address (relocation register)
- वह **starting physical address** जहाँ process RAM में load होता है। **Base / relocation register** में store होता है।
- **Limit register:** process की address range का size (protection के लिए)।

### Offset
- **Offset (displacement)** = किसी block/segment/page के **शुरुआत से** एक byte की दूरी।
- `Physical address = Base address + Offset` (contiguous) या `Frame base + offset` (paging)।

**उदाहरण:** base = 14000, limit = 3000, logical address = 346 → check 346 < 3000 ✓ → physical = 14000 + 346 = **14346**। Logical 3500 → ≥ limit → **trap: addressing error** (segmentation fault)।

---

## 5. Memory Management Unit (MMU)

- एक **hardware unit** (CPU के अंदर) जो **run time पर logical addresses को physical addresses में translate** करता है।
- **कार्यप्रणाली (simple relocation scheme):**
  1. CPU logical address `L` generate करता है।
  2. MMU `L` की तुलना **limit register** से करता है → अगर `L ≥ limit` → OS को trap।
  3. वरना MMU **relocation (base) register** जोड़ता है: `physical = base + L`।
  4. Physical address memory को जाता है।
- **Paging** के साथ, MMU address को (page number, offset) में split करता है, frame पाने के लिए **page table / TLB** में lookup करता है। (Folder 09 देखें।)
- यह **protection** (read/write/execute bits) भी लागू करता है और **page faults** raise करता है।

---

## 6. Memory Allocation Methods (physical memory में)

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
- हर process को मेमोरी का **एक single continuous block** मिलता है।
- Protection के लिए base + limit registers का उपयोग होता है।
- सरल, तेज़ address translation, लेकिन **fragmentation** की समस्या होती है और पूरा process memory में होना चाहिए।

### 6.2 Fixed (static) partitioning
- मेमोरी **boot time पर fixed partitions** में बाँटी जाती है (sizes बराबर या असमान हो सकते हैं)। हर partition में **एक process** होता है।
- **कार्यप्रणाली:** process को ऐसे partition में रखा जाता है जो उसके लिए पर्याप्त बड़ा हो; partition के अंदर की unused space बर्बाद होती है।
- **समस्याएँ:**
  1. **Internal fragmentation** — partition के अंदर unused space।
  2. **Process size पर सीमा** — सबसे बड़े partition से बड़ा process नहीं चल सकता।
  3. **Degree of multiprogramming पर सीमा** — partitions की संख्या।
  4. External fragmentation भी हो सकता है (free partitions इंतज़ार कर रहे processes के लिए बहुत छोटे)।
- **उदाहरण:** 4 MB के partitions; 3 MB का process → 1 MB internal fragmentation।

### 6.3 Dynamic (variable) partitioning
- Partitions **run time पर create** होते हैं, **ठीक उतने size के जितना process को चाहिए**।
- **कोई internal fragmentation नहीं**; processes की संख्या/size पर कोई सीमा नहीं (कुल RAM को छोड़कर)।
- **समस्या:** जैसे-जैसे processes निकलते हैं, मेमोरी **बहुत सारे छोटे holes** बन जाती है → **external fragmentation**।
- Allocate/deallocate करना कठिन; एक **free list** और एक allocation strategy चाहिए।

### 6.4 Free list
- OS द्वारा maintain की गई **free memory blocks (holes) की linked list**। हर node **start address और size** store करता है (और अगले hole का pointer)।
- Allocation पर: उपयुक्त hole ढूँढो (fit algorithm से), उसे split करो।
- Deallocation पर: block वापस जोड़ो और **पास-पास के holes को coalesce (merge) करो**।
- विकल्प: **bitmap** (हर allocation unit के लिए एक bit)।

### 6.5 Placement algorithms (fits)

**उदाहरण:** Free holes = **100, 500, 200, 300, 600 KB** (इसी क्रम में)। Requests: **212, 417, 112, 426 KB**।

| Algorithm | नियम | परिणाम |
|---|---|---|
| **First Fit** | **शुरुआत से** scan करो; **पहला** पर्याप्त बड़ा hole लो | 212→500 (288 बचा), 417→600 (183 बचा), 112→288 (176 बचा), **426 को इंतज़ार करना होगा** |
| **Next Fit** | First fit जैसा, लेकिन scan **वहाँ से शुरू करो जहाँ पिछली search रुकी थी** (circular) | 212→500, 417→600, 112→ 600 में बचे 183 में (71 बचा), **426 को इंतज़ार करना होगा** |
| **Best Fit** | **पूरी list** search करो; जो fit हो उसमें **सबसे छोटा** hole लो | 212→300 (88), 417→500 (83), 112→200 (88), 426→600 (174) — **सब fit** |
| **Worst Fit** | पूरी list search करो; **सबसे बड़ा** hole लो | 212→600 (388), 417→500 (83), 112→388 (276), **426 को इंतज़ार करना होगा** |

| | Speed | बचे हुए holes | Notes |
|---|---|---|---|
| First fit | तेज़ | छोटे holes शुरुआत में जमा होते हैं | Practice में आमतौर पर overall सबसे अच्छा |
| Next fit | सबसे तेज़ | Allocation समान रूप से फैलता है | First fit से थोड़ा ज़्यादा fragmentation |
| Best fit | धीमा (full scan जब तक sorted न हो) | **बहुत छोटे unusable holes** बनाता है | हर allocation पर सबसे कम memory बर्बाद |
| Worst fit | धीमा (full scan) | बड़े holes छोड़ता है जो बाद में उपयोग हो सकें | Practice में आमतौर पर सबसे खराब |

---

## 7. Fragmentation

**Fragmentation** (विखंडन) = free memory मौजूद है लेकिन **प्रभावी ढंग से उपयोग नहीं हो सकती**।

| Internal fragmentation | External fragmentation |
|---|---|
| Allocated block के **अंदर** बर्बाद space | Allocated blocks के **बीच** बर्बाद space |
| Allocated block > requested size | कुल free memory पर्याप्त है, लेकिन **contiguous नहीं** |
| **Fixed partitioning, paging** (last page) में होता है | **Dynamic partitioning, segmentation** में होता है |
| Fix: छोटे/variable block sizes, best fit | Fix: **compaction**, paging, segmentation with paging |
| उदाहरण: 4 KB page, process को 4097 B चाहिए → दूसरा page 4095 B बर्बाद करता है | 50 KB + 30 KB + 40 KB के holes = 120 KB free, लेकिन 100 KB का process fit नहीं हो सकता |

**50-percent rule** (first fit): N allocated blocks के लिए, लगभग **0.5 N** blocks external fragmentation में खो जाते हैं (≈ एक-तिहाई memory unusable)।

---

## 8. Compaction (मेमोरी का defragmentation)

- **Compaction** = **सभी allocated processes को memory के एक छोर पर shuffle (move) करना** ताकि सभी free holes मिलकर **एक बड़ा contiguous free block** बन जाएँ।
- **क्यों ज़रूरी?** **External fragmentation** हल करने के लिए — ताकि बड़ा process load हो सके, भले ही free memory बिखरी हुई थी।
- **आवश्यकताएँ:** **dynamic relocation** (execution-time binding) — process move करने के बाद सिर्फ़ उसका base register बदलता है।
- **कमियाँ:** **बहुत महँगा** (memory copy करना, CPU busy, processes रुके हुए); static relocation के साथ संभव नहीं; चल रहा I/O इसे मुश्किल बना देता है।
- **विकल्प:** paging और segmentation (non-contiguous allocation की अनुमति देते हैं → compact करने की ज़रूरत नहीं)।
- **Disk defragmentation** वही idea है जो HDD पर files पर लागू होता है (file के blocks को एक साथ रखो ताकि reads तेज़ हों)। SSD पर ज़रूरत नहीं।

---

## 9. Swapping

- पूरे process को **RAM से disk (swap space / backing store) पर बाहर** ले जाना और बाद में **वापस अंदर** लाना।
- Memory free करने या multiprogramming बढ़ाने के लिए **medium-term scheduler** यह करता है।
- **Swap time** ज़्यादातर **transfer time** होता है ∝ process size। (Details folder 09 में।)

---

## 10. Quick interview answers
- **Memory hierarchy क्यों?** Locality का उपयोग करके सस्ती memory की cost पर तेज़ memory की speed पाना।
- **Logical vs physical address?** CPU-generated vs वास्तविक RAM address; MMU convert करता है।
- **Address translation कौन करता है?** MMU (hardware), base/limit या page tables का उपयोग करके।
- **कौन सा fit सबसे अच्छा है?** Best fit memory का अच्छा उपयोग करता है लेकिन धीमा है और बहुत छोटे holes छोड़ता है; first fit आमतौर पर सबसे तेज़ और पर्याप्त अच्छा है।
- **Internal vs external fragmentation?** Allocated block के अंदर vs blocks के बीच।
- **External fragmentation कैसे हल करें?** Compaction, paging, segmentation।
