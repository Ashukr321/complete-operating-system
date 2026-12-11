# 06 — Concurrency, Synchronization, Semaphores, IPC और Sockets

> Day 8, 10, 11 के topics + interview topics 17, 29, 31, 36, 43. Diagrams: [diagrams.md](diagrams.md)

---

## 1. Concurrency

- **Concurrency** (समवर्तिता) = कई processes/threads का **overlapping time** में execute होना और संभवतः **resources share करना** (memory, files, devices)।
- **फ़ायदे:** बेहतर resource utilization, responsiveness, throughput।
- **समस्याएँ:** race conditions, deadlock, starvation, non-deterministic bugs।

### Independent बनाम cooperating processes
- **Independent:** दूसरों के साथ data share नहीं करता; न किसी को प्रभावित कर सकता है, न प्रभावित हो सकता है।
- **Cooperating:** data share करता है → इसे **synchronization** और **IPC** की ज़रूरत होती है।

---

## 2. Race Condition

जब **दो या अधिक processes shared data को concurrently access करते हैं** और **अंतिम result execution के क्रम पर निर्भर करता है**।

**उदाहरण:** `count = 5`। P1 `count++` करता है, P2 `count--` करता है। Machine-level पर:
```
P1: R1 = count      (R1 = 5)
P1: R1 = R1 + 1     (R1 = 6)
P2: R2 = count      (R2 = 5)   ← context switch before P1 stored
P2: R2 = R2 - 1     (R2 = 4)
P1: count = R1      (count = 6)
P2: count = R2      (count = 4)   ✗ expected 5
```

---

## 3. Critical Section Problem

- **Critical section (CS):** code का वह हिस्सा जहाँ process **shared resources** को access करता है।
- संरचना:
```
do {
    entry section      // ask permission
        critical section
    exit section       // release
        remainder section
} while (true);
```

### एक सही solution की आवश्यकताएँ
1. **Mutual exclusion** (परस्पर अपवर्जन) — एक समय में केवल एक process CS में हो।
2. **Progress** — अगर CS में कोई नहीं है, तो अगला कौन enter करेगा यह निर्णय अनिश्चित काल तक टाला नहीं जा सकता (केवल enter करना चाहने वाले processes ही निर्णय लेते हैं)।
3. **Bounded waiting** — एक सीमा होती है कि waiting process की बारी आने से पहले दूसरे कितनी बार enter कर सकते हैं (no starvation)।
4. (Speed या CPUs की संख्या के बारे में कोई धारणा नहीं।)

### Solutions
| प्रकार | उदाहरण |
|---|---|
| Software | **Peterson's solution** (2 processes: `flag[]` + `turn`), Dekker's algorithm |
| Hardware | **Test-and-Set**, **Compare-and-Swap**, interrupts को disable करना (केवल single CPU पर) |
| OS / language | **Mutex locks**, **Semaphores**, **Monitors**, condition variables |

**Peterson's solution (process i):**
```c
flag[i] = true;          // I want to enter
turn = j;                // but let the other go first
while (flag[j] && turn == j);   // busy wait
    /* critical section */
flag[i] = false;
```

---

## 4. Mutex Lock

- एक **binary lock**: CS से पहले `acquire()`, बाद में `release()`।
- केवल वही **owner** जिसने lock किया था, उसे unlock कर सकता है।
- अगर busy waiting से implement किया जाए तो इसे **spinlock** कहते हैं (multicore पर बहुत छोटे CS के लिए अच्छा — कोई context switch नहीं)।

---

## 5. Semaphore

एक **semaphore S** एक **integer variable** है जिसे केवल दो **atomic** operations के ज़रिए access किया जाता है (Dijkstra):

```c
wait(S)   / P(S) / down(S):
    while (S <= 0) ;  // busy wait (or block)
    S--;

signal(S) / V(S) / up(S):
    S++;
```

**Blocking implementation (busy waiting के बिना):**
```c
wait(S):   S.value--;  if (S.value < 0) { add this process to S.list; block(); }
signal(S): S.value++;  if (S.value <= 0) { remove P from S.list; wakeup(P); }
```
(Negative value = प्रतीक्षा कर रहे processes की संख्या।)

### प्रकार
| Binary semaphore | Counting semaphore |
|---|---|
| Value 0 या 1 | Value 0..N |
| **Mutual exclusion** के लिए उपयोग (mutex जैसा) | **N instances** वाले resource तक access नियंत्रित करने के लिए (जैसे, 3 printers, N buffer slots) |

### Mutex बनाम Semaphore
| Mutex | Semaphore |
|---|---|
| Locking mechanism | Signaling mechanism |
| Owned — केवल locker ही unlock कर सकता है | Not owned — कोई भी process signal कर सकता है |
| Binary (locked/unlocked) | Binary या counting |
| Mutual exclusion के लिए | Mutual exclusion **और** ordering/synchronization के लिए |

### Ordering के लिए semaphores का उपयोग
सुनिश्चित करें कि S1 (P1 में) S2 (P2 में) से पहले चले: `synch = 0`
```
P1: S1; signal(synch);
P2: wait(synch); S2;
```

### Semaphores के साथ समस्याएँ
- गलत क्रम (`signal` फिर `wait`) → mutual exclusion टूट जाता है।
- `signal` भूल जाना → **deadlock**।
- Busy waiting CPU बर्बाद करता है (spinlock)।
- **Priority inversion** — low-priority process ने वह lock पकड़ा है जो high-priority process को चाहिए (समाधान: priority inheritance)।

---

## 6. Classic Synchronization Problems

