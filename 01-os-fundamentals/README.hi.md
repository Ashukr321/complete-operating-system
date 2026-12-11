# 01 — OS Fundamentals (मूल बातें)

> Day 1 / Day 2 / Day 12 के topics। Diagrams: [diagrams.md](diagrams.md)

---

## 1. Operating System की मुख्य भूमिका

OS की दो मुख्य भूमिकाएँ होती हैं:
1. **Resource manager** — तय करता है कि किस program को CPU मिलेगा, कितनी memory, कौन सा device, और कितनी देर के लिए।
2. **Extended machine / interface** — जटिल hardware details को छिपाता है और एक सरल interface देता है (disk sectors की जगह files, raw CPU की जगह processes)।

**Interview line:** *"OS की मुख्य भूमिका है user और hardware के बीच मध्यस्थ (intermediary) की तरह काम करना, resources को कुशलता से manage करना, और programs चलाने के लिए एक सुविधाजनक और सुरक्षित environment देना।"*

---

## 2. Operating System के Functions (कार्य)

| # | Function | OS क्या करता है |
|---|---|---|
| 1 | **Process management** | Processes create/terminate करना, CPU schedule करना, processes को synchronize करना, deadlocks handle करना। |
| 2 | **Memory management** | Used/free memory track करना, allocate/deallocate करना, paging/virtual memory implement करना, एक process की memory को दूसरे से protect करना। |
| 3 | **File management** | Files और directories create/delete करना, files को disk पर map करना, permissions manage करना। |
| 4 | **Device (I/O) management** | Drivers, buffering, caching, spooling के ज़रिए devices manage करना। |
| 5 | **Secondary storage management** | Free-space management, disk scheduling, storage allocation। |
| 6 | **Security & protection** | Authentication (passwords), authorization (permissions), isolation। |
| 7 | **Job accounting** | हर job/user द्वारा इस्तेमाल किया गया समय और resources track करना। |
| 8 | **Error detection** | Hardware/software errors detect करना और action लेना। |
| 9 | **Coordination between software & users** | Compilers, interpreters, assemblers को OS के ज़रिए resources मिलते हैं। |
| 10 | **User interface** | CLI (shell) और GUI। |
| 11 | **Networking / communication** | Sockets, protocols, IPC। |

---

## 3. Operating Systems के प्रकार

### 3.1 Batch OS
- Users सीधे interact नहीं करते। समान ज़रूरतों वाले jobs को एक operator **batches** में group करता है और एक के बाद एक run करता है।
- **फायदे:** बड़े दोहराव वाले jobs के लिए अच्छा (payroll, bank statements)।
- **नुकसान:** कोई interaction नहीं, I/O के दौरान CPU idle रहता है, एक अटका हुआ job बाकी सबको block कर देता है, debug करना कठिन।
- **उदाहरण:** शुरुआती IBM mainframe systems।

### 3.2 Multiprogramming OS
- **एक साथ कई programs main memory में रखे जाते हैं।** जब running program I/O का इंतज़ार करता है, तो CPU किसी दूसरे ready program पर switch कर देता है।
- **लक्ष्य:** CPU utilization को अधिकतम करना (अगर कोई भी job ready है तो CPU कभी idle नहीं)।
- **Working:**
  1. OS कई jobs को memory में load करता है (job pool → memory)।
  2. एक job चुनकर उसे run करता है।
  3. जब उस job को I/O चाहिए, उसे waiting में भेज दिया जाता है; CPU दूसरा job उठा लेता है।
  4. जब I/O पूरा होता है, पहला job फिर से ready हो जाता है।
- यह आमतौर पर **non-preemptive** होता है — job तब तक चलता है जब तक वह खुद I/O के लिए wait नहीं करता।

