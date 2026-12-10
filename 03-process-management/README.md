# 03 — Process Management

> Day 1, 2, 3, 10, 12 topics + interview topics 4, 7, 32. Diagrams: [diagrams.md](diagrams.md)

---

## 1. What is a Process?

- **Program** = passive entity (a file with code on disk, e.g. `chrome.exe`).
- **Process** = **program in execution** — an active entity with its own memory, registers, program counter and resources.
- One program can create **many processes** (open 3 Chrome windows → multiple processes).

### Memory layout of a process
| Section | Contents |
|---|---|
| **Text (code)** | Compiled program instructions (read-only) |
| **Data** | Global and static variables |
| **Heap** | Dynamically allocated memory (`malloc`, `new`) — grows **upward** |
| **Stack** | Function calls, local variables, return addresses — grows **downward** |

---

## 2. Process States & Life Cycle

| State | Meaning |
|---|---|
| **New** | Process is being created (PCB being set up). |
| **Ready** | Loaded in main memory, waiting for the CPU. |
| **Running** | Instructions are executing on the CPU. (Only one per CPU core at a time.) |
| **Waiting / Blocked** | Waiting for an event (I/O completion, signal, resource). |
| **Terminated / Exit** | Finished execution; resources being released. |
| **Suspended Ready** | Ready process **swapped out to disk** (by medium-term scheduler) due to memory pressure. |
| **Suspended Wait (Blocked)** | Waiting process swapped out to disk. |

### Transitions (life cycle)
1. **New → Ready** — *admitted* by long-term scheduler.
2. **Ready → Running** — *scheduler dispatch* (short-term scheduler + dispatcher).
3. **Running → Ready** — *interrupt / preemption* (time slice over, higher priority arrived).
4. **Running → Waiting** — process requests I/O or waits for event.
5. **Waiting → Ready** — I/O/event completed.
6. **Running → Terminated** — process finishes (`exit()`) or is killed.
7. **Ready → Suspended Ready**, **Waiting → Suspended Wait** — swapped out (medium-term scheduler).
8. **Suspended Wait → Suspended Ready** — event completes while on disk.
9. **Suspended Ready → Ready** — swapped back in.

> A process can **never** go directly from **Waiting → Running**; it must go to Ready first.

---

## 3. Process Control Block (PCB)

**PCB** (also called **Task Control Block**) is a **data structure in the kernel** that stores **everything the OS needs to know about a process**. Every process has exactly one PCB. In Linux it is `struct task_struct`.

### Structure of PCB
| Field | Description |
|---|---|
| **Process ID (PID)** | Unique identifier; also Parent PID (PPID) |
| **Process state** | New, Ready, Running, Waiting, Terminated |
| **Program Counter (PC)** | Address of the **next instruction** to execute |
| **CPU registers** | Accumulator, index registers, stack pointer, general purpose registers — saved on context switch |
| **CPU scheduling info** | Priority, pointers to scheduling queues, other scheduling params |
| **Memory management info** | Base & limit registers, page tables or segment tables |
| **Accounting info** | CPU time used, time limits, job/process numbers |
| **I/O status info** | List of open files, allocated I/O devices |
| **Pointer** | Link to next PCB in a queue (ready queue, device queue) |

### Working of PCB
- Created when the process is created; deleted when it terminates.
- During a **context switch**, CPU state is **saved into the PCB** of the outgoing process and **loaded from the PCB** of the incoming process.
- Scheduling queues (ready queue, I/O queues) are actually **linked lists of PCBs**.
- PCBs are kept in a protected kernel memory area (users cannot modify them).

### Process Table
- The **process table** is an **array/list of all PCBs** (one entry per process) maintained by the OS.
- The OS uses it to find any process by PID, list all processes (`ps`, Task Manager), and manage scheduling.

---

## 4. Schedulers and Their Types

A **scheduler** is OS software that **selects which process moves between queues/states**.

| | Long-term (Job scheduler) | Short-term (CPU scheduler) | Medium-term (Swapper) |
|---|---|---|---|
| Decides | Which jobs from the **job pool (disk)** enter **ready queue (memory)** | Which **ready** process gets the **CPU** next | Which process to **swap out/in** between memory and disk |
| Transition | New → Ready | Ready → Running | Ready/Waiting ↔ Suspended |
| Frequency | Least frequent (minutes) | Most frequent (milliseconds) | Medium |
| Speed | Slow | Very fast | Medium |
| Controls | **Degree of multiprogramming** | CPU utilization/response | Reduces degree of multiprogramming when memory is full |
| Present in | Batch systems; minimal in time-sharing | All systems | Time-sharing systems |

