# 10 — File Systems के Diagrams (आरेख)

## 1. File system की layers (परतें)

```mermaid
flowchart TB
    AP[Application programs] --> LFS[Logical file system<br/>directories, FCB/inode, protection]
    LFS --> FOM[File-organization module<br/>logical → physical blocks, free space]
    FOM --> BFS[Basic file system<br/>buffer and cache, generic block I/O]
    BFS --> IOC[I/O control<br/>device drivers, interrupts]
    IOC --> DEV[(Devices: disk, SSD)]
```

## 2. File access के तरीके

```
Sequential:   [R1]→[R2]→[R3]→[R4]→[R5]→ ...     (pointer moves forward)
                ▲ current position

Direct:       [B0][B1][B2][B3][B4][B5] ...
                         ▲ jump straight to block 3

Indexed:      Index file                 Data file
              key  | block              +--------+
              Adams|  2   ───────────►  | B2     |
              Ruth |  5   ───────────►  | B5     |
              Smith|  9   ───────────►  | B9     |
```

```mermaid
flowchart LR
    I[(Index: key → block)] -->|Adams| B2[Block 2]
    I -->|Ruth| B5[Block 5]
    I -->|Smith| B9[Block 9]
```

## 3. Directory संरचनाएँ

```mermaid
flowchart TB
    subgraph Single[Single-level]
      SD[Directory] --> a1[cat] & a2[bo] & a3[a] & a4[test]
    end
    subgraph Two[Two-level]
      MFD[Master dir] --> U1[user1] & U2[user2]
      U1 --> f1[cat] & f2[bo]
      U2 --> f3[cat] & f4[data]
    end
```

```mermaid
flowchart TB
    R["/ (root)"] --> home
    R --> etc
    R --> bin
    home --> ashu
    home --> guest
    ashu --> notes[notes.txt]
    ashu --> projects
    projects --> osmd[os.md]
    guest -. symlink .-> osmd
```

## 4. Mounting

```mermaid
flowchart TB
    subgraph Before
      R1["/"] --> H1[home] & M1[mnt]
      M1 --> U1[usb - empty]
    end
    subgraph USB[USB file system]
      UR[root] --> P[photos] & D[docs]
    end
    subgraph After[After mount /dev/sdb1 /mnt/usb]
      R2["/"] --> H2[home] & M2[mnt]
      M2 --> U2[usb]
      U2 --> P2[photos] & D2[docs]
    end
```

## 5. Allocation के तरीके

```
Contiguous:   Directory: file A → start 2, length 3
              [ ][ ][A][A][A][ ][ ][ ]

Linked:       Directory: file B → start 1, end 7
              [ ][B→4][ ][ ][B→7][ ][ ][B→-1]

Indexed:      Directory: file C → index block 5
              Block 5 = [ 1, 3, 6, 8 ]
              [ ][C][ ][C][ ][IDX][C][ ][C]
```

## 6. Unix inode

```mermaid
flowchart LR
    I[inode<br/>mode, owner, size,<br/>timestamps] --> D[12 direct pointers] --> DB[Data blocks]
    I --> S[single indirect] --> SB[block of pointers] --> DB2[Data blocks]
    I --> DI[double indirect] --> DB3[ptr block] --> DB4[ptr blocks] --> DB5[Data blocks]
    I --> TI[triple indirect] --> X[3 levels of pointer blocks] --> DB6[Data blocks]
```

## 7. Free space management

```
Bit vector:    block  0 1 2 3 4 5 6 7 8 9
               bit    0 0 1 1 1 1 0 0 1 1     (1 = free)

Linked list:   head → [2] → [3] → [4] → [5] → [8] → [9] → NULL

Grouping:      block 2 holds {3,4,5,8} ; block 8 holds next group {9, ...}

Counting:      (2, 4)  (8, 2)        → start block, count of contiguous free blocks
```

## 8. File system के प्रकार

```mermaid
mindmap
  root((File systems))
    Windows
      FAT32
      exFAT
      NTFS
      ReFS
    Linux
      ext4
      XFS
      Btrfs
      ZFS
    Apple
      HFS+
      APFS
    Optical
      ISO 9660
      UDF
    Network
      NFS
      SMB
```