### 3.3 Multitasking / Time-sharing OS
- Multiprogramming का तार्किक विस्तार। CPU jobs के बीच **इतनी तेज़ी से** switch करता है (**time slice / quantum** का उपयोग करके) कि हर user को लगता है उसके पास अपनी machine है।
- यह **preemptive** होता है — quantum खत्म होने पर timer interrupt CPU को छीन लेता है।
- **लक्ष्य:** **response time** को न्यूनतम करना।
- **उदाहरण:** Windows, Linux, macOS, Unix।
- **Working:**
  1. हर process को एक छोटा time quantum मिलता है (e.g., 10–100 ms)।
  2. Quantum के अंत में timer interrupt fire होता है।
  3. OS current process का state save करता है (context switch) और अगला load करता है।
  4. Round-robin तरीके से दोहराया जाता है।

### 3.4 Multiprocessing OS
- System में **दो या अधिक CPUs** होते हैं जो memory और bus share करते हैं। कई processes वास्तव में **parallel** में run होते हैं।
- **Symmetric (SMP):** हर CPU OS और user processes को समान रूप से run करता है।
- **Asymmetric (AMP):** एक master CPU control करता है; बाकी सौंपे गए tasks करते हैं।
- **फायदे:** ज़्यादा throughput, reliability (एक CPU fail हो तो बाकी चलते रहते हैं)।
- Multicore vs multiprocessor के लिए folder 12 देखें।

### 3.5 Distributed OS
- Network से जुड़े कई स्वतंत्र computers user को **एक single system** की तरह दिखते हैं। हर node की अपनी memory और CPU होती है।
- **फायदे:** resource sharing, fault tolerance, scalability।
- **उदाहरण:** LOCUS, Amoeba; Hadoop/Kubernetes clusters में आधुनिक विचार। (विस्तार folder 12 में।)

### 3.6 Network OS
- Server पर run होता है और network पर file sharing, printer sharing, user management प्रदान करता है। Users को दूसरी machines के बारे में **पता होता है**।
- **उदाहरण:** Windows Server, Novell NetWare, Linux servers।

### 3.7 Real-Time OS (RTOS)
- **सख्त deadline के अंदर** respond करना ज़रूरी है।
- **Hard RTOS:** deadline miss = system failure (airbag, pacemaker, missile control)।
- **Soft RTOS:** deadline miss होने से quality घटती है लेकिन सहनीय है (video streaming, online games)।
- **उदाहरण:** VxWorks, FreeRTOS, QNX। (विस्तार folder 12 में।)

### 3.8 Mobile / Embedded OS
- Mobile: Android, iOS — battery, touch, sensors के लिए optimized।
- Embedded: washing machines, routers जैसे devices में run होता है; छोटा और एक निश्चित उद्देश्य वाला।

### 3.9 वास्तविक दुनिया में उपयोग (use cases)

| OS type | आज कहाँ इस्तेमाल होता है | यह type क्यों उपयुक्त है |
|---|---|---|
| **Batch** | Bank end-of-day settlement, payroll runs, nightly ETL / report jobs (cron, mainframe JCL, Spark batch jobs) | बहुत बड़ा volume, कोई user इंतज़ार नहीं कर रहा, जब systems idle हों तब run करें |
| **Multiprogramming** | कोई भी server जो एक DB process को busy रखता है जबकि दूसरा disk/network पर wait कर रहा हो | I/O waits के दौरान CPU को busy रखता है |
| **Multitasking / Time-sharing** | आपका laptop: browser + VS Code + Spotify एक साथ; कई users द्वारा shared SSH servers | तेज़ response, हर user/app को लगता है CPU उसके पास है |
| **Multiprocessing** | Web servers (हर core पर Nginx workers), databases, video rendering, multi-core servers पर ML training | वास्तविक parallelism → ज़्यादा throughput |
| **Distributed** | Google search, Kubernetes clusters, Hadoop/Spark, Cassandra, blockchain nodes | एक machine से आगे scale करना, node failures को झेलना |
| **Network** | Office file/print servers, Windows Server पर Active Directory login, NAS boxes | केंद्रीय user management और shared resources |
| **Hard RTOS** | Car airbag व ABS controllers, pacemakers, flight control, industrial robots, Mars rovers (VxWorks) | देर से मिला जवाब गलत जवाब है |
| **Soft RTOS** | Video calls (Zoom), live streaming, online gaming, VoIP, stock trading feeds | कभी-कभार की देरी सिर्फ़ quality घटाती है |
| **Mobile** | Android / iOS phones, smartwatches (Wear OS, watchOS) | Battery, touch, sensors, app sandboxing |
| **Embedded** | Smart TVs, routers, washing machines, IoT sensors, ATMs, POS terminals (embedded Linux, FreeRTOS, Zephyr) | छोटा, सस्ता, एक काम भरोसेमंद तरीके से करता है |

