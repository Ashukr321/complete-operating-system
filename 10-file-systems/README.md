# 10 — File Systems

> Day 11 topics + interview topics 15, 16, 37, 44, 45. Diagrams: [diagrams.md](diagrams.md)

---

## 1. File Concept

- A **file** is a **named collection of related information** stored on secondary storage. It is the smallest unit of logical storage from the user's view.
- The OS maps files onto physical devices, hiding sectors/blocks.

### File attributes (metadata, stored in directory / inode / FCB)
| Attribute | Meaning |
|---|---|
| **Name** | Human-readable name |
| **Identifier** | Unique number inside the FS (inode number) |
| **Type** | Text, binary, executable… |
| **Location** | Pointer to device and block(s) |
| **Size** | Current size (bytes/blocks) |
| **Protection** | Permissions — read/write/execute for owner/group/others |
| **Time, date, user ID** | Created, last modified, last accessed; owner |

### File operations
`create`, `open`, `read`, `write`, `reposition (seek)`, `delete`, `truncate`, `close`, `append`, `rename`.
- The OS keeps an **open-file table** (per process + system-wide) with file pointer, open count, disk location, access rights.

### File types
| Type | Extensions | Purpose |
|---|---|---|
| Executable | `.exe`, `.com`, `.bin`, none | Ready-to-run program |
| Object | `.o`, `.obj` | Compiled, not linked |
| Source code | `.c`, `.java`, `.py` | Source in a language |
| Batch / script | `.bat`, `.sh` | Commands to the shell |
| Text | `.txt`, `.doc` | Textual data |
| Word processor | `.docx`, `.rtf` | Formatted documents |
| Library | `.lib`, `.a`, `.so`, `.dll` | Routines for programmers |
| Print/view | `.pdf`, `.jpg` | Printing/viewing formats |
| Archive | `.zip`, `.tar` | Grouped/compressed files |
| Multimedia | `.mp3`, `.mp4` | Audio/video |

**Unix file categories:** regular files, **directories**, **special files** (character devices like `/dev/tty`, block devices like `/dev/sda`), **links**, **pipes (FIFO)**, **sockets**.

### File structure
- **None** — sequence of bytes (Unix, Windows).
- **Simple record** — fixed or variable-length lines.
- **Complex** — formatted documents, relocatable load files.

---

## 2. File Access Methods

### 2.1 Sequential access
- Data is read/written **in order, one record after another**. A file pointer moves forward automatically (`read next`, `write next`, `reset`).
- Based on the **tape model**.
- **Use:** text editors, compilers, log files, media players.
- ✅ simple, fast for full reads. ❌ slow to reach a specific record.

### 2.2 Direct (relative / random) access
- File is a numbered sequence of **fixed-length blocks/records**; you can **jump to any block `n`** directly (`read n`, `write n`, `seek`).
- Based on the **disk model**.
- **Use:** databases, airline reservation systems.
- ✅ fast access to any record. ❌ needs fixed-length records, more complex.

