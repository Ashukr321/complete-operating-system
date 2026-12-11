# 02 — Boot, BIOS, CMOS, Interrupts व System Calls

> Day 2 के topics + interview topics 41 (boot व dual boot), 42 (system calls)। Diagrams: [diagrams.md](diagrams.md)

---

## 1. BIOS (Basic Input/Output System)

**क्या है:** Motherboard पर ROM/flash chip में stored firmware। Computer power on होने पर यह **सबसे पहला software है जो run होता है**।

**BIOS की working:**
1. **Power on** → CPU एक fixed address से execute करना शुरू करता है जो BIOS ROM की ओर point करता है।
2. **POST (Power-On Self-Test)** → CPU, RAM, keyboard, GPU, disks check करता है। Errors **beep codes** या messages से report होते हैं।
3. **Hardware initialize करना** → chipset, memory controller, basic devices set up करता है।
4. **CMOS से settings पढ़ना** → boot order, date/time, hardware config।
5. **Bootable device ढूँढना** (boot order में: disk, USB, network)।
6. **Bootloader load करना** → boot disk का पहला sector (**MBR**, 512 bytes) memory में पढ़ता है और उस पर jump करता है।
7. **Bootloader** (GRUB, Windows Boot Manager) **OS kernel** को memory में load करता है।
8. **Kernel** खुद को initialize करता है, root file system mount करता है, पहला process start करता है (Linux पर `init`/`systemd`, Windows पर `smss.exe`/`wininit`), फिर login screen आती है।

**BIOS द्वारा दी जाने वाली services:** POST, bootstrap loader, BIOS setup utility, low-level I/O routines (पुराने real-mode systems में interrupt-based)।

### BIOS vs UEFI
| BIOS (legacy) | UEFI (modern) |
|---|---|
| 16-bit real mode | 32/64-bit mode |
| **MBR** का उपयोग करता है (max 2 TB disk, 4 primary partitions) | **GPT** का उपयोग करता है (बहुत बड़ी disks, 128 partitions) |
| Text-based setup | Graphical setup, mouse support |
| धीमा boot | तेज़ boot, **Secure Boot** support |

---

## 2. CMOS

**Full form:** **Complementary Metal-Oxide-Semiconductor.**

**क्या है:** Motherboard पर थोड़ी सी **battery-backed RAM** (CMOS chip / RTC chip) जो **BIOS settings** store करती है: date व time, boot order, hardware configuration, BIOS password।

**Working:**
- यह volatile memory है, इसलिए PC off होने पर एक छोटी **coin cell battery (CR2032)** इसे powered रखती है।
- BIOS हर boot पर ये settings पढ़ता है।
- **Real-Time Clock (RTC)** PC off होने पर भी समय रखता है।
- अगर battery खत्म हो जाए → settings reset हो जाती हैं, clock गलत date दिखाता है। Battery निकालना = "**clearing CMOS**" (भूला हुआ BIOS password reset करने के लिए उपयोग होता है)।

**इसे "Complementary" क्यों कहते हैं?**
- CMOS technology transistors के **complementary pairs** का उपयोग करती है: एक **p-type MOSFET (PMOS)** और एक **n-type MOSFET (NMOS)** साथ में।
- किसी भी stable state में **एक transistor ON और दूसरा OFF होता है**, इसलिए power से ground तक लगभग **कोई direct path नहीं होता** → current सिर्फ़ switching के समय बहता है।
- परिणाम: **बहुत कम power consumption**, इसी कारण एक छोटी सी battery इसे सालों तक चालू रख सकती है।

```
       Vdd
        |
     [PMOS]  ← ON when input = 0
        |
 In ----+---- Out     (CMOS inverter)
        |
     [NMOS]  ← ON when input = 1
        |
       GND
```

**BIOS vs CMOS:** BIOS **program** है (firmware)। CMOS वह **memory** है जहाँ BIOS अपनी settings save करता है।

---

## 3. Booting

**Booting:** computer को start करने और OS को main memory में load करने की प्रक्रिया।

| Type | अर्थ |
|---|---|
| **Cold boot (hard boot)** | Power OFF से start करना। पूरा POST होता है। |
| **Warm boot (soft boot)** | Power on रहते हुए restart (Restart button, Ctrl+Alt+Del)। POST के कुछ हिस्से skip हो सकते हैं। |

**Boot sequence सारांश:** Power ON → BIOS/UEFI → POST → CMOS settings → boot device ढूँढना → MBR/GPT → Bootloader → Kernel → init/systemd → services → login।

### Dual boot (double boot)
- **एक ही machine पर दो या अधिक OS** install करना (e.g., Windows + Ubuntu) **अलग-अलग partitions** पर।
- Startup पर एक **boot manager** (GRUB या Windows Boot Manager) एक **menu** दिखाता है जिससे चुनें कि कौन सा OS load करना है।
- **एक समय पर केवल एक OS run होता है** (virtualization से अलग, जहाँ दोनों साथ run होते हैं)।
- **फायदे:** दोनों OS की native performance, कोई virtualization overhead नहीं।
- **नुकसान:** switch करने के लिए reboot चाहिए, bootloader overwrite होने का खतरा, disk space बँट जाता है।

---

