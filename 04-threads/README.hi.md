# 04 — Threads, Multithreading और Multitasking

> Day 1 / Day 5 के topics + interview topics 5, 6. Diagrams: [diagrams.md](diagrams.md)

---

## 1. Thread क्या है?

- **Thread** एक process के अंदर **CPU execution की सबसे छोटी इकाई (unit)** है — एक "lightweight process"।
- एक process में **एक या कई threads** हो सकते हैं। Process के सभी threads एक ही program चलाते हैं लेकिन एक ही समय पर अलग-अलग हिस्से execute कर सकते हैं।

### Threads क्या share करते हैं vs क्या उनका अपना होता है
| Process के सभी threads द्वारा shared | हर thread का private |
|---|---|
| Code (text) section | Thread ID |
| Data section (globals) | Program counter |
| Heap | Register set |
| Open files, signals | **Stack** |
| Address space | Thread state |

हर thread का एक **Thread Control Block (TCB)** होता है (thread ID, PC, registers, stack pointer, state, उसके PCB का pointer)।

### Threads क्यों? (लाभ)
1. **Responsiveness** — जब worker thread data load कर रहा हो तब भी UI thread responsive रहता है।
2. **Resource sharing** — threads default रूप से memory share करते हैं (IPC की ज़रूरत नहीं)।
3. **Economy** — thread बनाना और threads switch करना processes की तुलना में बहुत सस्ता है।
4. **Scalability** — threads multiple cores पर parallel चल सकते हैं।

**उदाहरण:** एक browser tab: एक thread page render करता है, एक images download करता है, एक JavaScript चलाता है। एक word processor: एक thread typing के लिए, एक spell-check के लिए, एक autosave के लिए।

---

## 2. Process vs Thread

| Process | Thread |
|---|---|
| Program in execution | Process के अंदर execution की इकाई |
| Heavyweight | Lightweight |
| अपना स्वयं का address space | Sibling threads के साथ address space share करता है |
| Creation और context switch धीमे होते हैं | Creation और context switch तेज़ होते हैं |
| Communication के लिए IPC चाहिए (pipes, sockets, shared memory) | Shared memory से सीधे communicate करते हैं |
| एक process crash होने से दूसरे प्रभावित नहीं होते | एक thread crash पूरे process को kill कर सकता है |
| Isolated → अधिक secure | कम isolation → synchronization चाहिए |

---

## 3. Threads के Types

### User-level threads (ULT)
- **User space में एक thread library** द्वारा manage होते हैं (जैसे पुराने Java green threads, कुछ systems पर POSIX Pthreads)।
- Kernel को **पता ही नहीं** होता कि ये मौजूद हैं — उसे सिर्फ़ एक process दिखता है।
- **Pros:** तेज़ creation/switch (कोई kernel call नहीं), portable, custom scheduling।
- **Cons:** अगर एक thread **blocking system call करता है, तो पूरा process block हो जाता है**; multiple cores का उपयोग नहीं कर सकते।

### Kernel-level threads (KLT)
- **सीधे OS kernel द्वारा** manage होते हैं (Windows threads, `clone()` के ज़रिए Linux threads)।
- **Pros:** एक blocked thread दूसरों को block नहीं करता; multicore पर true parallelism।
- **Cons:** create/switch करने में धीमे (system calls चाहिए)।

### Multithreading models (ULT → KLT mapping)
| Model | Mapping | Notes |
|---|---|---|
| **Many-to-One** | कई user threads → 1 kernel thread | Blocking call सभी को block कर देता है; कोई parallelism नहीं (Green threads) |
| **One-to-One** | हर user thread → 1 kernel thread | True parallelism; कई kernel threads का overhead (Linux, Windows) |
| **Many-to-Many** | M user threads → N kernel threads (N ≤ M) | दोनों का सबसे अच्छा; complex (older Solaris) |

---

## 4. Multithreading

- **Multithreading** = एक **single process में multiple threads** जो concurrently execute होते हैं (एक core पर interleaving से, या multiple cores पर parallel)।
- सभी threads process की memory और resources share करते हैं।
- Shared data पर race conditions से बचने के लिए **synchronization** (mutex, semaphore) चाहिए (folder 06 देखें)।

## 5. Multitasking

- **Multitasking** = OS **multiple processes (tasks)** को concurrently चलाता है, हर एक को CPU का एक time slice देकर।
- हर task का अपना memory space होता है; OS उनके बीच context switch करता है।
- Types:
  - **Preemptive multitasking** — OS timer का उपयोग करके CPU छीन लेता है (Windows, Linux)।
  - **Cooperative multitasking** — process स्वेच्छा से CPU छोड़ता है (पुराना Windows 3.x, पुराना Mac OS)।

## 6. Multithreading vs Multitasking

| Multitasking | Multithreading |
|---|---|
| Multiple **processes** concurrently चलते हैं | **एक process के multiple threads** concurrently चलते हैं |
| हर process की अलग memory होती है | Threads एक ही memory share करते हैं |
| Processes के बीच context switch → heavy | Threads के बीच switch → light |
| Communication IPC से (धीमा) | Communication shared variables से (तेज़) |
| अधिक isolation / secure | कम isolation, synchronization चाहिए |
| उदाहरण: Chrome + VS Code + Spotify एक साथ चलाना | उदाहरण: Chrome का page render करते हुए files download करना |

---

## 7. Concurrency vs Parallelism
- **Concurrency:** multiple tasks overlapping समय में **progress कर रहे हैं** (1 core पर interleaving से भी हो सकता है)।
- **Parallelism:** multiple tasks **एक ही क्षण पर execute हो रहे हैं** (multiple cores/CPUs चाहिए)।

---

## 8. Quick interview answers
- **Thread को lightweight क्यों कहते हैं?** यह अपने process के साथ code, data, heap, files share करता है; इसे सिर्फ़ अपना stack और registers चाहिए।
- **Threads क्या share नहीं (NOT) करते?** Stack, registers, program counter, thread ID।
- **क्या thread बिना process के मौजूद हो सकता है?** नहीं — हर thread किसी process का होता है।
- **User vs kernel threads?** User threads को एक library manage करती है (तेज़, लेकिन एक blocking call सभी को block कर देता है); kernel threads को OS manage करता है (धीमे, लेकिन parallel और independent)।
