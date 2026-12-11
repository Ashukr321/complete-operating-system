# 03 — Process Management

> Day 1, 2, 3, 10, 12 ke topics + interview topics 4, 7, 32. Diagrams: [diagrams.md](diagrams.md)

---

## 1. Process kya hai?

- **Program** = passive entity hai (disk par code wali ek file, jaise `chrome.exe`).
- **Process** = **program in execution** — ek active entity jiske paas apni memory, registers, program counter aur resources hote hain.
- Ek program **bahut saare processes** bana sakta hai (3 Chrome windows kholo → multiple processes).

### Process ka memory layout
| Section | Contents |
|---|---|
| **Text (code)** | Compiled program instructions (read-only) |
| **Data** | Global aur static variables |
| **Heap** | Dynamically allocated memory (`malloc`, `new`) — **upward** grow hota hai |
| **Stack** | Function calls, local variables, return addresses — **downward** grow hota hai |

---

## 2. Process States & Life Cycle

| State | Matlab |
|---|---|
| **New** | Process create ho raha hai (PCB set up ho raha hai). |
| **Ready** | Main memory mein load hai, CPU ka wait kar raha hai. |
| **Running** | Instructions CPU par execute ho rahi hain. (Ek CPU core par ek time mein sirf ek.) |
| **Waiting / Blocked** | Kisi event ka wait kar raha hai (I/O completion, signal, resource). |
| **Terminated / Exit** | Execution khatam; resources release ho rahe hain. |
| **Suspended Ready** | Ready process jo memory pressure ki wajah se **disk par swap out** kar diya gaya (medium-term scheduler dwara). |
| **Suspended Wait (Blocked)** | Waiting process jo disk par swap out ho gaya. |

### Transitions (life cycle)
1. **New → Ready** — long-term scheduler dwara *admitted*.
2. **Ready → Running** — *scheduler dispatch* (short-term scheduler + dispatcher).
3. **Running → Ready** — *interrupt / preemption* (time slice khatam, higher priority wala aa gaya).
4. **Running → Waiting** — process I/O request karta hai ya kisi event ka wait karta hai.
5. **Waiting → Ready** — I/O/event complete ho gaya.
6. **Running → Terminated** — process finish hota hai (`exit()`) ya kill kar diya jata hai.
7. **Ready → Suspended Ready**, **Waiting → Suspended Wait** — swap out (medium-term scheduler).
8. **Suspended Wait → Suspended Ready** — disk par rehte hue hi event complete ho jata hai.
9. **Suspended Ready → Ready** — wapas swap in.

> Process **kabhi bhi** directly **Waiting → Running** nahi ja sakta; pehle use Ready mein jana padta hai.

---

## 3. Process Control Block (PCB)

**PCB** (jise **Task Control Block** bhi kehte hain) ek **kernel ke andar ka data structure** hai jo **process ke baare mein OS ko jo kuch bhi jaanna hai woh sab** store karta hai. Har process ka exactly ek PCB hota hai. Linux mein yeh `struct task_struct` hai.

### PCB ka structure
| Field | Description |
|---|---|
| **Process ID (PID)** | Unique identifier; saath mein Parent PID (PPID) bhi |
| **Process state** | New, Ready, Running, Waiting, Terminated |
| **Program Counter (PC)** | Execute hone wali **next instruction** ka address |
| **CPU registers** | Accumulator, index registers, stack pointer, general purpose registers — context switch par save hote hain |
| **CPU scheduling info** | Priority, scheduling queues ke pointers, baaki scheduling params |
| **Memory management info** | Base & limit registers, page tables ya segment tables |
| **Accounting info** | Use hua CPU time, time limits, job/process numbers |
| **I/O status info** | Open files ki list, allocated I/O devices |
| **Pointer** | Queue mein next PCB ka link (ready queue, device queue) |

### PCB kaise kaam karta hai
- Process create hone par banta hai; terminate hone par delete hota hai.
- **Context switch** ke time, outgoing process ki CPU state uske **PCB mein save** hoti hai aur incoming process ke **PCB se load** hoti hai.
- Scheduling queues (ready queue, I/O queues) asal mein **PCBs ki linked lists** hoti hain.
- PCBs protected kernel memory area mein rakhe jaate hain (users unhe modify nahi kar sakte).

### Process Table
- **Process table** OS dwara maintain ki gayi **saare PCBs ki array/list** hai (har process ki ek entry).
- OS iska use PID se koi bhi process dhoondhne, saare processes list karne (`ps`, Task Manager), aur scheduling manage karne ke liye karta hai.

---

## 4. Schedulers aur unke Types

**Scheduler** OS ka ek software hai jo **decide karta hai ki kaunsa process queues/states ke beech move karega**.

| | Long-term (Job scheduler) | Short-term (CPU scheduler) | Medium-term (Swapper) |
|---|---|---|---|
| Decide karta hai | **Job pool (disk)** se kaunse jobs **ready queue (memory)** mein aayenge | Kaunsa **ready** process next **CPU** lega | Kaunsa process memory aur disk ke beech **swap out/in** hoga |
| Transition | New → Ready | Ready → Running | Ready/Waiting ↔ Suspended |
| Frequency | Sabse kam (minutes) | Sabse zyada (milliseconds) | Medium |
| Speed | Slow | Bahut fast | Medium |
| Controls | **Degree of multiprogramming** | CPU utilization/response | Memory full hone par degree of multiprogramming kam karta hai |
| Kahan hota hai | Batch systems; time-sharing mein minimal | Saare systems | Time-sharing systems |

