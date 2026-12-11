# 11 — I/O, Device Drivers, Spooling & RAID

> Day 8, 11 के topics + interview topics 23, 26, 39, 46, 47. Diagrams: [diagrams.md](diagrams.md)

---

## 1. I/O System Overview (I/O सिस्टम का परिचय)

- I/O devices: **block devices** (disk, SSD — fixed-size blocks read/write करते हैं, seekable), **character devices** (keyboard, mouse, serial — bytes का stream), **network devices** (sockets)।
- हर device का एक **device controller** (hardware) होता है जिसमें registers होते हैं: **status, control, data-in, data-out**।
- CPU controllers से **port-mapped I/O** या **memory-mapped I/O** के द्वारा संवाद करता है।

### I/O करने के तरीके
| Method | कैसे | CPU की भागीदारी |
|---|---|---|
| **Programmed I/O (polling)** | CPU बार-बार device status check करता रहता है | High (busy waiting) |
| **Interrupt-driven I/O** | Device तैयार होने पर CPU को interrupt करता है | Medium (हर word/byte पर एक interrupt) |
| **DMA (Direct Memory Access)** | DMA controller पूरा block device और RAM के बीच transfer करता है, अंत में केवल एक बार interrupt करता है | Low — बड़े transfers के लिए सबसे अच्छा |

### Kernel I/O subsystem services
**I/O scheduling**, **buffering** (transfer के समय data को memory में store करना — speed mismatch को handle करता है), **caching** (data की copy तेज़ memory में रखना), **spooling**, **device reservation**, **error handling**, **I/O protection**।

---

## 2. Device Driver और उसकी भूमिका

- **Device driver** एक **kernel-level software module** है जो जानता है कि **किसी विशेष hardware device को कैसे control करना है**। यह **generic OS requests** (read block 50) को **device-specific commands** (controller register writes) में translate करता है।
- आमतौर पर hardware निर्माता इसे लिखता है; यह kernel modules की तरह load होता है (Linux में `.ko`, Windows में `.sys`)।

### Role / functions (भूमिका / कार्य)
1. **Abstraction** — device कोई भी हो, OS को एक समान interface (`open`, `read`, `write`, `ioctl`) देता है।
2. Device और controller को **initialize** करता है।
3. OS requests को device commands में **translate** करता है; उन्हें controller को **send** करता है।
4. Device से आने वाले **interrupts handle** करता है (driver का ISR भाग)।
5. **Data transfer** — device और memory के बीच (अक्सर DMA के द्वारा), buffering के साथ।
6. **Error handling** — retry, errors report करना।
7. **Power management** — devices को sleep/wake करना।

### Types (प्रकार)
- **Kernel-mode drivers** (अधिकतर — disk, network, GPU) vs **user-mode drivers** (कुछ USB, printers — अधिक सुरक्षित, crash होने पर OS बंद नहीं होता)।
- **Character drivers**, **block drivers**, **network drivers**।
- **Virtual device drivers** (VMs के लिए, जैसे virtual network adapters)।

**Flow:** Application → system call → kernel I/O subsystem → **device driver** → device controller → device → interrupt → driver → kernel → application।

---

## 3. Spooling

- **SPOOL = Simultaneous Peripheral Operations On-Line.**
- **धीमे device** (printer) का data पहले **disk पर एक buffer/queue (spool)** में लिखा जाता है; device अपनी गति से spool से jobs **एक-एक करके** लेता है।
- **उदाहरण:** कई users एक साथ print करते हैं → jobs **print spooler queue** में जाती हैं → printer उन्हें क्रम से print करता है। Users तुरंत अपना काम जारी रख सकते हैं।

**यह कैसे काम करता है:**
1. Process output को disk पर एक spool file में लिखता है (तेज़)।
2. Spooler daemon (`lpd`, Windows Print Spooler) jobs को queue करता है।
3. Device queue से jobs को क्रम से process करता है (FIFO या priority)।

**फ़ायदे:** एक job का I/O दूसरे jobs के computation के साथ overlap होता है → बेहतर CPU utilization; एक **non-shareable device को shareable जैसा दिखाता है** (printers पर deadlock रोकने में मदद करता है); users को धीमे device का इंतज़ार नहीं करना पड़ता; jobs को prioritize/cancel किया जा सकता है।
**नुकसान:** disk space चाहिए; spool बहुत बड़ा हो सकता है; extra disk I/O।

| Spooling | Buffering |
|---|---|
| **Disk** को एक बड़े buffer की तरह उपयोग करता है | **Main memory** buffer का उपयोग करता है |
| एक job का I/O **दूसरे jobs** के computation के साथ overlap करता है | **उसी job** के I/O और computation को overlap करता है |
| कई jobs रख सकता है | Memory size से सीमित |

---

## 4. Blocking vs Non-blocking I/O

