# 02 — Boot, BIOS, CMOS, Interrupts & System Calls

> Day 2 ke topics + interview topics 41 (boot & dual boot), 42 (system calls). Diagrams: [diagrams.md](diagrams.md)

---

## 1. BIOS (Basic Input/Output System)

**Kya hai:** Motherboard par ROM/flash chip mein stored firmware. Computer power on hone par ye **sabse pehla software hai jo run hota hai**.

**BIOS ki working:**
1. **Power on** → CPU ek fixed address se execute karna shuru karta hai jo BIOS ROM ki taraf point karta hai.
2. **POST (Power-On Self-Test)** → CPU, RAM, keyboard, GPU, disks check karta hai. Errors **beep codes** ya messages se report hote hain.
3. **Hardware initialize karna** → chipset, memory controller, basic devices set up karta hai.
4. **CMOS se settings padhna** → boot order, date/time, hardware config.
5. **Bootable device dhoondhna** (boot order mein: disk, USB, network).
6. **Bootloader load karna** → boot disk ka pehla sector (**MBR**, 512 bytes) memory mein padhta hai aur us par jump karta hai.
7. **Bootloader** (GRUB, Windows Boot Manager) **OS kernel** ko memory mein load karta hai.
8. **Kernel** khud ko initialize karta hai, root file system mount karta hai, pehla process start karta hai (Linux par `init`/`systemd`, Windows par `smss.exe`/`wininit`), phir login screen aati hai.

**BIOS jo services deta hai:** POST, bootstrap loader, BIOS setup utility, low-level I/O routines (purane real-mode systems mein interrupt-based).

### BIOS vs UEFI
| BIOS (legacy) | UEFI (modern) |
|---|---|
| 16-bit real mode | 32/64-bit mode |
| **MBR** use karta hai (max 2 TB disk, 4 primary partitions) | **GPT** use karta hai (huge disks, 128 partitions) |
| Text-based setup | Graphical setup, mouse support |
| Slow boot | Fast boot, **Secure Boot** support |

---

## 2. CMOS

**Full form:** **Complementary Metal-Oxide-Semiconductor.**

**Kya hai:** Motherboard par thodi si **battery-backed RAM** (CMOS chip / RTC chip) jo **BIOS settings** store karti hai: date & time, boot order, hardware configuration, BIOS password.

**Working:**
- Ye volatile memory hai, isliye PC off hone par ek chhoti **coin cell battery (CR2032)** ise powered rakhti hai.
- BIOS har boot par ye settings padhta hai.
- **Real-Time Clock (RTC)** PC off hone par bhi time rakhta hai.
- Agar battery khatam ho jaaye → settings reset ho jaati hain, clock galat date dikhata hai. Battery nikalna = "**clearing CMOS**" (bhoola hua BIOS password reset karne ke liye use hota hai).

**Ise "Complementary" kyun kehte hain?**
- CMOS technology transistors ke **complementary pairs** use karti hai: ek **p-type MOSFET (PMOS)** aur ek **n-type MOSFET (NMOS)** saath mein.
- Kisi bhi stable state mein **ek transistor ON aur dusra OFF hota hai**, isliye power se ground tak lagbhag **koi direct path nahi hota** → current sirf switching ke time flow hota hai.
- Result: **bahut kam power consumption**, isi wajah se ek chhoti si battery ise saalon tak zinda rakh sakti hai.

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

**BIOS vs CMOS:** BIOS **program** hai (firmware). CMOS wo **memory** hai jahan BIOS apni settings save karta hai.

---

## 3. Booting

**Booting:** computer start karne aur OS ko main memory mein load karne ka process.

| Type | Matlab |
|---|---|
| **Cold boot (hard boot)** | Power OFF se start karna. Full POST hota hai. |
| **Warm boot (soft boot)** | Power on rehte hue restart (Restart button, Ctrl+Alt+Del). POST ke kuch parts skip ho sakte hain. |

**Boot sequence summary:** Power ON → BIOS/UEFI → POST → CMOS settings → boot device dhoondho → MBR/GPT → Bootloader → Kernel → init/systemd → services → login.

### Dual boot (double boot)
- **Ek hi machine par do ya zyada OS** install karna (e.g., Windows + Ubuntu) **alag partitions** par.
- Startup par ek **boot manager** (GRUB ya Windows Boot Manager) ek **menu** dikhata hai jisse choose karo kaunsa OS load karna hai.
- **Ek time par sirf ek OS run hota hai** (virtualization se alag, jahan dono saath run hote hain).
- **Pros:** dono OS ki native performance, koi virtualization overhead nahi.
- **Cons:** switch karne ke liye reboot chahiye, bootloader overwrite hone ka risk, disk space bant jaata hai.

---

## 4. Interrupts

**Interrupt:** CPU ko ek **signal** ki koi event turant attention maangta hai. CPU current kaam **pause** karta hai, apna state save karta hai, ek **Interrupt Service Routine (ISR)** run karta hai, phir resume karta hai.