### 6.1 Producer–Consumer (Bounded Buffer)
```c
semaphore mutex = 1, empty = N, full = 0;

Producer:                       Consumer:
  produce item;                   wait(full);
  wait(empty);                    wait(mutex);
  wait(mutex);                      remove item from buffer;
    add item to buffer;           signal(mutex);
  signal(mutex);                  signal(empty);
  signal(full);                   consume item;
```

### 6.2 Readers–Writers
- कई readers एक साथ read कर सकते हैं; writer को **exclusive** access चाहिए।
```c
semaphore rw_mutex = 1, mutex = 1; int read_count = 0;
Writer: wait(rw_mutex); write; signal(rw_mutex);
Reader: wait(mutex); read_count++; if (read_count == 1) wait(rw_mutex); signal(mutex);
        read;
        wait(mutex); read_count--; if (read_count == 0) signal(rw_mutex); signal(mutex);
```

### 6.3 Dining Philosophers
- 5 philosophers, 5 chopsticks; हर एक को खाने के लिए left और right दोनों chopsticks चाहिए।
- Naive solution (`wait(left); wait(right);`) **deadlock** कर सकता है अगर सभी एक साथ left उठा लें।
- समाधान: अधिकतम 4 को बैठने दें; दोनों तभी उठाएँ जब दोनों free हों; odd philosopher पहले left उठाए, even पहले right उठाए।

---

## 7. Monitor
- High-level construct (Java `synchronized`, C# `lock`): shared data + procedures; **एक समय में केवल एक process अंदर active** रहता है, अपने आप।
- `wait()` और `signal()` के साथ **condition variables** का उपयोग करता है।

---

## 8. Inter-Process Communication (IPC)

**IPC** = वे mechanisms जो **processes को एक-दूसरे के साथ data exchange और synchronize** करने देते हैं (processes के अलग address spaces होते हैं, इसलिए उन्हें OS की मदद चाहिए)।

**IPC क्यों?** information sharing, computation speed-up (काम को बाँटना), modularity, सुविधा।

### दो मूलभूत models
| Shared memory | Message passing |
|---|---|
| OS एक shared region बनाता है; processes उसे सीधे read/write करते हैं | Processes kernel के ज़रिए messages send/receive करते हैं |
| **Fast** (system call केवल set up के लिए) | धीमा (हर message के लिए system call) |
| Synchronization programmer को संभालना पड़ता है | Synchronization kernel संभालता है |
| एक ही machine पर बड़े data के लिए अच्छा | छोटे data और distributed systems के लिए अच्छा |

### IPC methods
| Method | विवरण |
|---|---|
| **Pipe (anonymous)** | **Related** processes (parent–child) के बीच unidirectional byte stream। `ls \| grep txt` |
| **Named pipe (FIFO)** | File system में इसका एक नाम होता है; **unrelated** processes के बीच काम करता है; bidirectional हो सकता है (Windows) |
| **Message queue** | Kernel द्वारा रखी गई messages की linked list; processes queue ID से send/receive करते हैं |
| **Shared memory** | Common memory segment जो दोनों processes में map होता है (`shmget`, `mmap`) — सबसे तेज़ |
| **Semaphores** | Shared memory access के synchronization के लिए उपयोग होते हैं |
| **Signals** | किसी process को asynchronous notification (`SIGKILL`, `SIGINT`, `SIGCHLD`) |
| **Sockets** | Communication endpoints — एक ही machine पर या network के पार |
| **Memory-mapped files** | File जो कई processes की memory में map होती है |
| **RPC** | Remote Procedure Call — किसी दूसरे process/machine का function ऐसे call करें जैसे वह local हो |

### Message passing का विवरण
- **Direct** (`send(P, msg)`) बनाम **indirect** (mailbox/port के ज़रिए)।
- **Synchronous (blocking)** बनाम **asynchronous (non-blocking)** send/receive।
- **Buffering:** zero capacity, bounded capacity, unbounded capacity।

---

## 9. Socket

- **Socket** दो processes के बीच **communication का endpoint** है, जिसे **IP address + port number** से पहचाना जाता है (जैसे, `192.168.1.5:8080`)।
- एक connection को sockets की जोड़ी से पहचाना जाता है: (client IP:port, server IP:port)।
- Network के पार client–server communication के लिए उपयोग होता है (या locally Unix domain sockets के साथ)।

### प्रकार
| प्रकार | Protocol | विशेषता |
|---|---|---|
| **Stream socket** (`SOCK_STREAM`) | TCP | Connection-oriented, reliable, ordered |
| **Datagram socket** (`SOCK_DGRAM`) | UDP | Connectionless, fast, delivery की कोई guarantee नहीं |
| **Raw socket** | IP | निचले protocols तक सीधा access (ping, network tools) |
| **Unix domain socket** | local | एक ही machine पर file path के ज़रिए IPC |

### Socket system calls (TCP)
| Server | Client |
|---|---|
| `socket()` – create | `socket()` – create |
| `bind()` – IP:port attach करें | |
| `listen()` – connections की प्रतीक्षा करें | |
| `accept()` – client को accept करें (blocks) | `connect()` – server से connect करें |
| `recv()/send()` (`read/write`) | `send()/recv()` |
| `close()` | `close()` |

Well-known ports: HTTP 80, HTTPS 443, SSH 22, FTP 21, DNS 53, SMTP 25।

---

## 10. Quick interview answers
- **Race condition क्या है?** Result shared data के concurrent access की timing पर निर्भर करता है।
- **CS solution की 3 आवश्यकताएँ?** Mutual exclusion, progress, bounded waiting।
- **Binary semaphore बनाम mutex?** Value range समान है, लेकिन mutex की ownership होती है; semaphore एक signaling mechanism है।
- **सबसे तेज़ IPC?** Shared memory।
- **Socket = ?** IP address + port number, two-way communication का एक endpoint।
