# 10 — File Systems

> Day 11 ke topics + interview topics 15, 16, 37, 44, 45. Diagrams: [diagrams.md](diagrams.md)

---

## 1. File Concept

- **File** ek **related information ka named collection** hai jo secondary storage pe store hota hai. User ke view se ye logical storage ki sabse chhoti unit hai.
- OS files ko physical devices pe map karta hai, aur sectors/blocks ko chhupa ke rakhta hai.

### File attributes (metadata, directory / inode / FCB mein store hota hai)
| Attribute | Matlab |
|---|---|
| **Name** | Insaan ke padhne layak naam |
| **Identifier** | FS ke andar unique number (inode number) |
| **Type** | Text, binary, executable… |
| **Location** | Device aur block(s) ka pointer |
| **Size** | Current size (bytes/blocks) |
| **Protection** | Permissions — owner/group/others ke liye read/write/execute |
| **Time, date, user ID** | Created, last modified, last accessed; owner |

### File operations
`create`, `open`, `read`, `write`, `reposition (seek)`, `delete`, `truncate`, `close`, `append`, `rename`.
- OS ek **open-file table** rakhta hai (per process + system-wide) jisme file pointer, open count, disk location, access rights hote hain.

### File types
| Type | Extensions | Purpose |
|---|---|---|
| Executable | `.exe`, `.com`, `.bin`, none | Run hone ke liye ready program |
| Object | `.o`, `.obj` | Compiled hai, linked nahi |
| Source code | `.c`, `.java`, `.py` | Kisi language mein source |
| Batch / script | `.bat`, `.sh` | Shell ke liye commands |
| Text | `.txt`, `.doc` | Textual data |
| Word processor | `.docx`, `.rtf` | Formatted documents |
| Library | `.lib`, `.a`, `.so`, `.dll` | Programmers ke liye routines |
| Print/view | `.pdf`, `.jpg` | Printing/viewing formats |
| Archive | `.zip`, `.tar` | Grouped/compressed files |
| Multimedia | `.mp3`, `.mp4` | Audio/video |

**Unix file categories:** regular files, **directories**, **special files** (character devices jaise `/dev/tty`, block devices jaise `/dev/sda`), **links**, **pipes (FIFO)**, **sockets**.

### File structure
- **None** — bas bytes ka sequence (Unix, Windows).
- **Simple record** — fixed ya variable-length lines.
- **Complex** — formatted documents, relocatable load files.

---

## 2. File Access Methods

### 2.1 Sequential access
- Data **order mein, ek record ke baad doosra** read/write hota hai. File pointer automatically aage badhta hai (`read next`, `write next`, `reset`).
- Ye **tape model** pe based hai.
- **Use:** text editors, compilers, log files, media players.
- ✅ simple, poori file padhne ke liye fast. ❌ kisi specific record tak pahunchna slow hai.

### 2.2 Direct (relative / random) access
- File **fixed-length blocks/records** ka numbered sequence hai; aap **kisi bhi block `n` pe directly jump** kar sakte ho (`read n`, `write n`, `seek`).
- Ye **disk model** pe based hai.
- **Use:** databases, airline reservation systems.
- ✅ kisi bhi record ka fast access. ❌ fixed-length records chahiye, zyada complex hai.

### 2.3 Indexed (indexed-sequential) access
- Ek **index** (book ke index jaisa) keys + blocks ke pointers rakhta hai. Pehle index search karo, phir block pe jump karo.
- Badi files ke liye: **multi-level index** (primary index → secondary index → data). ISAM iska ek example hai.
- ✅ key se fast searching, sequential aur direct dono support karta hai. ❌ index ke liye extra storage, index maintenance.

| Method | Access pattern | Example |
|---|---|---|
| Sequential | order mein | tape, logs |
| Direct | number se koi bhi block | databases |
| Indexed | index lookup ke through | large record files, DB indexes |

---

## 3. Directory Structure

**Directory** ek symbol table hai jo **file names → file control blocks / locations** ko map karti hai.

| Structure | Description | Pros | Cons |
|---|---|---|---|
| **Single-level** | Saari files ek hi directory mein | Simple | Name collisions, koi grouping nahi |
| **Two-level** | Har user ki ek directory (MFD → UFD) | Users isolate ho jaate hain | User ke andar grouping nahi, sharing mushkil |
| **Tree-structured** | Directories ki hierarchy, absolute & relative paths | Natural grouping, efficient search | Files share karna direct nahi hai |
| **Acyclic graph** | **Links** (hard links, symlinks) se shared subdirectories/files allow karta hai | Sharing | Delete pe dangling pointers, multiple paths |
| **General graph** | Cycles allowed hain | Sabse flexible | Garbage collection chahiye, traversal mein infinite loops |

---

## 4. File System Mounting