### Interrupt kaise handle hota hai
1. Device ek interrupt request (IRQ) raise karta hai.
2. CPU current instruction finish karta hai.
3. CPU **program counter (PC)** aur registers save karta hai (stack par / PCB mein).
4. CPU ISR ka address dhoondhne ke liye **Interrupt Vector Table (IVT)** dekhta hai.
5. ISR run hota hai (kernel mode mein).
6. Saved state restore hota hai → original program continue hota hai.

### Interrupts ke types

| Type | Cause | Example |
|---|---|---|
| **Hardware interrupt** | External device signal bhejta hai | Keyboard key press, mouse move, disk I/O done, network packet aana |
| ├ **Maskable (INTR)** | CPU ise **ignore/delay** kar sakta hai (masked) | Zyadatar device interrupts |
| └ **Non-maskable (NMI)** | **Ignore nahi kiya ja sakta** | Power failure, memory parity error, hardware failure |
| **Software interrupt** | Program ki kisi instruction se generate hota hai | System calls ke liye `int 0x80` / `syscall` instruction |
| **Exception / Trap** | Execution ke dauraan error ya special condition | Divide by zero, invalid opcode, page fault, breakpoint |
| **Timer interrupt** | Hardware timer fire hota hai | Preemptive scheduling ke liye use hota hai (time slice khatam) |

Dusre classifications:
- **Vectored** (device ISR address deta hai) vs **Non-vectored** (fixed ISR address).
- **Internal** (CPU ke andar: traps/exceptions) vs **External** (devices se).

**Interrupt vs Polling:** Polling mein CPU baar-baar poochta rehta hai "are you ready?" (CPU waste hota hai). Interrupts mein device khud CPU ko batata hai jab wo ready hai (efficient).

---

## 5. System Calls

**Definition:** **System call** wo **programmatic tareeka hai jisse user program kernel se service maangta hai** (kyunki user mode mein user programs directly hardware access nahi kar sakte).

**System call kaise kaam karta hai:**
1. Program ek library function call karta hai, e.g. `printf()` → jo `write()` ko call karta hai.
2. Library **system call number** ek register mein aur arguments dusre registers/stack mein daalti hai.
3. Ek **trap instruction** (`syscall`, `int 0x80`) execute hoti hai → CPU **kernel mode** mein switch hota hai.
4. Kernel number se **system call table** mein dekhta hai, handler run karta hai.
5. Result ek register mein rakha jaata hai; CPU **user mode** mein wapas aata hai.

**Parameter passing:** (1) registers mein, (2) memory mein ek block/table mein jiska address ek register mein hota hai, (3) stack par push karke.

### System calls ke types

| Category | Purpose | Linux examples | Windows examples |
|---|---|---|---|
| **Process control** | create, terminate, wait, load | `fork()`, `exec()`, `exit()`, `wait()` | `CreateProcess()`, `ExitProcess()`, `WaitForSingleObject()` |
| **File management** | create, open, read, write, close, delete | `open()`, `read()`, `write()`, `close()`, `unlink()` | `CreateFile()`, `ReadFile()`, `WriteFile()`, `CloseHandle()` |
| **Device management** | device request/release, read/write | `ioctl()`, `read()`, `write()` | `DeviceIoControl()`, `ReadConsole()` |
| **Information maintenance** | time, system data, process attrs get/set karna | `getpid()`, `alarm()`, `sleep()` | `GetCurrentProcessId()`, `SetTimer()`, `Sleep()` |
| **Communication** | connections create karna, messages send/receive, shared memory | `pipe()`, `shmget()`, `mmap()`, `socket()` | `CreatePipe()`, `CreateFileMapping()`, `MapViewOfFile()` |
| **Protection** | permissions set karna | `chmod()`, `umask()`, `chown()` | `SetFileSecurity()`, `SetSecurityDescriptorGroup()` |

**`fork()` key point:** **child mein 0**, **parent mein child ka PID**, **failure par -1** return karta hai. `n` fork calls **2ⁿ − 1** child processes create karte hain.

**System call vs API:** API (e.g., POSIX, Win32) ek library interface hai jo programmers use karte hain; API andar se system calls invoke karti hai.

---

## 6. Quick interview answers
- **Power-on par sabse pehla program kaunsa run hota hai?** BIOS/UEFI firmware.
- **BIOS settings kahan store hoti hain?** CMOS RAM mein, jise ek coin battery zinda rakhti hai.
- **CMOS low power kyun hai?** Complementary PMOS/NMOS pair — ek hamesha off rehta hai, isliye koi static current nahi.
- **Trap vs interrupt?** Trap synchronous hota hai (running instruction ki wajah se — syscall, divide by zero); interrupt asynchronous hota hai (external hardware se).
- **System calls kyun?** Hardware access safe rakhne ke liye — sirf kernel hardware ko touch karta hai.
