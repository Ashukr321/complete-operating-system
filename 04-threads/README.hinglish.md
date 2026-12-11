# 04 — Threads, Multithreading & Multitasking

> Day 1 / Day 5 ke topics + interview topics 5, 6. Diagrams: [diagrams.md](diagrams.md)

---

## 1. Thread kya hai?

- **Thread** ek process ke andar **CPU execution ki sabse chhoti unit** hai — ek "lightweight process".
- Ek process mein **ek ya bahut saare threads** ho sakte hain. Process ke saare threads same program chalate hain lekin ek hi time par alag-alag parts execute kar sakte hain.

### Threads kya share karte hain vs kya unka apna hota hai
| Process ke saare threads dwara shared | Har thread ka private |
|---|---|
| Code (text) section | Thread ID |
| Data section (globals) | Program counter |
| Heap | Register set |
| Open files, signals | **Stack** |
| Address space | Thread state |

Har thread ka ek **Thread Control Block (TCB)** hota hai (thread ID, PC, registers, stack pointer, state, uske PCB ka pointer).

### Threads kyun? (benefits)
1. **Responsiveness** — jab worker thread data load kar raha ho tab bhi UI thread responsive rehta hai.
2. **Resource sharing** — threads by default memory share karte hain (IPC ki zaroorat nahi).
3. **Economy** — thread create karna aur threads switch karna processes ke muqable bahut sasta hai.
4. **Scalability** — threads multiple cores par parallel chal sakte hain.

**Example:** Ek browser tab: ek thread page render karta hai, ek images download karta hai, ek JavaScript chalata hai. Ek word processor: ek thread typing ke liye, ek spell-check ke liye, ek autosave ke liye.

---

## 2. Process vs Thread

| Process | Thread |
|---|---|
| Program in execution | Process ke andar execution ki unit |
| Heavyweight | Lightweight |
| Apna khud ka address space | Sibling threads ke saath address space share karta hai |
| Creation & context switch slow hote hain | Creation & context switch fast hote hain |
| Communication ke liye IPC chahiye (pipes, sockets, shared memory) | Shared memory se directly communicate karte hain |
| Ek process crash hone se dusre affect nahi hote | Ek thread crash poore process ko kill kar sakta hai |
| Isolated → zyada secure | Kam isolation → synchronization chahiye |

---

## 3. Threads ke Types

### User-level threads (ULT)
- **User space mein ek thread library** dwara manage hote hain (jaise purane Java green threads, kuch systems par POSIX Pthreads).
- Kernel ko **pata hi nahi** hota ki yeh exist karte hain — use sirf ek process dikhta hai.
- **Pros:** fast creation/switch (koi kernel call nahi), portable, custom scheduling.
- **Cons:** agar ek thread **blocking system call karta hai, to poora process block ho jata hai**; multiple cores use nahi kar sakte.

### Kernel-level threads (KLT)
- **Seedhe OS kernel dwara** manage hote hain (Windows threads, `clone()` ke through Linux threads).
- **Pros:** ek blocked thread dusron ko block nahi karta; multicore par true parallelism.
- **Cons:** create/switch karne mein slow (system calls chahiye).

### Multithreading models (ULT → KLT mapping)
| Model | Mapping | Notes |
|---|---|---|
| **Many-to-One** | Bahut saare user threads → 1 kernel thread | Blocking call sabko block kar deta hai; koi parallelism nahi (Green threads) |
| **One-to-One** | Har user thread → 1 kernel thread | True parallelism; bahut saare kernel threads ka overhead (Linux, Windows) |
| **Many-to-Many** | M user threads → N kernel threads (N ≤ M) | Dono ka best; complex (older Solaris) |

---

## 4. Multithreading

- **Multithreading** = ek **single process mein multiple threads** jo concurrently execute hote hain (ek core par interleaving se, ya multiple cores par parallel).
- Saare threads process ki memory aur resources share karte hain.
- Shared data par race conditions se bachne ke liye **synchronization** (mutex, semaphore) chahiye (folder 06 dekho).

## 5. Multitasking

- **Multitasking** = OS **multiple processes (tasks)** ko concurrently chalata hai, har ek ko CPU ka ek time slice deke.
- Har task ka apna memory space hota hai; OS unke beech context switch karta hai.
- Types:
  - **Preemptive multitasking** — OS timer use karke CPU chheen leta hai (Windows, Linux).
  - **Cooperative multitasking** — process apni marzi se CPU chhodta hai (purana Windows 3.x, purana Mac OS).

## 6. Multithreading vs Multitasking

| Multitasking | Multithreading |
|---|---|
| Multiple **processes** concurrently chalte hain | **Ek process ke multiple threads** concurrently chalte hain |
| Har process ki alag memory hoti hai | Threads same memory share karte hain |
| Processes ke beech context switch → heavy | Threads ke beech switch → light |
| Communication IPC se (slow) | Communication shared variables se (fast) |
| Zyada isolation / secure | Kam isolation, synchronization chahiye |
| Example: Chrome + VS Code + Spotify ek saath chalana | Example: Chrome ka page render karte hue files download karna |

---

## 7. Concurrency vs Parallelism
- **Concurrency:** multiple tasks overlapping time mein **progress kar rahe hain** (1 core par interleaving se bhi ho sakta hai).
- **Parallelism:** multiple tasks **ek hi instant par execute ho rahe hain** (multiple cores/CPUs chahiye).

---

## 8. Quick interview answers
- **Thread ko lightweight kyun kehte hain?** Yeh apne process ke saath code, data, heap, files share karta hai; ise sirf apna stack aur registers chahiye.
- **Threads kya share NAHI karte?** Stack, registers, program counter, thread ID.
- **Kya thread bina process ke exist kar sakta hai?** Nahi — har thread kisi process ka hota hai.
- **User vs kernel threads?** User threads ek library manage karti hai (fast, lekin ek blocking call sabko block kar deta hai); kernel threads OS manage karta hai (slow, lekin parallel aur independent).