**Interview line:** "Phone एक मिश्रण है — Android एक multiprocessor chip पर चलने वाला multitasking mobile OS है, जबकि उसका modem एक अलग RTOS run करता है।" वास्तविक systems आमतौर पर कई types को मिलाते हैं।

---

## 4. Multiprogramming vs Multitasking vs Multiprocessing

| Feature | Multiprogramming | Multitasking | Multiprocessing |
|---|---|---|---|
| विचार | Memory में कई programs, जब एक I/O का wait करे तब CPU switch करता है | CPU tasks के बीच time slice से switch करता है | कई CPUs tasks को parallel में run करते हैं |
| CPUs | 1 | 1 (या अधिक) | 2+ |
| Preemption | आमतौर पर non-preemptive | Preemptive (timer) | दोनों में से कोई भी |
| लक्ष्य | Max CPU utilization | Min response time | Max throughput / parallelism |
| User interaction | Focus नहीं | हाँ | हाँ |

---

## 5. Degree of Multiprogramming

- **परिभाषा:** किसी समय पर **main memory में मौजूद processes की संख्या** (run होने के लिए ready)।
- इसे **long-term scheduler** (job scheduler) control करता है।
- Higher degree → बेहतर CPU utilization, **एक सीमा तक**। अगर बहुत ज़्यादा हो जाए, तो processes को पर्याप्त frames नहीं मिलते → बहुत ज़्यादा page faults → **thrashing** (CPU utilization तेज़ी से गिर जाता है)। Folder 09 देखें।
- **Stable state:** process creation की औसत दर = memory छोड़ने वाले processes की औसत दर।

---

## 6. Preemption vs Non-preemption

| | Preemptive | Non-preemptive |
|---|---|---|
| अर्थ | OS running process से **ज़बरदस्ती CPU ले सकता है** (timer interrupt, higher-priority arrival)। | एक बार process को CPU मिल गया, तो वह उसे **तब तक रखता है जब तक finish या block न हो** (I/O का wait)। |
| Response time | बेहतर | खराब (short jobs लंबे jobs के पीछे wait कर सकते हैं) |
| Overhead | ज़्यादा context switches | कम context switches |
| Starvation | Low-priority processes के लिए संभव | लंबे job के पीछे short jobs के लिए संभव (convoy effect) |
| Shared data | Synchronization चाहिए (race conditions संभव) | सरल |
| Algorithms | Round Robin, SRTF, Preemptive Priority | FCFS, SJF, Non-preemptive Priority |

**उदाहरण:** Process A (burst 10) run हो रहा है। Process B (burst 2, higher priority) t=3 पर आता है।
- Preemptive → A t=3 पर रुक जाता है, B 3–5 run होता है, A resume होता है।
- Non-preemptive → A 10 तक run होता है, फिर B।

---

## 7. Quick interview answers
- **OS क्या है?** System software जो hardware resources manage करता है और programs को services देता है।
- **क्या OS एक process है?** Kernel एक सामान्य process नहीं है; यह kernel mode में run होता है और system calls/interrupts के ज़रिए processes की ओर से execute करता है।
- **Multiprogramming vs multitasking?** Multiprogramming I/O wait पर switch करता है (utilization); multitasking time slice पर switch करता है (responsiveness)।
- **Preemption क्यों?** Responsiveness और fairness सुनिश्चित करने के लिए; किसी एक process को CPU पर कब्ज़ा करने से रोकता है।