### 2.3 Indexed (indexed-sequential) access
- An **index** (like a book's index) holds keys + pointers to blocks. Search the index first, then jump to the block.
- For large files: **multi-level index** (primary index → secondary index → data). ISAM is an example.
- ✅ fast searching by key, supports both sequential and direct. ❌ extra storage for index, index maintenance.

| Method | Access pattern | Example |
|---|---|---|
| Sequential | in order | tape, logs |
| Direct | any block by number | databases |
| Indexed | via index lookup | large record files, DB indexes |

---

## 3. Directory Structure

A **directory** is a symbol table that maps **file names → file control blocks / locations**.

| Structure | Description | Pros | Cons |
|---|---|---|---|
| **Single-level** | All files in one directory | Simple | Name collisions, no grouping |
| **Two-level** | One directory per user (MFD → UFD) | Isolates users | No grouping within a user, sharing hard |
| **Tree-structured** | Hierarchy of directories, absolute & relative paths | Natural grouping, efficient search | Sharing files is not direct |
| **Acyclic graph** | Allows shared subdirectories/files via **links** (hard links, symlinks) | Sharing | Dangling pointers on delete, multiple paths |
| **General graph** | Cycles allowed | Most flexible | Need garbage collection, infinite loops in traversal |

---

## 4. File System Mounting

- **Mounting** = attaching a file system (on a disk, partition, USB, network share) to a **directory in the existing directory tree** so its files become accessible.
- The directory where it is attached is the **mount point**. Old contents of the mount point are hidden while mounted.
- **Linux:** `mount /dev/sdb1 /mnt/usb`, `umount /mnt/usb`; permanent mounts in `/etc/fstab`.
- **Windows:** assigns **drive letters** (`C:`, `D:`) or mounts into empty NTFS folders.
- **Steps the OS performs:** verify the device contains a valid FS (read superblock), record the mount in the **mount table**, link the mount point to the root of the new FS.
- **Unmount** first flushes buffered writes — that's why "safely remove" matters.

---

## 5. File Allocation Methods (how blocks are given to files)

| Method | How | Pros | Cons |
|---|---|---|---|
| **Contiguous** | File occupies consecutive blocks; directory stores start + length | Fast sequential & direct access | External fragmentation, file can't grow easily |
| **Linked** | Each block has a pointer to the next; directory stores first/last | No external fragmentation, files grow easily | Only sequential access, pointer space, one broken pointer loses rest. **FAT** is a variant (pointers in a table) |
| **Indexed** | Each file has an **index block** holding all block addresses | Direct access, no external fragmentation | Index block overhead; large files need linked/multilevel/combined index |

**Unix inode (combined scheme):** 12 direct pointers + 1 single indirect + 1 double indirect + 1 triple indirect.

---

## 6. Free Space Management (how OS manages free space)

The OS keeps a **free-space list** to know which disk blocks are free.

| Method | How it works | Pros | Cons |
|---|---|---|---|
| **Bit vector (bitmap)** | 1 bit per block: `1 = free`, `0 = allocated` (or vice versa) | Simple, easy to find contiguous free blocks | Bitmap must be in memory; large for big disks |
| **Linked list** | Free blocks linked together; keep pointer to first free block | No extra space | Traversal is slow (I/O per block) |
| **Grouping** | First free block stores addresses of **n** free blocks; last of those points to next group | Find many free blocks quickly | More complex |
| **Counting** | Store (first free block, count of contiguous free blocks) | Compact when free space is contiguous | Less useful when fragmented |
| **Space maps** (ZFS) | Log-structured records of alloc/free per metaslab | Scales to huge disks | Complex |

**Bitmap example:** blocks 2, 3, 4, 5, 8, 9 free → `001111001100…`

---

## 7. File System Types

| File system | OS | Max file size | Notes |
|---|---|---|---|
| **FAT32** | Windows, USB drives, cross-platform | 4 GB | Simple, very compatible, no permissions/journaling |
| **exFAT** | Flash drives, SD cards | 16 EB | Removes FAT32's 4 GB limit; good for USB |
| **NTFS** | Windows | 16 TB+ (very large) | Journaling, permissions (ACL), encryption, compression |
| **ReFS** | Windows Server | huge | Resilient, data integrity checks |
| **ext2 / ext3 / ext4** | Linux | ext4: 16 TB | ext3 added journaling; ext4 adds extents, faster, default on many distros |
| **XFS** | Linux (RHEL default) | 8 EB | High performance with large files |
| **Btrfs** | Linux | 16 EB | Copy-on-write, snapshots, checksums |
| **ZFS** | Solaris, FreeBSD, Linux | 16 EB | Pooled storage, snapshots, checksums, RAID-Z |
| **HFS+** | Old macOS | 8 EB | Replaced by APFS |
| **APFS** | macOS, iOS | 8 EB | SSD-optimized, snapshots, encryption |
| **ISO 9660 / UDF** | CD/DVD | — | Optical media |
| **NFS / SMB (CIFS)** | Network | — | Network/distributed file systems |
| **tmpfs / procfs** | Linux | — | In-memory / virtual file systems |

**Journaling file system:** writes changes to a **journal (log)** first, then applies them → fast recovery after crash (NTFS, ext3/4, XFS).

---

## 8. Quick interview answers
- **File attributes?** Name, identifier, type, location, size, protection, timestamps, owner.
- **Sequential vs direct access?** In-order reading vs jump to any block.
- **What is mounting?** Attaching a file system to a directory (mount point) in the existing tree.
- **How does OS track free space?** Bitmap, linked list, grouping, counting.
- **FAT32 vs NTFS?** FAT32: 4 GB file limit, no permissions/journal; NTFS: journaling, ACLs, encryption, large files.