**Long-term scheduler should keep a good mix** of:
- **I/O-bound processes** — spend more time doing I/O (text editor).
- **CPU-bound processes** — spend more time computing (video rendering).

### Scheduler vs Dispatcher
| Scheduler | Dispatcher |
|---|---|
| **Selects** which process runs next (decision maker) | **Gives control of CPU** to the selected process (action taker) |
| Uses an algorithm (FCFS, RR, SJF…) | Performs: context switch, switch to user mode, jump to correct location in program |
| Time taken is usually negligible in analysis | Time taken = **dispatch latency** (should be as low as possible) |
| Three types (long, short, medium) | Only one type; works with short-term scheduler |

---

## 5. Context Switching

**Definition:** Saving the **state (context)** of the currently running process into its PCB and **loading the saved state** of the next process from its PCB so it can continue.

**Steps:**
1. Interrupt / system call / timer expiry occurs.
2. OS saves **PC, registers, stack pointer, state** of P1 into **PCB1**.
3. P1's state changed to Ready/Waiting; PCB1 moved to the right queue.
4. Scheduler selects P2.
5. OS loads PC, registers, memory info of P2 from **PCB2**; updates MMU/page table base.
6. P2 state → Running; CPU resumes P2.

**Triggers:** timer interrupt (time slice), I/O request, higher-priority process arrives, hardware interrupt, system call that blocks.

**Overhead:** Context switch time is **pure overhead** — no useful work happens. Costs include saving/restoring registers, flushing TLB, cache misses (cold cache). Typically microseconds.

**Context switch vs mode switch:** mode switch = user mode ↔ kernel mode **inside the same process** (e.g., system call). Context switch = changing **which process** runs. A context switch always involves a mode switch, not vice versa.

**Thread context switch** is cheaper than process context switch because threads of the same process share the address space (no page table/TLB switch).

---

## 6. Process Operations

- **Creation:** parent creates child (`fork()` in Unix, `CreateProcess()` in Windows) → forms a **process tree**. Child can share all/some/no resources of parent. `exec()` replaces child's memory with a new program.
- **Termination:** `exit()`; parent collects status with `wait()`. Parent may kill child (`kill()`).
- **Cascading termination:** in some systems, if the parent terminates, all children are terminated.

---

## 7. Zombie Process and Orphan Process

### Zombie process
- A process that has **finished execution** (`exit()` called) but **still has an entry in the process table** because its **parent hasn't called `wait()`** to read its exit status.
- State shown as **`Z` / `<defunct>`** in `ps`.
- It uses **no CPU or memory**, but holds a **PID** and a process-table slot. Too many zombies → system can run out of PIDs.
- **Fix:** parent calls `wait()`/`waitpid()`; handle `SIGCHLD`; or kill the parent so `init` adopts and reaps zombies.

```c
// zombie example
if (fork() > 0) {
    sleep(50);      // parent sleeps, never calls wait()
} else {
    exit(0);        // child exits → becomes zombie for 50 s
}
```

### Orphan process
- A process whose **parent terminated before it**, while the child is **still running**.
- It is **adopted by `init` (PID 1)** / `systemd`, which later calls `wait()` and cleans it up.

| Zombie | Orphan |
|---|---|
| Child is dead, parent alive but didn't `wait()` | Parent is dead, child still running |
| Occupies process table entry | Normal running process, adopted by init |

### Daemon process
- Background process with no controlling terminal (e.g., `sshd`, `cron`). Intentionally orphaned.

---

## 8. Quick interview answers
- **Program vs process?** Program = passive code on disk; process = program in execution with state.
- **What's in a PCB?** PID, state, PC, registers, scheduling info, memory info, accounting, I/O status.
- **Who controls degree of multiprogramming?** Long-term scheduler.
- **Why is context switching overhead?** CPU does no useful work during save/restore; also TLB/cache get cold.
- **How to kill a zombie?** You can't kill it (already dead) — make the parent reap it or kill the parent.
