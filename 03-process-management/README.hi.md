# 03 — Process Management (प्रोसेस प्रबंधन)

> Day 1, 2, 3, 10, 12 के topics + interview topics 4, 7, 32. Diagrams: [diagrams.md](diagrams.md)

---

## 1. Process क्या है?

- **Program** = passive entity है (disk पर code वाली एक file, जैसे `chrome.exe`)।
- **Process** = **program in execution (निष्पादन में प्रोग्राम)** — एक active entity जिसकी अपनी memory, registers, program counter और resources होते हैं।
- एक program **कई processes** बना सकता है (3 Chrome windows खोलें → multiple processes)।

### Process का memory layout
| Section | Contents |
|---|---|
| **Text (code)** | Compiled program instructions (read-only) |
| **Data** | Global और static variables |
| **Heap** | Dynamically allocated memory (`malloc`, `new`) — **ऊपर की ओर (upward)** बढ़ता है |
| **Stack** | Function calls, local variables, return addresses — **नीचे की ओर (downward)** बढ़ता है |

---

## 2. Process States और Life Cycle

| State | अर्थ |
|---|---|
| **New** | Process बनाया जा रहा है (PCB set up हो रहा है)। |
| **Ready** | Main memory में load है, CPU का इंतज़ार कर रहा है। |
| **Running** | Instructions CPU पर execute हो रहे हैं। (एक CPU core पर एक समय में केवल एक।) |
| **Waiting / Blocked** | किसी event का इंतज़ार कर रहा है (I/O completion, signal, resource)। |
| **Terminated / Exit** | Execution पूरा हो गया; resources release हो रहे हैं। |
| **Suspended Ready** | Ready process जिसे memory pressure के कारण **disk पर swap out** कर दिया गया (medium-term scheduler द्वारा)। |
| **Suspended Wait (Blocked)** | Waiting process जिसे disk पर swap out कर दिया गया। |

### Transitions (life cycle)
1. **New → Ready** — long-term scheduler द्वारा *admitted*।
2. **Ready → Running** — *scheduler dispatch* (short-term scheduler + dispatcher)।
3. **Running → Ready** — *interrupt / preemption* (time slice ख़त्म, higher priority वाला आ गया)।
4. **Running → Waiting** — process I/O request करता है या किसी event का इंतज़ार करता है।
5. **Waiting → Ready** — I/O/event पूरा हो गया।
6. **Running → Terminated** — process ख़त्म होता है (`exit()`) या kill कर दिया जाता है।
7. **Ready → Suspended Ready**, **Waiting → Suspended Wait** — swap out (medium-term scheduler)।
8. **Suspended Wait → Suspended Ready** — disk पर रहते हुए ही event पूरा हो जाता है।
9. **Suspended Ready → Ready** — वापस swap in।

> Process **कभी भी** सीधे **Waiting → Running** नहीं जा सकता; उसे पहले Ready में जाना पड़ता है।

---

## 3. Process Control Block (PCB)

**PCB** (जिसे **Task Control Block** भी कहते हैं) एक **kernel के अंदर का data structure** है जो **process के बारे में OS को जो कुछ भी जानना ज़रूरी है वह सब** store करता है। हर process का ठीक एक PCB होता है। Linux में यह `struct task_struct` है।

### PCB की संरचना (Structure)
| Field | Description |
|---|---|
| **Process ID (PID)** | Unique identifier; साथ में Parent PID (PPID) भी |
| **Process state** | New, Ready, Running, Waiting, Terminated |
| **Program Counter (PC)** | Execute होने वाले **अगले instruction** का address |
| **CPU registers** | Accumulator, index registers, stack pointer, general purpose registers — context switch पर save होते हैं |
| **CPU scheduling info** | Priority, scheduling queues के pointers, अन्य scheduling params |
| **Memory management info** | Base & limit registers, page tables या segment tables |
| **Accounting info** | उपयोग किया गया CPU time, time limits, job/process numbers |
| **I/O status info** | Open files की list, allocated I/O devices |
| **Pointer** | Queue में अगले PCB का link (ready queue, device queue) |

### PCB कैसे काम करता है
- Process बनने पर बनता है; terminate होने पर delete होता है।
- **Context switch** के समय, outgoing process की CPU state उसके **PCB में save** होती है और incoming process के **PCB से load** होती है।
- Scheduling queues (ready queue, I/O queues) असल में **PCBs की linked lists** होती हैं।
- PCBs protected kernel memory area में रखे जाते हैं (users उन्हें modify नहीं कर सकते)।

### Process Table
- **Process table** OS द्वारा maintain की गई **सभी PCBs की array/list** है (हर process की एक entry)।
- OS इसका उपयोग PID से कोई भी process ढूँढने, सभी processes list करने (`ps`, Task Manager), और scheduling manage करने के लिए करता है।

---

## 4. Schedulers और उनके Types

**Scheduler** OS का एक software है जो **तय करता है कि कौन सा process queues/states के बीच move करेगा**।

| | Long-term (Job scheduler) | Short-term (CPU scheduler) | Medium-term (Swapper) |
|---|---|---|---|
| तय करता है | **Job pool (disk)** से कौन से jobs **ready queue (memory)** में आएँगे | कौन सा **ready** process अगला **CPU** लेगा | कौन सा process memory और disk के बीच **swap out/in** होगा |
| Transition | New → Ready | Ready → Running | Ready/Waiting ↔ Suspended |
| Frequency | सबसे कम (minutes) | सबसे ज़्यादा (milliseconds) | Medium |
| Speed | Slow | बहुत fast | Medium |
| Controls | **Degree of multiprogramming** | CPU utilization/response | Memory भर जाने पर degree of multiprogramming कम करता है |
| कहाँ होता है | Batch systems; time-sharing में minimal | सभी systems | Time-sharing systems |