- **Mounting** = kisi file system (disk, partition, USB, network share pe) ko **existing directory tree ki ek directory** se attach karna taaki uski files accessible ho jaayein.
- Jis directory pe attach kiya jaata hai wo **mount point** hai. Jab tak mounted hai, mount point ke purane contents hidden rehte hain.
- **Linux:** `mount /dev/sdb1 /mnt/usb`, `umount /mnt/usb`; permanent mounts `/etc/fstab` mein.
- **Windows:** **drive letters** (`C:`, `D:`) assign karta hai ya empty NTFS folders mein mount karta hai.
- **OS ye steps karta hai:** verify karta hai ki device mein valid FS hai (superblock read karta hai), mount ko **mount table** mein record karta hai, mount point ko naye FS ke root se link karta hai.
- **Unmount** pehle buffered writes ko flush karta hai — isiliye "safely remove" important hai.

---

## 5. File Allocation Methods (files ko blocks kaise diye jaate hain)

| Method | Kaise | Pros | Cons |
|---|---|---|---|
| **Contiguous** | File consecutive blocks occupy karti hai; directory start + length store karti hai | Fast sequential & direct access | External fragmentation, file aasani se grow nahi kar sakti |
| **Linked** | Har block mein next block ka pointer hota hai; directory first/last store karti hai | External fragmentation nahi, files aasani se grow karti hain | Sirf sequential access, pointer space, ek pointer toota to baaki sab lost. **FAT** iska ek variant hai (pointers ek table mein) |
| **Indexed** | Har file ka ek **index block** hota hai jisme saare block addresses hote hain | Direct access, external fragmentation nahi | Index block overhead; badi files ko linked/multilevel/combined index chahiye |

**Unix inode (combined scheme):** 12 direct pointers + 1 single indirect + 1 double indirect + 1 triple indirect.

---

## 6. Free Space Management (OS free space kaise manage karta hai)

OS ek **free-space list** rakhta hai taaki pata rahe kaunse disk blocks free hain.

| Method | Kaise kaam karta hai | Pros | Cons |
|---|---|---|---|
| **Bit vector (bitmap)** | Har block ke liye 1 bit: `1 = free`, `0 = allocated` (ya ulta) | Simple, contiguous free blocks dhoondhna aasan | Bitmap memory mein hona chahiye; badi disks ke liye bada hota hai |
| **Linked list** | Free blocks aapas mein linked; pehle free block ka pointer rakho | Koi extra space nahi | Traversal slow hai (har block pe I/O) |
| **Grouping** | Pehla free block **n** free blocks ke addresses store karta hai; unme se last wala next group ko point karta hai | Bahut saare free blocks jaldi milte hain | Zyada complex |
| **Counting** | (pehla free block, contiguous free blocks ka count) store karo | Jab free space contiguous ho to compact | Fragmented hone pe kam useful |
| **Space maps** (ZFS) | Har metaslab ke liye alloc/free ke log-structured records | Huge disks tak scale karta hai | Complex |

**Bitmap example:** blocks 2, 3, 4, 5, 8, 9 free → `001111001100…`

---

## 7. File System Types

| File system | OS | Max file size | Notes |
|---|---|---|---|
| **FAT32** | Windows, USB drives, cross-platform | 4 GB | Simple, bahut compatible, permissions/journaling nahi |
| **exFAT** | Flash drives, SD cards | 16 EB | FAT32 ki 4 GB limit hata deta hai; USB ke liye accha |
| **NTFS** | Windows | 16 TB+ (bahut bada) | Journaling, permissions (ACL), encryption, compression |
| **ReFS** | Windows Server | huge | Resilient, data integrity checks |
| **ext2 / ext3 / ext4** | Linux | ext4: 16 TB | ext3 ne journaling add kiya; ext4 extents add karta hai, faster, kai distros pe default |
| **XFS** | Linux (RHEL default) | 8 EB | Large files ke saath high performance |
| **Btrfs** | Linux | 16 EB | Copy-on-write, snapshots, checksums |
| **ZFS** | Solaris, FreeBSD, Linux | 16 EB | Pooled storage, snapshots, checksums, RAID-Z |
| **HFS+** | Purana macOS | 8 EB | APFS ne replace kiya |
| **APFS** | macOS, iOS | 8 EB | SSD-optimized, snapshots, encryption |
| **ISO 9660 / UDF** | CD/DVD | — | Optical media |
| **NFS / SMB (CIFS)** | Network | — | Network/distributed file systems |
| **tmpfs / procfs** | Linux | — | In-memory / virtual file systems |

**Journaling file system:** changes pehle ek **journal (log)** mein likhta hai, phir unhe apply karta hai → crash ke baad fast recovery (NTFS, ext3/4, XFS).

---

## 8. Quick interview answers
- **File attributes?** Name, identifier, type, location, size, protection, timestamps, owner.
- **Sequential vs direct access?** Order mein padhna vs kisi bhi block pe jump karna.
- **Mounting kya hai?** Ek file system ko existing tree ki ek directory (mount point) se attach karna.
- **OS free space kaise track karta hai?** Bitmap, linked list, grouping, counting.
- **FAT32 vs NTFS?** FAT32: 4 GB file limit, permissions/journal nahi; NTFS: journaling, ACLs, encryption, large files.