**Long-term scheduler ko ek achha mix rakhna chahiye**:
- **I/O-bound processes** — zyada time I/O mein lagate hain (text editor).
- **CPU-bound processes** — zyada time computing mein lagate hain (video rendering).

### Scheduler vs Dispatcher
| Scheduler | Dispatcher |
|---|---|
| **Select karta hai** ki next kaunsa process chalega (decision maker) | Selected process ko **CPU ka control deta hai** (action taker) |
| Ek algorithm use karta hai (FCFS, RR, SJF…) | Yeh karta hai: context switch, user mode mein switch, program mein sahi location par jump |
| Analysis mein iska time usually negligible maana jata hai | Lagne wala time = **dispatch latency** (jitna kam ho utna achha) |
| Teen types (long, short, medium) | Sirf ek type; short-term scheduler ke saath kaam karta hai |

---

## 5. Context Switching

**Definition:** Currently running process ki **state (context)** ko uske PCB mein save karna aur next process ki **saved state** ko uske PCB se **load karna** taaki woh continue kar sake.

**Steps:**
1. Interrupt / system call / timer expiry hota hai.
2. OS P1 ka **PC, registers, stack pointer, state** **PCB1** mein save karta hai.
3. P1 ki state Ready/Waiting mein change hoti hai; PCB1 sahi queue mein move hota hai.
4. Scheduler P2 ko select karta hai.
5. OS **PCB2** se P2 ka PC, registers, memory info load karta hai; MMU/page table base update karta hai.
6. P2 state → Running; CPU P2 ko resume karta hai.

**Triggers:** timer interrupt (time slice), I/O request, higher-priority process ka aana, hardware interrupt, block karne wala system call.

**Overhead:** Context switch time **pure overhead** hai — koi useful kaam nahi hota. Costs mein registers save/restore karna, TLB flush karna, cache misses (cold cache) shaamil hain. Typically microseconds.

**Context switch vs mode switch:** mode switch = **same process ke andar** user mode ↔ kernel mode (jaise system call). Context switch = **kaunsa process** chal raha hai woh badalna. Context switch mein hamesha mode switch hota hai, lekin ulta zaroori nahi.

**Thread context switch** process context switch se sasta hai kyunki same process ke threads address space share karte hain (page table/TLB switch nahi hota).

---

## 6. Process Operations

- **Creation:** parent child ko create karta hai (Unix mein `fork()`, Windows mein `CreateProcess()`) → isse ek **process tree** banta hai. Child parent ke saare/kuch/zero resources share kar sakta hai. `exec()` child ki memory ko ek naye program se replace kar deta hai.
- **Termination:** `exit()`; parent `wait()` se status collect karta hai. Parent child ko kill kar sakta hai (`kill()`).
- **Cascading termination:** kuch systems mein, agar parent terminate hota hai to saare children bhi terminate ho jaate hain.

---

## 7. Zombie Process aur Orphan Process

### Zombie process
- Aisa process jo **execution finish kar chuka hai** (`exit()` call ho gaya) lekin **process table mein abhi bhi uski entry hai** kyunki uske **parent ne `wait()` call nahi kiya** uska exit status padhne ke liye.
- `ps` mein state **`Z` / `<defunct>`** dikhti hai.
- Yeh **koi CPU ya memory use nahi karta**, lekin ek **PID** aur process-table slot pakad ke rakhta hai. Bahut saare zombies → system ke PIDs khatam ho sakte hain.
- **Fix:** parent `wait()`/`waitpid()` call kare; `SIGCHLD` handle kare; ya parent ko kill karo taaki `init` adopt karke zombies ko reap kare.

```c
// zombie example
if (fork() > 0) {
    sleep(50);      // parent sleeps, never calls wait()
} else {
    exit(0);        // child exits → becomes zombie for 50 s
}
```

### Orphan process
- Aisa process jiska **parent usse pehle terminate ho gaya**, jabki child **abhi bhi running** hai.
- Ise **`init` (PID 1)** / `systemd` **adopt kar leta hai**, jo baad mein `wait()` call karke ise clean up karta hai.

| Zombie | Orphan |
|---|---|
| Child dead hai, parent alive hai lekin `wait()` nahi kiya | Parent dead hai, child abhi bhi running |
| Process table entry occupy karta hai | Normal running process, init dwara adopted |

### Daemon process
- Background process jiska koi controlling terminal nahi hota (jaise `sshd`, `cron`). Jaan-boojh kar orphan banaya jata hai.

---

## 8. Quick interview answers
- **Program vs process?** Program = disk par passive code; process = state ke saath execution mein program.
- **PCB mein kya hota hai?** PID, state, PC, registers, scheduling info, memory info, accounting, I/O status.
- **Degree of multiprogramming kaun control karta hai?** Long-term scheduler.
- **Context switching overhead kyun hai?** Save/restore ke dauran CPU koi useful kaam nahi karta; saath hi TLB/cache cold ho jaate hain.
- **Zombie ko kaise kill karein?** Use kill nahi kar sakte (woh already dead hai) — parent se reap karwao ya parent ko kill karo.