**Long-term scheduler को एक अच्छा mix रखना चाहिए**:
- **I/O-bound processes** — ज़्यादा समय I/O में लगाते हैं (text editor)।
- **CPU-bound processes** — ज़्यादा समय computing में लगाते हैं (video rendering)।

### Scheduler vs Dispatcher
| Scheduler | Dispatcher |
|---|---|
| **Select करता है** कि अगला कौन सा process चलेगा (decision maker) | Selected process को **CPU का control देता है** (action taker) |
| एक algorithm का उपयोग करता है (FCFS, RR, SJF…) | यह करता है: context switch, user mode में switch, program में सही location पर jump |
| Analysis में इसका समय आमतौर पर negligible माना जाता है | लगने वाला समय = **dispatch latency** (जितना कम हो उतना अच्छा) |
| तीन types (long, short, medium) | केवल एक type; short-term scheduler के साथ काम करता है |

---

## 5. Context Switching

**Definition:** वर्तमान में चल रहे process की **state (context)** को उसके PCB में save करना और अगले process की **saved state** को उसके PCB से **load करना** ताकि वह आगे चल सके।

**Steps:**
1. Interrupt / system call / timer expiry होता है।
2. OS P1 का **PC, registers, stack pointer, state** **PCB1** में save करता है।
3. P1 की state Ready/Waiting में बदलती है; PCB1 सही queue में move होता है।
4. Scheduler P2 को select करता है।
5. OS **PCB2** से P2 का PC, registers, memory info load करता है; MMU/page table base update करता है।
6. P2 state → Running; CPU P2 को resume करता है।

**Triggers:** timer interrupt (time slice), I/O request, higher-priority process का आना, hardware interrupt, block करने वाला system call।

**Overhead:** Context switch time **pure overhead** है — कोई useful काम नहीं होता। Costs में registers save/restore करना, TLB flush करना, cache misses (cold cache) शामिल हैं। आमतौर पर microseconds।

**Context switch vs mode switch:** mode switch = **उसी process के अंदर** user mode ↔ kernel mode (जैसे system call)। Context switch = **कौन सा process** चल रहा है उसे बदलना। Context switch में हमेशा mode switch होता है, लेकिन उल्टा ज़रूरी नहीं।

**Thread context switch** process context switch से सस्ता है क्योंकि एक ही process के threads address space share करते हैं (page table/TLB switch नहीं होता)।

---

## 6. Process Operations

- **Creation:** parent child को create करता है (Unix में `fork()`, Windows में `CreateProcess()`) → इससे एक **process tree** बनता है। Child parent के सभी/कुछ/शून्य resources share कर सकता है। `exec()` child की memory को एक नए program से replace कर देता है।
- **Termination:** `exit()`; parent `wait()` से status collect करता है। Parent child को kill कर सकता है (`kill()`)।
- **Cascading termination:** कुछ systems में, अगर parent terminate होता है तो सभी children भी terminate हो जाते हैं।

---

## 7. Zombie Process और Orphan Process

### Zombie process
- ऐसा process जो **execution पूरा कर चुका है** (`exit()` call हो गया) लेकिन **process table में अभी भी उसकी entry है** क्योंकि उसके **parent ने `wait()` call नहीं किया** उसका exit status पढ़ने के लिए।
- `ps` में state **`Z` / `<defunct>`** दिखती है।
- यह **कोई CPU या memory उपयोग नहीं करता**, लेकिन एक **PID** और process-table slot घेरे रखता है। बहुत सारे zombies → system के PIDs ख़त्म हो सकते हैं।
- **Fix:** parent `wait()`/`waitpid()` call करे; `SIGCHLD` handle करे; या parent को kill करें ताकि `init` adopt करके zombies को reap करे।

```c
// zombie example
if (fork() > 0) {
    sleep(50);      // parent sleeps, never calls wait()
} else {
    exit(0);        // child exits → becomes zombie for 50 s
}
```

### Orphan process
- ऐसा process जिसका **parent उससे पहले terminate हो गया**, जबकि child **अभी भी running** है।
- इसे **`init` (PID 1)** / `systemd` **adopt कर लेता है**, जो बाद में `wait()` call करके इसे clean up करता है।

| Zombie | Orphan |
|---|---|
| Child dead है, parent alive है लेकिन `wait()` नहीं किया | Parent dead है, child अभी भी running |
| Process table entry occupy करता है | Normal running process, init द्वारा adopted |

### Daemon process
- Background process जिसका कोई controlling terminal नहीं होता (जैसे `sshd`, `cron`)। जानबूझकर orphan बनाया जाता है।

---

## 8. Quick interview answers
- **Program vs process?** Program = disk पर passive code; process = state के साथ execution में program।
- **PCB में क्या होता है?** PID, state, PC, registers, scheduling info, memory info, accounting, I/O status।
- **Degree of multiprogramming कौन control करता है?** Long-term scheduler।
- **Context switching overhead क्यों है?** Save/restore के दौरान CPU कोई useful काम नहीं करता; साथ ही TLB/cache cold हो जाते हैं।
- **Zombie को कैसे kill करें?** उसे kill नहीं कर सकते (वह पहले से dead है) — parent से reap करवाएँ या parent को kill करें।
