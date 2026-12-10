# 04 — Threads, Multithreading & Multitasking

> Day 1 / Day 5 topics + interview topics 5, 6. Diagrams: [diagrams.md](diagrams.md)

---

## 1. What is a Thread?

- A **thread** is the **smallest unit of CPU execution** inside a process — a "lightweight process".
- A process can have **one or many threads**. All threads of a process run the same program but can execute different parts at the same time.

### What threads share vs own
| Shared by all threads of a process | Private to each thread |
|---|---|
| Code (text) section | Thread ID |
| Data section (globals) | Program counter |
| Heap | Register set |
| Open files, signals | **Stack** |
| Address space | Thread state |

Each thread has a **Thread Control Block (TCB)** (thread ID, PC, registers, stack pointer, state, pointer to its PCB).

### Why threads? (benefits)
1. **Responsiveness** — UI thread stays responsive while a worker thread loads data.
2. **Resource sharing** — threads share memory by default (no IPC needed).
3. **Economy** — creating a thread and switching threads is much cheaper than for processes.
4. **Scalability** — threads can run in parallel on multiple cores.

**Example:** A browser tab: one thread renders the page, one downloads images, one runs JavaScript. A word processor: one thread for typing, one for spell-check, one for autosave.

---

## 2. Process vs Thread

| Process | Thread |
|---|---|
| Program in execution | Unit of execution within a process |
| Heavyweight | Lightweight |
| Own address space | Shares address space with sibling threads |
| Creation & context switch are slow | Creation & context switch are fast |
| Communication needs IPC (pipes, sockets, shared memory) | Communicate directly via shared memory |
| One process crash doesn't affect others | One thread crash can kill the whole process |
| Isolated → more secure | Less isolation → need synchronization |

---

## 3. Types of Threads

### User-level threads (ULT)
- Managed by a **thread library in user space** (e.g., old Java green threads, POSIX Pthreads on some systems).
- Kernel **doesn't know** they exist — it sees just one process.
- **Pros:** fast creation/switch (no kernel call), portable, custom scheduling.
- **Cons:** if one thread makes a **blocking system call, the whole process blocks**; can't use multiple cores.

### Kernel-level threads (KLT)
- Managed **directly by the OS kernel** (Windows threads, Linux threads via `clone()`).
- **Pros:** one blocked thread doesn't block others; true parallelism on multicore.
- **Cons:** slower to create/switch (needs system calls).

### Multithreading models (mapping ULT → KLT)
| Model | Mapping | Notes |
|---|---|---|
| **Many-to-One** | Many user threads → 1 kernel thread | Blocking call blocks all; no parallelism (Green threads) |
| **One-to-One** | Each user thread → 1 kernel thread | True parallelism; overhead of many kernel threads (Linux, Windows) |
| **Many-to-Many** | M user threads → N kernel threads (N ≤ M) | Best of both; complex (older Solaris) |

---

## 4. Multithreading

- **Multithreading** = a **single process has multiple threads** that execute concurrently (on one core by interleaving, or in parallel on multiple cores).
- All threads share the process's memory and resources.
- Needs **synchronization** (mutex, semaphore) to avoid race conditions on shared data (see folder 06).

## 5. Multitasking

- **Multitasking** = the OS runs **multiple processes (tasks)** concurrently by giving each a time slice of CPU.
- Each task has its own memory space; OS performs context switches between them.
- Types:
  - **Preemptive multitasking** — OS takes CPU away using timer (Windows, Linux).
  - **Cooperative multitasking** — process voluntarily gives up CPU (old Windows 3.x, old Mac OS).

## 6. Multithreading vs Multitasking

| Multitasking | Multithreading |
|---|---|
| Multiple **processes** run concurrently | Multiple **threads of one process** run concurrently |
| Each process has separate memory | Threads share the same memory |
| Context switch between processes → heavy | Switch between threads → light |
| Communication via IPC (slow) | Communication via shared variables (fast) |
| More isolation / secure | Less isolation, needs synchronization |
| Example: running Chrome + VS Code + Spotify | Example: Chrome downloading files while rendering a page |

---

## 7. Concurrency vs Parallelism
- **Concurrency:** multiple tasks **making progress** in overlapping time (can be on 1 core by interleaving).
- **Parallelism:** multiple tasks **executing at the same instant** (requires multiple cores/CPUs).

---

## 8. Quick interview answers
- **Why is a thread called lightweight?** It shares code, data, heap, files with its process; only needs its own stack and registers.
- **What do threads NOT share?** Stack, registers, program counter, thread ID.
- **Can a thread exist without a process?** No — every thread belongs to a process.
- **User vs kernel threads?** User threads are managed by a library (fast, but one blocking call blocks all); kernel threads are managed by the OS (slower, but parallel and independent).
