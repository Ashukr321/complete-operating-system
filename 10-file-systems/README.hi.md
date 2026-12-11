# 10 — File Systems (फ़ाइल सिस्टम)

> Day 11 के topics + interview topics 15, 16, 37, 44, 45. Diagrams: [diagrams.md](diagrams.md)

---

## 1. File Concept (फ़ाइल की अवधारणा)

- **File** एक **संबंधित जानकारी का नामित संग्रह (named collection)** है जो secondary storage पर store होता है। User के दृष्टिकोण से यह logical storage की सबसे छोटी इकाई है।
- OS files को physical devices पर map करता है, और sectors/blocks को छिपाकर रखता है।

### File attributes (metadata, directory / inode / FCB में store होता है)
| Attribute | अर्थ |
|---|---|
| **Name** | मनुष्य के पढ़ने योग्य नाम |
| **Identifier** | FS के अंदर unique number (inode number) |
| **Type** | Text, binary, executable… |
| **Location** | Device और block(s) का pointer |
| **Size** | वर्तमान size (bytes/blocks) |
| **Protection** | Permissions — owner/group/others के लिए read/write/execute |
| **Time, date, user ID** | Created, last modified, last accessed; owner |

### File operations
`create`, `open`, `read`, `write`, `reposition (seek)`, `delete`, `truncate`, `close`, `append`, `rename`.
- OS एक **open-file table** रखता है (per process + system-wide) जिसमें file pointer, open count, disk location, access rights होते हैं।

### File types
| Type | Extensions | उद्देश्य |
|---|---|---|
| Executable | `.exe`, `.com`, `.bin`, none | चलने के लिए तैयार program |
| Object | `.o`, `.obj` | Compiled है, linked नहीं |
| Source code | `.c`, `.java`, `.py` | किसी language में source |
| Batch / script | `.bat`, `.sh` | Shell के लिए commands |
| Text | `.txt`, `.doc` | Textual data |
| Word processor | `.docx`, `.rtf` | Formatted documents |
| Library | `.lib`, `.a`, `.so`, `.dll` | Programmers के लिए routines |
| Print/view | `.pdf`, `.jpg` | Printing/viewing formats |
| Archive | `.zip`, `.tar` | Grouped/compressed files |
| Multimedia | `.mp3`, `.mp4` | Audio/video |

**Unix file categories:** regular files, **directories**, **special files** (character devices जैसे `/dev/tty`, block devices जैसे `/dev/sda`), **links**, **pipes (FIFO)**, **sockets**।

### File structure
- **None** — केवल bytes का sequence (Unix, Windows)।
- **Simple record** — fixed या variable-length lines।
- **Complex** — formatted documents, relocatable load files।

---

## 2. File Access Methods (फ़ाइल एक्सेस के तरीके)

### 2.1 Sequential access (क्रमिक एक्सेस)
- Data **क्रम से, एक record के बाद दूसरा** read/write होता है। File pointer अपने-आप आगे बढ़ता है (`read next`, `write next`, `reset`)।
- यह **tape model** पर आधारित है।
- **उपयोग:** text editors, compilers, log files, media players।
- ✅ सरल, पूरी file पढ़ने के लिए तेज़। ❌ किसी विशेष record तक पहुँचना धीमा है।

### 2.2 Direct (relative / random) access
- File **fixed-length blocks/records** का numbered sequence है; आप **किसी भी block `n` पर सीधे jump** कर सकते हैं (`read n`, `write n`, `seek`)।
- यह **disk model** पर आधारित है।
- **उपयोग:** databases, airline reservation systems।
- ✅ किसी भी record तक तेज़ पहुँच। ❌ fixed-length records चाहिए, अधिक complex है।

### 2.3 Indexed (indexed-sequential) access
- एक **index** (किताब के index जैसा) keys + blocks के pointers रखता है। पहले index में search करें, फिर block पर jump करें।
- बड़ी files के लिए: **multi-level index** (primary index → secondary index → data)। ISAM इसका एक उदाहरण है।
- ✅ key से तेज़ searching, sequential और direct दोनों को support करता है। ❌ index के लिए extra storage, index maintenance।

| Method | Access pattern | उदाहरण |
|---|---|---|
| Sequential | क्रम से | tape, logs |
| Direct | number से कोई भी block | databases |
| Indexed | index lookup के द्वारा | large record files, DB indexes |

---

## 3. Directory Structure (डायरेक्टरी संरचना)

**Directory** एक symbol table है जो **file names → file control blocks / locations** को map करती है।

| Structure | विवरण | Pros | Cons |
|---|---|---|---|
| **Single-level** | सभी files एक ही directory में | सरल | Name collisions, कोई grouping नहीं |
| **Two-level** | हर user की एक directory (MFD → UFD) | Users अलग-अलग (isolate) हो जाते हैं | User के अंदर grouping नहीं, sharing कठिन |
| **Tree-structured** | Directories की hierarchy, absolute & relative paths | स्वाभाविक grouping, efficient search | Files share करना सीधा नहीं है |
| **Acyclic graph** | **Links** (hard links, symlinks) से shared subdirectories/files की अनुमति देता है | Sharing | Delete पर dangling pointers, multiple paths |
| **General graph** | Cycles की अनुमति है | सबसे flexible | Garbage collection चाहिए, traversal में infinite loops |

---

## 4. File System Mounting

