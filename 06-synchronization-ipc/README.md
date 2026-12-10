# 06 — Concurrency, Synchronization, Semaphores, IPC & Sockets

> Day 8, 10, 11 topics + interview topics 17, 29, 31, 36, 43. Diagrams: [diagrams.md](diagrams.md)

---

## 1. Concurrency

- **Concurrency** = multiple processes/threads executing in **overlapping time** and possibly **sharing resources** (memory, files, devices).
- **Benefits:** better resource utilization, responsiveness, throughput.
- **Problems:** race conditions, deadlock, starvation, non-deterministic bugs.

### Independent vs cooperating processes
- **Independent:** doesn't share data with others; can't affect/be affected.
- **Cooperating:** shares data → needs **synchronization** and **IPC**.

---

## 2. Race Condition

When **two or more processes access shared data concurrently** and the **final result depends on the order of execution**.

**Example:** `count = 5`. P1 does `count++`, P2 does `count--`. Machine-level:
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

- **Critical section (CS):** part of code where a process accesses **shared resources**.
- Structure:
```
do {
    entry section      // ask permission
        critical section
    exit section       // release
        remainder section
} while (true);
```

### Requirements of a correct solution
1. **Mutual exclusion** — only one process in the CS at a time.
2. **Progress** — if no one is in CS, choice of who enters next can't be postponed indefinitely (only processes wanting to enter decide).
3. **Bounded waiting** — there is a limit on how many times others can enter before a waiting process gets its turn (no starvation).
4. (No assumption about speed or number of CPUs.)

### Solutions
| Type | Examples |
|---|---|
| Software | **Peterson's solution** (2 processes: `flag[]` + `turn`), Dekker's algorithm |
| Hardware | **Test-and-Set**, **Compare-and-Swap**, disabling interrupts (single CPU only) |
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

- A **binary lock**: `acquire()` before CS, `release()` after.
- Only the **owner** that locked it can unlock it.
- If implemented with busy waiting it's called a **spinlock** (good for very short CS on multicore — no context switch).

---

## 5. Semaphore

A **semaphore S** is an **integer variable** accessed only through two **atomic** operations (Dijkstra):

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
(Negative value = number of processes waiting.)

### Types
| Binary semaphore | Counting semaphore |
|---|---|
| Value 0 or 1 | Value 0..N |
| Used for **mutual exclusion** (like a mutex) | Used to control access to a resource with **N instances** (e.g., 3 printers, N buffer slots) |

### Mutex vs Semaphore
| Mutex | Semaphore |
|---|---|
| Locking mechanism | Signaling mechanism |
| Owned — only locker can unlock | Not owned — any process can signal |
| Binary (locked/unlocked) | Binary or counting |
| For mutual exclusion | For mutual exclusion **and** ordering/synchronization |

### Using semaphores for ordering
Ensure S1 (in P1) runs before S2 (in P2): `synch = 0`
```
P1: S1; signal(synch);
P2: wait(synch); S2;
```

### Problems with semaphores
- Wrong order (`signal` then `wait`) → breaks mutual exclusion.
- Forgetting `signal` → **deadlock**.
- Busy waiting wastes CPU (spinlock).
- **Priority inversion** — low-priority process holds lock needed by high-priority one (fix: priority inheritance).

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
- Many readers can read together; a writer needs **exclusive** access.
```c
semaphore rw_mutex = 1, mutex = 1; int read_count = 0;
Writer: wait(rw_mutex); write; signal(rw_mutex);
Reader: wait(mutex); read_count++; if (read_count == 1) wait(rw_mutex); signal(mutex);
        read;
        wait(mutex); read_count--; if (read_count == 0) signal(rw_mutex); signal(mutex);
```

### 6.3 Dining Philosophers
- 5 philosophers, 5 chopsticks; each needs both left and right chopsticks to eat.
- Naive solution (`wait(left); wait(right);`) can **deadlock** if all pick up left at once.
- Fixes: allow at most 4 to sit; pick both only if both free; odd philosopher picks left first, even picks right first.

---

## 7. Monitor
- High-level construct (Java `synchronized`, C# `lock`): shared data + procedures; **only one process active inside at a time** automatically.
- Uses **condition variables** with `wait()` and `signal()`.

---

## 8. Inter-Process Communication (IPC)

**IPC** = mechanisms that let **processes exchange data and synchronize** with each other (processes have separate address spaces, so they need OS help).

**Why IPC?** information sharing, computation speed-up (split work), modularity, convenience.

### Two fundamental models
| Shared memory | Message passing |
|---|---|
| OS creates a shared region; processes read/write it directly | Processes send/receive messages via the kernel |
| **Fast** (system call only to set up) | Slower (system call for every message) |
| Programmer must handle synchronization | Kernel handles synchronization |
| Good for large data on same machine | Good for small data & distributed systems |

### IPC methods
| Method | Description |
|---|---|
| **Pipe (anonymous)** | Unidirectional byte stream between **related** processes (parent–child). `ls \| grep txt` |
| **Named pipe (FIFO)** | Has a name in the file system; works between **unrelated** processes; can be bidirectional (Windows) |
| **Message queue** | Kernel-held linked list of messages; processes send/receive by queue ID |
| **Shared memory** | Common memory segment mapped into both processes (`shmget`, `mmap`) — fastest |
| **Semaphores** | Used for synchronization of shared memory access |
| **Signals** | Asynchronous notification to a process (`SIGKILL`, `SIGINT`, `SIGCHLD`) |
| **Sockets** | Communication endpoints — same machine or across a network |
| **Memory-mapped files** | File mapped into memory of multiple processes |
| **RPC** | Remote Procedure Call — call a function in another process/machine as if local |

### Message passing details
- **Direct** (`send(P, msg)`) vs **indirect** (via mailbox/port).
- **Synchronous (blocking)** vs **asynchronous (non-blocking)** send/receive.
- **Buffering:** zero capacity, bounded capacity, unbounded capacity.

---

## 9. Socket

- A **socket** is an **endpoint for communication** between two processes, identified by **IP address + port number** (e.g., `192.168.1.5:8080`).
- A connection is identified by a pair of sockets: (client IP:port, server IP:port).
- Used for client–server communication across a network (or locally with Unix domain sockets).

### Types
| Type | Protocol | Feature |
|---|---|---|
| **Stream socket** (`SOCK_STREAM`) | TCP | Connection-oriented, reliable, ordered |
| **Datagram socket** (`SOCK_DGRAM`) | UDP | Connectionless, fast, no delivery guarantee |
| **Raw socket** | IP | Direct access to lower protocols (ping, network tools) |
| **Unix domain socket** | local | IPC on the same machine via file path |

### Socket system calls (TCP)
| Server | Client |
|---|---|
| `socket()` – create | `socket()` – create |
| `bind()` – attach IP:port | |
| `listen()` – wait for connections | |
| `accept()` – accept a client (blocks) | `connect()` – connect to server |
| `recv()/send()` (`read/write`) | `send()/recv()` |
| `close()` | `close()` |

Well-known ports: HTTP 80, HTTPS 443, SSH 22, FTP 21, DNS 53, SMTP 25.

---

## 10. Quick interview answers
- **What is a race condition?** Result depends on timing of concurrent access to shared data.
- **3 requirements of CS solution?** Mutual exclusion, progress, bounded waiting.
- **Binary semaphore vs mutex?** Similar value range, but mutex has ownership; semaphore is a signaling mechanism.
- **Fastest IPC?** Shared memory.
- **Socket = ?** IP address + port number, an endpoint of two-way communication.
