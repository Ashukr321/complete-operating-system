# 06 — Synchronization, IPC aur Sockets ke Diagrams

## 1. Race condition

```mermaid
sequenceDiagram
    participant P1
    participant M as Shared count = 5
    participant P2
    P1->>M: read count (5)
    P2->>M: read count (5)
    P1->>P1: 5 + 1 = 6
    P2->>P2: 5 - 1 = 4
    P1->>M: write 6
    P2->>M: write 4
    Note over M: Final = 4 ✗ (expected 5)
```

## 2. Critical section ka structure

```mermaid
flowchart TD
    A[Remainder section] --> E[Entry section<br/>wait / acquire]
    E --> CS[[Critical section<br/>access shared data]]
    CS --> X[Exit section<br/>signal / release]
    X --> A
```

## 3. Semaphore wait / signal (blocking)

```mermaid
flowchart TD
    W[wait S] --> D[S = S - 1]
    D --> C{S < 0 ?}
    C -- yes --> B[Add process to S.queue<br/>block]
    C -- no --> CS[Enter critical section]
    CS --> SG[signal S]
    SG --> I[S = S + 1]
    I --> C2{S <= 0 ?}
    C2 -- yes --> WK[Remove one process from queue<br/>wakeup]
    C2 -- no --> R[Continue]
```

## 4. Bounded buffer ke saath Producer–Consumer

```mermaid
flowchart LR
    P[Producer] -- "wait(empty), wait(mutex)" --> BUF[(Buffer of N slots)]
    BUF -- "signal(mutex), signal(full)" --> P
    BUF -- "wait(full), wait(mutex)" --> C[Consumer]
    C -- "signal(mutex), signal(empty)" --> BUF
```

## 5. Dining philosophers

```
            P0
       C4        C0
    P4              P1
       C3        C1
        P3   C2   P2

Each Pi needs Ci and C(i+1)%5.  If all pick left first → circular wait → deadlock.
```

## 6. IPC models

```mermaid
flowchart TB
    subgraph SharedMemory[Shared memory]
      A1[Process A] -- write --> SM[(Shared region)]
      SM -- read --> B1[Process B]
      K1[Kernel: only sets up region]
    end
    subgraph MessagePassing[Message passing]
      A2[Process A] -- send msg --> K2[Kernel<br/>message queue]
      K2 -- receive msg --> B2[Process B]
    end
```

## 7. IPC methods

```mermaid
mindmap
  root((IPC))
    Pipes
      Anonymous pipe
      Named pipe FIFO
    Message Queue
    Shared Memory
    Semaphores
    Signals
    Sockets
      TCP stream
      UDP datagram
      Unix domain
    Memory-mapped files
    RPC
```

## 8. Parent aur child ke beech Pipe

```
 Parent process                 Child process
 write(fd[1]) ──►[  PIPE buffer in kernel  ]──► read(fd[0])
                 (one direction only)
```

## 9. Socket (TCP) client–server flow

```mermaid
sequenceDiagram
    participant S as Server
    participant C as Client
    S->>S: socket()
    S->>S: bind(IP, port)
    S->>S: listen()
    C->>C: socket()
    S->>S: accept() — blocks
    C->>S: connect() — 3-way handshake
    S-->>C: connection accepted
    C->>S: send(request)
    S-->>C: send(response)
    C->>S: close()
    S->>S: close()
```

## 10. Socket = IP + Port

```
  Client socket 10.0.0.7:51234  <==== TCP connection ====>  Server socket 142.250.1.1:443
```