## 4. Interrupts

**Interrupt:** CPU को एक **signal** कि किसी event पर तुरंत ध्यान देना है। CPU वर्तमान काम को **pause** करता है, अपना state save करता है, एक **Interrupt Service Routine (ISR)** run करता है, फिर resume करता है।

### Interrupt कैसे handle होता है
1. Device एक interrupt request (IRQ) raise करता है।
2. CPU वर्तमान instruction पूरा करता है।
3. CPU **program counter (PC)** और registers save करता है (stack पर / PCB में)।
4. CPU ISR का address ढूँढने के लिए **Interrupt Vector Table (IVT)** देखता है।
5. ISR run होता है (kernel mode में)।
6. Saved state restore होता है → मूल program जारी रहता है।

### Interrupts के प्रकार

| Type | कारण | उदाहरण |
|---|---|---|
| **Hardware interrupt** | External device signal भेजता है | Keyboard key press, mouse move, disk I/O done, network packet का आना |
| ├ **Maskable (INTR)** | CPU इसे **ignore/delay** कर सकता है (masked) | अधिकांश device interrupts |
| └ **Non-maskable (NMI)** | **Ignore नहीं किया जा सकता** | Power failure, memory parity error, hardware failure |
| **Software interrupt** | Program की किसी instruction से generate होता है | System calls के लिए `int 0x80` / `syscall` instruction |
| **Exception / Trap** | Execution के दौरान error या विशेष स्थिति | Divide by zero, invalid opcode, page fault, breakpoint |
| **Timer interrupt** | Hardware timer fire होता है | Preemptive scheduling के लिए उपयोग होता है (time slice खत्म) |

अन्य वर्गीकरण:
- **Vectored** (device ISR address देता है) vs **Non-vectored** (fixed ISR address)।
- **Internal** (CPU के अंदर: traps/exceptions) vs **External** (devices से)।

**Interrupt vs Polling:** Polling में CPU बार-बार पूछता रहता है "are you ready?" (CPU बर्बाद होता है)। Interrupts में device खुद CPU को बताता है जब वह ready है (efficient)।

---

## 5. System Calls

**परिभाषा:** **System call** वह **programmatic तरीका है जिससे user program kernel से service माँगता है** (क्योंकि user mode में user programs सीधे hardware access नहीं कर सकते)।

**System call कैसे काम करता है:**
1. Program एक library function call करता है, e.g. `printf()` → जो `write()` को call करता है।
2. Library **system call number** एक register में और arguments दूसरे registers/stack में रखती है।
3. एक **trap instruction** (`syscall`, `int 0x80`) execute होती है → CPU **kernel mode** में switch होता है।
4. Kernel number से **system call table** में देखता है, handler run करता है।
5. Result एक register में रखा जाता है; CPU **user mode** में वापस आता है।

**Parameter passing:** (1) registers में, (2) memory में एक block/table में जिसका address एक register में होता है, (3) stack पर push करके।

### System calls के प्रकार

| Category | उद्देश्य | Linux examples | Windows examples |
|---|---|---|---|
| **Process control** | create, terminate, wait, load | `fork()`, `exec()`, `exit()`, `wait()` | `CreateProcess()`, `ExitProcess()`, `WaitForSingleObject()` |
| **File management** | create, open, read, write, close, delete | `open()`, `read()`, `write()`, `close()`, `unlink()` | `CreateFile()`, `ReadFile()`, `WriteFile()`, `CloseHandle()` |
| **Device management** | device request/release, read/write | `ioctl()`, `read()`, `write()` | `DeviceIoControl()`, `ReadConsole()` |
| **Information maintenance** | time, system data, process attrs get/set करना | `getpid()`, `alarm()`, `sleep()` | `GetCurrentProcessId()`, `SetTimer()`, `Sleep()` |
| **Communication** | connections create करना, messages send/receive, shared memory | `pipe()`, `shmget()`, `mmap()`, `socket()` | `CreatePipe()`, `CreateFileMapping()`, `MapViewOfFile()` |
| **Protection** | permissions set करना | `chmod()`, `umask()`, `chown()` | `SetFileSecurity()`, `SetSecurityDescriptorGroup()` |

**`fork()` मुख्य बात:** **child में 0**, **parent में child का PID**, **failure पर -1** return करता है। `n` fork calls **2ⁿ − 1** child processes create करते हैं।

**System call vs API:** API (e.g., POSIX, Win32) एक library interface है जिसे programmers उपयोग करते हैं; API अंदर से system calls invoke करती है।

---

## 6. Quick interview answers
- **Power-on पर सबसे पहला program कौन सा run होता है?** BIOS/UEFI firmware।
- **BIOS settings कहाँ store होती हैं?** CMOS RAM में, जिसे एक coin battery चालू रखती है।
- **CMOS low power क्यों है?** Complementary PMOS/NMOS pair — एक हमेशा off रहता है, इसलिए कोई static current नहीं।
- **Trap vs interrupt?** Trap synchronous होता है (running instruction के कारण — syscall, divide by zero); interrupt asynchronous होता है (external hardware से)।
- **System calls क्यों?** Hardware access को सुरक्षित रखने के लिए — केवल kernel hardware को touch करता है।
