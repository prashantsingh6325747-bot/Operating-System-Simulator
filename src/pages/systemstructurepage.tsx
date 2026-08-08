import { motion } from "framer-motion";
import { Cpu, HardDrive, Monitor, ArrowLeftRight, ArrowDown, Shield, Zap, Settings, Database } from "lucide-react";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.4 },
});

export default function SystemStructurePage() {
  return (
    <div className="section-container space-y-10">
      <div>
        <h1 className="text-3xl font-bold">Computer System Structure</h1>
        <p className="text-muted-foreground mt-2">Understanding how hardware components interact through the OS — from the CPU to I/O devices.</p>
      </div>

      {/* Architecture Diagram */}
      <motion.div {...fadeUp()} className="sim-card flex flex-col items-center gap-6">
        <h2 className="text-xl font-bold">System Architecture</h2>
        <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-8">
          <div className="flow-node border-primary bg-primary/10 px-6 py-4">
            <Cpu className="h-8 w-8 mx-auto mb-2 text-primary" />
            <div className="font-bold">CPU</div>
            <div className="text-xs text-muted-foreground">Processes instructions</div>
          </div>
          <ArrowLeftRight className="h-6 w-6 text-muted-foreground" />
          <div className="flow-node border-accent bg-accent/10 px-6 py-4">
            <HardDrive className="h-8 w-8 mx-auto mb-2 text-accent" />
            <div className="font-bold">Memory</div>
            <div className="text-xs text-muted-foreground">Stores data & programs</div>
          </div>
          <ArrowLeftRight className="h-6 w-6 text-muted-foreground" />
          <div className="flow-node border-info bg-info/10 px-6 py-4">
            <Monitor className="h-8 w-8 mx-auto mb-2 text-info" />
            <div className="font-bold">I/O Devices</div>
            <div className="text-xs text-muted-foreground">Input & output</div>
          </div>
        </div>
        <div className="w-full max-w-md h-3 rounded-full bg-warning/20 border border-warning/30 flex items-center justify-center">
          <span className="text-xs font-mono font-bold text-warning">System Bus</span>
        </div>
        <p className="text-sm text-muted-foreground text-center max-w-lg">
          All components communicate through the <strong>System Bus</strong>. The OS manages this communication, ensuring orderly access to shared resources.
        </p>
      </motion.div>

      {/* Detailed Components */}
      <motion.div {...fadeUp(0.1)} className="space-y-4">
        <h2 className="text-xl font-bold">Hardware Components in Detail</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { icon: Cpu, color: "text-primary", title: "CPU (Central Processing Unit)", desc: "The brain of the computer. It fetches instructions from memory, decodes them, and executes them. Internally it has:", details: ["ALU (Arithmetic Logic Unit) — performs math & logic", "Control Unit — directs the flow of data", "Registers — ultra-fast small storage (PC, IR, MAR, MBR)", "Cache — fast intermediate memory (L1, L2, L3)"] },
            { icon: HardDrive, color: "text-accent", title: "Main Memory (RAM)", desc: "Volatile storage that holds currently running programs and their data. The CPU can directly read/write to it.", details: ["Random Access — any byte addressable directly", "Volatile — data lost when power is off", "Organized as array of bytes/words with addresses", "Speed: ~10-100 ns access time"] },
            { icon: Monitor, color: "text-info", title: "I/O Devices", desc: "Peripherals for input (keyboard, mouse, scanner) and output (monitor, printer, speaker). Each has a device controller and driver.", details: ["Device Controller — hardware interface with local buffer", "Device Driver — OS software that manages the controller", "Data transfer: Programmed I/O, Interrupt-driven, DMA", "Connected via USB, PCIe, SATA, etc."] },
            { icon: Database, color: "text-warning", title: "Secondary Storage (Disk/SSD)", desc: "Non-volatile storage for permanent data. Much larger but slower than RAM. Programs are loaded from here to RAM for execution.", details: ["HDD — magnetic platters, mechanical arm (seek + rotate)", "SSD — NAND flash, no moving parts, much faster", "Capacity: GBs to TBs", "Access time: HDD ~5-10ms, SSD ~0.1ms"] },
          ].map((item, i) => (
            <motion.div key={item.title} {...fadeUp(0.15 + i * 0.05)} className="sim-card space-y-2">
              <div className="flex items-center gap-2">
                <item.icon className={`h-5 w-5 ${item.color}`} />
                <h3 className="font-bold text-sm">{item.title}</h3>
              </div>
              <p className="text-xs text-muted-foreground">{item.desc}</p>
              <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
                {item.details.map((d, j) => <li key={j}>{d}</li>)}
              </ul>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* System Bus */}
      <motion.div {...fadeUp(0.2)} className="sim-card space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Zap className="h-5 w-5 text-warning" /> System Bus Architecture
        </h2>
        <p className="text-sm text-muted-foreground">
          The system bus is the communication highway connecting CPU, memory, and I/O controllers. It consists of three types:
        </p>
        <div className="space-y-2">
          {[
            { name: "Data Bus", desc: "Carries the actual data being transferred. Width (8, 16, 32, 64 bits) determines how much data moves per cycle.", color: "bg-primary/10 border-primary/30 text-primary" },
            { name: "Address Bus", desc: "Carries the memory address where data should be read from or written to. Width determines addressable memory (e.g., 32-bit = 4 GB).", color: "bg-accent/10 border-accent/30 text-accent" },
            { name: "Control Bus", desc: "Carries control signals: read/write, interrupt requests, clock signals, bus request/grant. Coordinates all operations.", color: "bg-warning/10 border-warning/30 text-warning" },
          ].map((b) => (
            <div key={b.name} className={`border rounded-lg px-4 py-3 ${b.color}`}>
              <h4 className="font-bold text-sm">{b.name}</h4>
              <p className="text-xs opacity-80 mt-1">{b.desc}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Storage Hierarchy */}
      <motion.div {...fadeUp(0.25)} className="sim-card space-y-4">
        <h2 className="text-xl font-bold">Storage Hierarchy</h2>
        <p className="text-sm text-muted-foreground">
          Computer systems use a hierarchy of storage. Higher levels are faster but smaller and more expensive.
        </p>
        <div className="border border-border rounded-lg overflow-hidden text-center text-xs font-mono">
          {[
            { label: "Registers (CPU) — ~1 ns, bytes", bg: "bg-primary/20", text: "text-primary", width: "w-1/3" },
            { label: "Cache (L1/L2/L3) — ~1-10 ns, KB-MB", bg: "bg-primary/15", text: "text-primary", width: "w-2/5" },
            { label: "Main Memory (RAM) — ~100 ns, GB", bg: "bg-accent/15", text: "text-accent", width: "w-3/5" },
            { label: "SSD / Flash — ~0.1 ms, GB-TB", bg: "bg-warning/15", text: "text-warning", width: "w-4/5" },
            { label: "Hard Disk (HDD) — ~5-10 ms, TB", bg: "bg-info/15", text: "text-info", width: "w-11/12" },
            { label: "Optical / Tape — seconds, TB-PB (backup/archive)", bg: "bg-muted/40", text: "text-muted-foreground", width: "w-full" },
          ].map((s, i) => (
            <div key={i} className="flex justify-center py-1 px-2">
              <div className={`${s.bg} ${s.text} ${s.width} py-2 rounded ${i === 0 ? "mt-2" : ""} ${i === 5 ? "mb-2" : ""}`}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-between text-[10px] text-muted-foreground px-4">
          <span>← Faster, Smaller, Costlier</span>
          <span>Slower, Larger, Cheaper →</span>
        </div>
      </motion.div>

      {/* DMA & Interrupts */}
      <motion.div {...fadeUp(0.3)} className="space-y-4">
        <h2 className="text-xl font-bold">I/O Techniques</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { title: "Programmed I/O (Polling)", desc: "CPU continuously checks device status in a loop. Simple but wastes CPU time — the processor is busy-waiting.", badge: "Least Efficient" },
            { title: "Interrupt-Driven I/O", desc: "Device sends an interrupt when ready. CPU can do other work while waiting. The interrupt handler processes the data.", badge: "Better" },
            { title: "DMA (Direct Memory Access)", desc: "A DMA controller transfers data directly between device and memory without CPU involvement. CPU only sets up the transfer and gets interrupted when done.", badge: "Most Efficient" },
          ].map((t, i) => (
            <motion.div key={t.title} {...fadeUp(0.35 + i * 0.05)} className="sim-card space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm">{t.title}</h3>
                <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full">{t.badge}</span>
              </div>
              <p className="text-xs text-muted-foreground">{t.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* How Computer Starts */}
      <motion.div {...fadeUp(0.35)} className="sim-card space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Settings className="h-5 w-5 text-primary" /> How Components Work Together
        </h2>
        <p className="text-sm text-muted-foreground">
          When you run a program, here's what happens at the hardware level:
        </p>
        <div className="space-y-2">
          {[
            "1. Program is stored on disk (secondary storage)",
            "2. OS loader copies program from disk → RAM (via DMA)",
            "3. CPU fetches first instruction from RAM (via address bus)",
            "4. CPU decodes & executes instruction (ALU / Control Unit)",
            "5. If I/O needed → CPU sends request to device controller",
            "6. Device controller performs I/O, interrupts CPU when done",
            "7. CPU handles interrupt, resumes program execution",
          ].map((step, i) => (
            <div key={i} className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-primary/15 text-primary text-xs font-bold flex items-center justify-center shrink-0">{i + 1}</div>
              <p className="text-xs text-muted-foreground pt-1">{step.substring(3)}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
