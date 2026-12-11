# 01 — OS Fundamentals

> Day 1 / Day 2 / Day 12 topics. Diagrams: [diagrams.md](diagrams.md)

---

## 1. Main role of the Operating System

The OS has two main roles:
1. **Resource manager** — decides which program gets the CPU, how much memory, which device, and for how long.
2. **Extended machine / interface** — hides ugly hardware details and gives a simple interface (files instead of disk sectors, processes instead of raw CPU).

**Interview line:** *"The main role of the OS is to act as an intermediary between user and hardware, manage resources efficiently, and provide a convenient and protected environment for running programs."*

---

## 2. Functions of an Operating System

| # | Function | What the OS does |
|---|---|---|
| 1 | **Process management** | Create/terminate processes, schedule CPU, synchronize processes, handle deadlocks. |
| 2 | **Memory management** | Track used/free memory, allocate/deallocate, implement paging/virtual memory, protect one process's memory from another. |
| 3 | **File management** | Create/delete files and directories, map files to disk, manage permissions. |
| 4 | **Device (I/O) management** | Manage devices via drivers, buffering, caching, spooling. |
| 5 | **Secondary storage management** | Free-space management, disk scheduling, storage allocation. |
| 6 | **Security & protection** | Authentication (passwords), authorization (permissions), isolation. |
| 7 | **Job accounting** | Track time and resources used by each job/user. |
| 8 | **Error detection** | Detect hardware/software errors and take action. |
| 9 | **Coordination between software & users** | Compilers, interpreters, assemblers get resources via OS. |
| 10 | **User interface** | CLI (shell) and GUI. |
| 11 | **Networking / communication** | Sockets, protocols, IPC. |

---

## 3. Types of Operating Systems

### 3.1 Batch OS
- Users don't interact directly. Jobs with similar needs are grouped into **batches** by an operator and run one after another.
- **Pros:** good for large repetitive jobs (payroll, bank statements).
- **Cons:** no interaction, CPU sits idle during I/O, a stuck job blocks others, hard to debug.
- **Example:** early IBM mainframe systems.

### 3.2 Multiprogramming OS
- **Several programs are kept in main memory at once.** When the running program waits for I/O, the CPU switches to another ready program.
- **Goal:** maximize CPU utilization (CPU never idle if any job is ready).
- **Working:**
  1. OS loads multiple jobs into memory (job pool → memory).
  2. Picks one job and runs it.
  3. When that job needs I/O, it is moved to waiting; CPU picks another job.
  4. When I/O completes, the first job becomes ready again.
- It is usually **non-preemptive** — a job runs until it voluntarily waits for I/O.

### 3.3 Multitasking / Time-sharing OS
- Logical extension of multiprogramming. CPU switches between jobs **so fast** (using a **time slice / quantum**) that each user feels they have their own machine.
- It is **preemptive** — a timer interrupt takes the CPU away when the quantum expires.
- **Goal:** minimize **response time**.
- **Example:** Windows, Linux, macOS, Unix.
- **Working:**
  1. Each process gets a small time quantum (e.g., 10–100 ms).
  2. Timer interrupt fires at end of quantum.
  3. OS saves current process state (context switch) and loads the next.
  4. Repeat in round-robin manner.

### 3.4 Multiprocessing OS
- System has **two or more CPUs** sharing memory and bus. Multiple processes truly run **in parallel**.
- **Symmetric (SMP):** every CPU runs the OS and user processes equally.
- **Asymmetric (AMP):** one master CPU controls; others do assigned tasks.
- **Pros:** more throughput, reliability (one CPU fails, others continue).
- See folder 12 for multicore vs multiprocessor.

### 3.5 Distributed OS
- Many independent computers connected by a network appear to the user as **one single system**. Each node has its own memory and CPU.
- **Pros:** resource sharing, fault tolerance, scalability.
- **Example:** LOCUS, Amoeba; modern ideas in Hadoop/Kubernetes clusters. (Details in folder 12.)

### 3.6 Network OS
- Runs on a server and provides file sharing, printer sharing, user management over a network. Users are **aware** of other machines.
- **Example:** Windows Server, Novell NetWare, Linux servers.

### 3.7 Real-Time OS (RTOS)
- Must respond **within a strict deadline**.
- **Hard RTOS:** missing a deadline = system failure (airbag, pacemaker, missile control).
- **Soft RTOS:** missing a deadline lowers quality but is tolerable (video streaming, online games).
- **Example:** VxWorks, FreeRTOS, QNX. (Details in folder 12.)

