# 06 — Concurrency, Synchronization, Semaphores, IPC aur Sockets

> Day 8, 10, 11 ke topics + interview topics 17, 29, 31, 36, 43. Diagrams: [diagrams.md](diagrams.md)

---

## 1. Concurrency

- **Concurrency** = multiple processes/threads ka **overlapping time** mein execute hona aur shayad **resources share karna** (memory, files, devices).
- **Benefits:** better resource utilization, responsiveness, throughput.
- **Problems:** race conditions, deadlock, starvation, non-deterministic bugs.

### Independent vs cooperating processes
- **Independent:** dusron ke saath data share nahi karta; na kisi ko affect kar sakta hai, na affect ho sakta hai.
- **Cooperating:** data share karta hai → isko **synchronization** aur **IPC** chahiye.

---

## 2. Race Condition

Jab **do ya zyada processes shared data ko concurrently access karte hain** aur **final result execution ke order pe depend karta hai**.

**Example:** `count = 5`. P1 `count++` karta hai, P2 `count--` karta hai. Machine-level pe:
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

- **Critical section (CS):** code ka woh part jahan process **shared resources** access karta hai.
- Structure:
```
do {
    entry section      // ask permission
        critical section
    exit section       // release
        remainder section
} while (true);
```

### Ek correct solution ki requirements
1. **Mutual exclusion** — ek time pe sirf ek process CS mein ho.
2. **Progress** — agar CS mein koi nahi hai, toh agla kaun enter karega yeh decision indefinitely postpone nahi ho sakta (sirf enter karna chahne wale processes hi decide karte hain).
3. **Bounded waiting** — ek limit hoti hai ki waiting process ki turn aane se pehle dusre kitni baar enter kar sakte hain (no starvation).
4. (Speed ya CPUs ki number ke baare mein koi assumption nahi.)

### Solutions
| Type | Examples |
|---|---|
| Software | **Peterson's solution** (2 processes: `flag[]` + `turn`), Dekker's algorithm |
| Hardware | **Test-and-Set**, **Compare-and-Swap**, interrupts disable karna (sirf single CPU pe) |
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

- Ek **binary lock**: CS se pehle `acquire()`, baad mein `release()`.
- Sirf woh **owner** jisne lock kiya tha, wahi unlock kar sakta hai.
- Agar busy waiting se implement kiya jaye toh isko **spinlock** kehte hain (multicore pe bahut short CS ke liye accha — koi context switch nahi).

---

## 5. Semaphore

Ek **semaphore S** ek **integer variable** hai jo sirf do **atomic** operations ke through access hota hai (Dijkstra):

```c
wait(S)   / P(S) / down(S):
    while (S <= 0) ;  // busy wait (or block)
    S--;

signal(S) / V(S) / up(S):
    S++;
```

**Blocking implementation (no busy waiting):**
```c
wait(S):   S.value--;  if (S.value < 0) { add this process to S.list; block(); }
signal(S): S.value++;  if (S.value <= 0) { remove P from S.list; wakeup(P); }
```
(Negative value = waiting processes ki number.)

### Types
| Binary semaphore | Counting semaphore |
|---|---|
| Value 0 ya 1 | Value 0..N |
| **Mutual exclusion** ke liye use hota hai (mutex jaisa) | **N instances** wale resource ka access control karne ke liye (e.g., 3 printers, N buffer slots) |

### Mutex vs Semaphore
| Mutex | Semaphore |
|---|---|
| Locking mechanism | Signaling mechanism |
| Owned — sirf locker hi unlock kar sakta hai | Not owned — koi bhi process signal kar sakta hai |
| Binary (locked/unlocked) | Binary ya counting |
| Mutual exclusion ke liye | Mutual exclusion **aur** ordering/synchronization ke liye |

### Ordering ke liye semaphores ka use
Ensure karo ki S1 (P1 mein) S2 (P2 mein) se pehle chale: `synch = 0`
```
P1: S1; signal(synch);
P2: wait(synch); S2;
```

### Semaphores ke saath problems
- Galat order (`signal` phir `wait`) → mutual exclusion toot jata hai.
- `signal` bhool jana → **deadlock**.
- Busy waiting CPU waste karta hai (spinlock).
- **Priority inversion** — low-priority process ne woh lock pakda hai jo high-priority process ko chahiye (fix: priority inheritance).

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
- Bahut saare readers ek saath read kar sakte hain; writer ko **exclusive** access chahiye.
```c
semaphore rw_mutex = 1, mutex = 1; int read_count = 0;
Writer: wait(rw_mutex); write; signal(rw_mutex);
Reader: wait(mutex); read_count++; if (read_count == 1) wait(rw_mutex); signal(mutex);
        read;
        wait(mutex); read_count--; if (read_count == 0) signal(rw_mutex); signal(mutex);
```