| | Blocking (synchronous) I/O | Non-blocking I/O | Asynchronous I/O |
|---|---|---|---|
| Call का व्यवहार | Process **I/O पूरा होने तक suspend** रहता है | Call जो भी data उपलब्ध है उसके साथ **तुरंत return** होती है (शायद कुछ नहीं / `EAGAIN`) | Call तुरंत return होती है; I/O पूरा होने पर OS **बाद में सूचित (notify)** करता है (callback/signal/event) |
| Process state | Running → Waiting | Running ही रहता है; दोबारा check/poll करना पड़ता है | Running ही रहता है |
| Programming | सरल, समझना आसान | अधिक complex (loops, `select`/`poll`/`epoll`) | सबसे complex |
| Use case | सरल programs, हर thread पर एक task | कई connections handle करने वाले servers, UI responsiveness | High-performance servers (IOCP, io_uring), Node.js |
| उदाहरण | Socket पर `read()` data का इंतज़ार करता है | `O_NONBLOCK` के साथ `read()` | `aio_read()`, Windows overlapped I/O |

**I/O multiplexing:** `select()`, `poll()`, `epoll()` (Linux), `kqueue` (BSD) — एक thread कई file descriptors पर नज़र रखता है और केवल उन्हीं को read करता है जो ready हैं।

---

## 5. RAID (Redundant Array of Independent Disks)

- **RAID** **कई physical disks** को **एक logical unit** में जोड़ता है — **performance**, **reliability (redundancy)**, या दोनों के लिए।
- मुख्य techniques:
  - **Striping** — data को disks में बाँटें → parallel I/O → speed।
  - **Mirroring** — data को दो disks पर duplicate करें → redundancy।
  - **Parity** — XOR से गणना की गई parity store करें ताकि खोया हुआ data फिर से बनाया (rebuild) जा सके।
- **Hardware RAID** (dedicated controller) vs **software RAID** (OS — Linux `mdadm`, Windows Storage Spaces)।

### RAID levels

| Level | Technique | Min disks | Fault tolerance | Usable capacity | Performance | उपयोग |
|---|---|---|---|---|---|---|
| **RAID 0** | Striping, कोई redundancy नहीं | 2 | **None** — 1 disk fail = सारा data lost | 100% | सबसे तेज़ read & write | Gaming, temp/scratch data |
| **RAID 1** | Mirroring | 2 | 1 disk (हर mirror में) | 50% | तेज़ read, सामान्य write | OS disks, छोटा critical data |
| **RAID 2** | Bit-level striping + Hamming code | many | 1 | — | — | Obsolete (अप्रचलित) |
| **RAID 3** | Byte-level striping + dedicated parity disk | 3 | 1 | (n−1)/n | अच्छी sequential | दुर्लभ |
| **RAID 4** | Block-level striping + **dedicated** parity disk | 3 | 1 | (n−1)/n | Parity disk write bottleneck बन जाती है | दुर्लभ |
| **RAID 5** | Block-level striping + **distributed** parity | 3 | **1 disk** | (n−1)/n | अच्छा read, धीमा write (parity calc) | File/app servers |
| **RAID 6** | Block striping + **double** distributed parity | 4 | **2 disks** | (n−2)/n | RAID 5 से धीमा write | Large arrays, archives |
| **RAID 10 (1+0)** | **पहले mirror फिर stripe** | 4 | हर mirror pair में 1 (आधी disks तक) | 50% | बहुत तेज़ + redundant | Databases, high-performance servers |
| **RAID 01 (0+1)** | पहले stripe फिर mirror | 4 | RAID 10 से कम tolerant | 50% | तेज़ | कम प्रचलित |

**Capacity उदाहरण (4 × 1 TB disks):** RAID 0 = 4 TB, RAID 1 (2 pairs) / RAID 10 = 2 TB, RAID 5 = 3 TB, RAID 6 = 2 TB।

**Parity उदाहरण (RAID 5):** D1 = 1010, D2 = 0110 → P = D1 ⊕ D2 = 1100। अगर D2 खो जाए: D2 = D1 ⊕ P = 1010 ⊕ 1100 = 0110 ✓।

> **RAID backup नहीं है** — यह disk failure से बचाता है, deletion, corruption, ransomware या आग से नहीं।

---

## 6. Quick interview answers (त्वरित इंटरव्यू उत्तर)
- **Device driver की भूमिका?** Generic OS I/O requests को device-specific commands में translate करना, device interrupts handle करना।
- **Spooling full form & उदाहरण?** Simultaneous Peripheral Operations On-Line — print queue।
- **Blocking vs non-blocking?** Blocking I/O का इंतज़ार करता है; non-blocking तुरंत return करता है।
- **DMA क्यों?** CPU के हर byte copy किए बिना बड़े blocks transfer करने के लिए।
- **RAID 5 vs RAID 10?** RAID 5: parity, अधिक capacity, धीमे writes, 1 disk tolerance। RAID 10: mirroring + striping, तेज़, 50% capacity।