### 3.8 Mobile / Embedded OS
- Mobile: Android, iOS — optimized for battery, touch, sensors.
- Embedded: runs in devices like washing machines, routers; small and fixed-purpose.

### 3.9 Real-world application use cases

| OS type | Where it is used today | Why this type fits |
|---|---|---|
| **Batch** | Bank end-of-day settlement, payroll runs, nightly ETL / report jobs (cron, mainframe JCL, Spark batch jobs) | Huge volume, no user waiting, run when systems are idle |
| **Multiprogramming** | Any server keeping a DB process busy while another waits on disk/network | Keeps CPU busy during I/O waits |
| **Multitasking / Time-sharing** | Your laptop: browser + VS Code + Spotify together; SSH servers shared by many users | Fast response, every user/app feels it has the CPU |
| **Multiprocessing** | Web servers (Nginx workers on every core), databases, video rendering, ML training on multi-core servers | True parallelism → more throughput |
| **Distributed** | Google search, Kubernetes clusters, Hadoop/Spark, Cassandra, blockchain nodes | Scale beyond one machine, survive node failures |
| **Network** | Office file/print servers, Active Directory login on Windows Server, NAS boxes | Central user management and shared resources |
| **Hard RTOS** | Car airbag & ABS controllers, pacemakers, flight control, industrial robots, Mars rovers (VxWorks) | A late answer is a wrong answer |
| **Soft RTOS** | Video calls (Zoom), live streaming, online gaming, VoIP, stock trading feeds | Occasional delay only lowers quality |
| **Mobile** | Android / iOS phones, smartwatches (Wear OS, watchOS) | Battery, touch, sensors, app sandboxing |
| **Embedded** | Smart TVs, routers, washing machines, IoT sensors, ATMs, POS terminals (embedded Linux, FreeRTOS, Zephyr) | Small, cheap, does one job reliably |

**Interview line:** "A phone is a mix — Android is a multitasking mobile OS on a multiprocessor chip, while its modem runs a separate RTOS." Real systems usually combine several types.

---

## 4. Multiprogramming vs Multitasking vs Multiprocessing

| Feature | Multiprogramming | Multitasking | Multiprocessing |
|---|---|---|---|
| Idea | Many programs in memory, CPU switches when one waits for I/O | CPU switches by time slice among tasks | Many CPUs run tasks in parallel |
| CPUs | 1 | 1 (or more) | 2+ |
| Preemption | Usually non-preemptive | Preemptive (timer) | Either |
| Goal | Max CPU utilization | Min response time | Max throughput / parallelism |
| User interaction | Not focus | Yes | Yes |

---

## 5. Degree of Multiprogramming

- **Definition:** the **number of processes present in main memory** (ready to run) at a time.
- Controlled by the **long-term scheduler** (job scheduler).
- Higher degree → better CPU utilization **up to a point**. If too high, processes don't get enough frames → too many page faults → **thrashing** (CPU utilization drops sharply). See folder 09.
- **Stable state:** average rate of process creation = average rate of processes leaving memory.

---

## 6. Preemption vs Non-preemption

| | Preemptive | Non-preemptive |
|---|---|---|
| Meaning | OS can **forcibly take the CPU** from a running process (timer interrupt, higher-priority arrival). | Once a process gets the CPU, it **keeps it until it finishes or blocks** (waits for I/O). |
| Response time | Better | Worse (short jobs may wait behind long jobs) |
| Overhead | More context switches | Fewer context switches |
| Starvation | Possible for low-priority processes | Possible for short jobs behind long one (convoy effect) |
| Shared data | Needs synchronization (race conditions possible) | Simpler |
| Algorithms | Round Robin, SRTF, Preemptive Priority | FCFS, SJF, Non-preemptive Priority |

**Example:** Process A (burst 10) running. Process B (burst 2, higher priority) arrives at t=3.
- Preemptive → A stops at t=3, B runs 3–5, A resumes.
- Non-preemptive → A runs till 10, then B.

---

## 7. Quick interview answers
- **What is an OS?** System software managing hardware resources and providing services to programs.
- **Is the OS a process?** The kernel is not a normal process; it runs in kernel mode and executes on behalf of processes via system calls/interrupts.
- **Multiprogramming vs multitasking?** Multiprogramming switches on I/O wait (utilization); multitasking switches on time slice (responsiveness).
- **Why preemption?** To guarantee responsiveness and fairness; prevents one process from hogging the CPU.