### 6.3 Dining Philosophers
- 5 philosophers, 5 chopsticks; har ek ko khane ke liye left aur right dono chopsticks chahiye.
- Naive solution (`wait(left); wait(right);`) **deadlock** kar sakta hai agar sab ek saath left utha lein.
- Fixes: maximum 4 ko baithne do; dono tabhi uthao jab dono free hon; odd philosopher pehle left uthaye, even pehle right uthaye.

---

## 7. Monitor
- High-level construct (Java `synchronized`, C# `lock`): shared data + procedures; **ek time pe sirf ek process andar active** hota hai, automatically.
- `wait()` aur `signal()` ke saath **condition variables** use karta hai.

---

## 8. Inter-Process Communication (IPC)

**IPC** = woh mechanisms jo **processes ko ek dusre ke saath data exchange aur synchronize** karne dete hain (processes ke alag address spaces hote hain, isliye unhe OS ki help chahiye).

**IPC kyun?** information sharing, computation speed-up (kaam split karna), modularity, convenience.

### Do fundamental models
| Shared memory | Message passing |
|---|---|
| OS ek shared region banata hai; processes usko directly read/write karte hain | Processes kernel ke through messages send/receive karte hain |
| **Fast** (system call sirf set up ke liye) | Slower (har message ke liye system call) |
| Synchronization programmer ko handle karna padta hai | Synchronization kernel handle karta hai |
| Same machine pe large data ke liye accha | Small data aur distributed systems ke liye accha |

### IPC methods
| Method | Description |
|---|---|
| **Pipe (anonymous)** | **Related** processes (parent–child) ke beech unidirectional byte stream. `ls \| grep txt` |
| **Named pipe (FIFO)** | File system mein iska ek name hota hai; **unrelated** processes ke beech kaam karta hai; bidirectional ho sakta hai (Windows) |
| **Message queue** | Kernel ke paas rakhi messages ki linked list; processes queue ID se send/receive karte hain |
| **Shared memory** | Common memory segment jo dono processes mein map hota hai (`shmget`, `mmap`) — sabse fast |
| **Semaphores** | Shared memory access ke synchronization ke liye use hote hain |
| **Signals** | Process ko asynchronous notification (`SIGKILL`, `SIGINT`, `SIGCHLD`) |
| **Sockets** | Communication endpoints — same machine ya network ke across |
| **Memory-mapped files** | File jo multiple processes ki memory mein map hoti hai |
| **RPC** | Remote Procedure Call — dusre process/machine ka function aise call karo jaise local ho |

### Message passing details
- **Direct** (`send(P, msg)`) vs **indirect** (mailbox/port ke through).
- **Synchronous (blocking)** vs **asynchronous (non-blocking)** send/receive.
- **Buffering:** zero capacity, bounded capacity, unbounded capacity.

---

## 9. Socket

- **Socket** do processes ke beech **communication ka endpoint** hai, jo **IP address + port number** se identify hota hai (e.g., `192.168.1.5:8080`).
- Ek connection sockets ke pair se identify hota hai: (client IP:port, server IP:port).
- Network ke across client–server communication ke liye use hota hai (ya locally Unix domain sockets ke saath).

### Types
| Type | Protocol | Feature |
|---|---|---|
| **Stream socket** (`SOCK_STREAM`) | TCP | Connection-oriented, reliable, ordered |
| **Datagram socket** (`SOCK_DGRAM`) | UDP | Connectionless, fast, delivery ki koi guarantee nahi |
| **Raw socket** | IP | Lower protocols ka direct access (ping, network tools) |
| **Unix domain socket** | local | Same machine pe file path ke through IPC |

### Socket system calls (TCP)
| Server | Client |
|---|---|
| `socket()` – create | `socket()` – create |
| `bind()` – IP:port attach karo | |
| `listen()` – connections ka wait karo | |
| `accept()` – client accept karo (blocks) | `connect()` – server se connect karo |
| `recv()/send()` (`read/write`) | `send()/recv()` |
| `close()` | `close()` |

Well-known ports: HTTP 80, HTTPS 443, SSH 22, FTP 21, DNS 53, SMTP 25.

---

## 10. Quick interview answers
- **Race condition kya hai?** Result shared data ke concurrent access ki timing pe depend karta hai.
- **CS solution ki 3 requirements?** Mutual exclusion, progress, bounded waiting.
- **Binary semaphore vs mutex?** Value range similar hai, lekin mutex ki ownership hoti hai; semaphore ek signaling mechanism hai.
- **Sabse fast IPC?** Shared memory.
- **Socket = ?** IP address + port number, two-way communication ka ek endpoint.