- **Mounting** = किसी file system (disk, partition, USB, network share पर) को **मौजूदा directory tree की एक directory** से जोड़ना ताकि उसकी files accessible हो जाएँ।
- जिस directory पर इसे जोड़ा जाता है वह **mount point** है। जब तक mounted है, mount point के पुराने contents छिपे रहते हैं।
- **Linux:** `mount /dev/sdb1 /mnt/usb`, `umount /mnt/usb`; permanent mounts `/etc/fstab` में।
- **Windows:** **drive letters** (`C:`, `D:`) assign करता है या खाली NTFS folders में mount करता है।
- **OS ये steps करता है:** जाँचता है कि device में valid FS है (superblock read करता है), mount को **mount table** में record करता है, mount point को नए FS के root से link करता है।
- **Unmount** पहले buffered writes को flush करता है — इसीलिए "safely remove" महत्वपूर्ण है।

---

## 5. File Allocation Methods (files को blocks कैसे दिए जाते हैं)

| Method | कैसे | Pros | Cons |
|---|---|---|---|
| **Contiguous** | File लगातार (consecutive) blocks घेरती है; directory start + length store करती है | तेज़ sequential & direct access | External fragmentation, file आसानी से grow नहीं कर सकती |
| **Linked** | हर block में अगले block का pointer होता है; directory first/last store करती है | External fragmentation नहीं, files आसानी से grow करती हैं | केवल sequential access, pointer space, एक pointer टूटा तो बाकी सब खो जाता है। **FAT** इसका एक variant है (pointers एक table में) |
| **Indexed** | हर file का एक **index block** होता है जिसमें सभी block addresses होते हैं | Direct access, external fragmentation नहीं | Index block overhead; बड़ी files को linked/multilevel/combined index चाहिए |

**Unix inode (combined scheme):** 12 direct pointers + 1 single indirect + 1 double indirect + 1 triple indirect।

---

## 6. Free Space Management (OS free space कैसे manage करता है)

OS एक **free-space list** रखता है ताकि पता रहे कि कौन-से disk blocks free हैं।

| Method | कैसे काम करता है | Pros | Cons |
|---|---|---|---|
| **Bit vector (bitmap)** | हर block के लिए 1 bit: `1 = free`, `0 = allocated` (या उल्टा) | सरल, contiguous free blocks ढूँढना आसान | Bitmap memory में होना चाहिए; बड़ी disks के लिए बड़ा होता है |
| **Linked list** | Free blocks आपस में linked; पहले free block का pointer रखें | कोई extra space नहीं | Traversal धीमा है (हर block पर I/O) |
| **Grouping** | पहला free block **n** free blocks के addresses store करता है; उनमें से आख़िरी अगले group को point करता है | बहुत सारे free blocks जल्दी मिलते हैं | अधिक complex |
| **Counting** | (पहला free block, contiguous free blocks की गिनती) store करें | जब free space contiguous हो तो compact | Fragmented होने पर कम उपयोगी |
| **Space maps** (ZFS) | हर metaslab के लिए alloc/free के log-structured records | बहुत बड़ी disks तक scale करता है | Complex |

**Bitmap उदाहरण:** blocks 2, 3, 4, 5, 8, 9 free → `001111001100…`

---

## 7. File System Types (फ़ाइल सिस्टम के प्रकार)

| File system | OS | Max file size | Notes |
|---|---|---|---|
| **FAT32** | Windows, USB drives, cross-platform | 4 GB | सरल, बहुत compatible, permissions/journaling नहीं |
| **exFAT** | Flash drives, SD cards | 16 EB | FAT32 की 4 GB limit हटा देता है; USB के लिए अच्छा |
| **NTFS** | Windows | 16 TB+ (बहुत बड़ा) | Journaling, permissions (ACL), encryption, compression |
| **ReFS** | Windows Server | huge | Resilient, data integrity checks |
| **ext2 / ext3 / ext4** | Linux | ext4: 16 TB | ext3 ने journaling जोड़ा; ext4 extents जोड़ता है, तेज़, कई distros पर default |
| **XFS** | Linux (RHEL default) | 8 EB | बड़ी files के साथ high performance |
| **Btrfs** | Linux | 16 EB | Copy-on-write, snapshots, checksums |
| **ZFS** | Solaris, FreeBSD, Linux | 16 EB | Pooled storage, snapshots, checksums, RAID-Z |
| **HFS+** | पुराना macOS | 8 EB | APFS ने replace किया |
| **APFS** | macOS, iOS | 8 EB | SSD-optimized, snapshots, encryption |
| **ISO 9660 / UDF** | CD/DVD | — | Optical media |
| **NFS / SMB (CIFS)** | Network | — | Network/distributed file systems |
| **tmpfs / procfs** | Linux | — | In-memory / virtual file systems |

**Journaling file system:** बदलाव पहले एक **journal (log)** में लिखता है, फिर उन्हें apply करता है → crash के बाद तेज़ recovery (NTFS, ext3/4, XFS)।

---

## 8. Quick interview answers (त्वरित इंटरव्यू उत्तर)
- **File attributes?** Name, identifier, type, location, size, protection, timestamps, owner।
- **Sequential vs direct access?** क्रम से पढ़ना vs किसी भी block पर jump करना।
- **Mounting क्या है?** एक file system को मौजूदा tree की एक directory (mount point) से जोड़ना।
- **OS free space कैसे track करता है?** Bitmap, linked list, grouping, counting।
- **FAT32 vs NTFS?** FAT32: 4 GB file limit, permissions/journal नहीं; NTFS: journaling, ACLs, encryption, large files।
