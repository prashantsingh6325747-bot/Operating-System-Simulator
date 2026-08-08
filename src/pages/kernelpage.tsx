import { motion } from "framer-motion";
import { Shield, Layers, Box, Puzzle, Server, ArrowDown, ArrowRight, ArrowLeftRight } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.4 },
});

export default function KernelPage() {
  return (
    <div className="section-container space-y-10">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Kernel & OS Structure</h1>
        <p className="text-muted-foreground mt-2">
          The kernel is the core of an operating system — the bridge between hardware and user applications. Understanding its architecture is fundamental to OS design.
        </p>
      </div>

      {/* What is a Kernel */}
      <motion.div {...fadeUp()} className="sim-card space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" /> What is a Kernel?
        </h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          The <strong className="text-foreground">kernel</strong> is the most fundamental part of an operating system. It runs in <strong className="text-foreground">privileged mode</strong> (kernel mode) with full access to hardware. Every request from a user application — opening a file, sending data over the network, allocating memory — passes through the kernel.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { title: "Process Management", desc: "Creates, schedules, and terminates processes. Manages CPU time allocation between competing processes." },
            { title: "Memory Management", desc: "Allocates and deallocates memory. Implements virtual memory, paging, and segmentation." },
            { title: "Device Management", desc: "Communicates with hardware via device drivers. Manages I/O requests and buffering." },
            { title: "File System Management", desc: "Organizes data on storage devices. Handles file creation, deletion, read/write, and access control." },
          ].map((f, i) => (
            <motion.div key={f.title} {...fadeUp(0.1 + i * 0.05)} className="concept-card">
              <h4 className="font-semibold text-sm">{f.title}</h4>
              <p className="text-xs text-muted-foreground mt-1">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* User Mode vs Kernel Mode */}
      <motion.div {...fadeUp(0.1)} className="sim-card space-y-4">
        <h2 className="text-xl font-bold">User Mode vs Kernel Mode</h2>
        <p className="text-sm text-muted-foreground">
          Modern CPUs support at least two execution modes. The OS switches between them to protect system integrity.
        </p>
        <div className="flex flex-col items-center gap-3">
          <div className="w-full max-w-lg border border-border rounded-lg overflow-hidden">
            <div className="bg-primary/10 border-b border-border px-4 py-3 text-center">
              <span className="font-bold text-primary text-sm">User Mode (Ring 3)</span>
              <p className="text-xs text-muted-foreground mt-1">Applications run here with limited privileges. Cannot access hardware directly. If a process tries restricted operations, it triggers a trap.</p>
            </div>
            <div className="flex justify-center py-2">
              <div className="flex flex-col items-center">
                <ArrowDown className="h-5 w-5 text-warning" />
                <span className="text-[10px] font-mono text-warning font-bold">System Call (Trap)</span>
                <ArrowDown className="h-5 w-5 text-warning" />
              </div>
            </div>
            <div className="bg-accent/10 border-t border-border px-4 py-3 text-center">
              <span className="font-bold text-accent text-sm">Kernel Mode (Ring 0)</span>
              <p className="text-xs text-muted-foreground mt-1">The kernel executes with full hardware access. Handles system calls, interrupts, and manages all resources. A mode bit in the CPU distinguishes the current mode.</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground text-center max-w-md">
            The <strong>mode bit</strong> (0 = kernel, 1 = user) in the CPU status register determines the current privilege level. System calls switch the mode bit from 1→0, and returning switches it back 0→1.
          </p>
        </div>
      </motion.div>

      {/* Kernel Types - Tabbed */}
      <motion.div {...fadeUp(0.15)} className="sim-card space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Layers className="h-5 w-5 text-primary" /> Types of Kernel Architecture
        </h2>
        <p className="text-sm text-muted-foreground">
          Different approaches to organizing kernel code trade off performance, modularity, and reliability. Click each tab to explore in depth.
        </p>

        <Tabs defaultValue="monolithic" className="w-full">
          <TabsList className="w-full flex flex-wrap h-auto gap-1">
            <TabsTrigger value="monolithic" className="text-xs">Monolithic</TabsTrigger>
            <TabsTrigger value="micro" className="text-xs">Microkernel</TabsTrigger>
            <TabsTrigger value="layered" className="text-xs">Layered</TabsTrigger>
            <TabsTrigger value="modular" className="text-xs">Modular</TabsTrigger>
            <TabsTrigger value="hybrid" className="text-xs">Hybrid</TabsTrigger>
            <TabsTrigger value="exo" className="text-xs">Exokernel</TabsTrigger>
          </TabsList>

          {/* Monolithic */}
          <TabsContent value="monolithic" className="space-y-4 mt-4">
            <div className="flex items-start gap-3">
              <Box className="h-6 w-6 text-primary shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-lg">Monolithic Kernel</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  The entire operating system runs as a single large binary in kernel space. All services — file systems, device drivers, networking, memory management, scheduling — execute in the same address space with direct function calls between them.
                </p>
              </div>
            </div>
            <div className="border border-border rounded-lg overflow-hidden">
              <div className="bg-muted/30 px-4 py-2 text-center text-xs font-mono text-muted-foreground border-b border-border">User Applications</div>
              <div className="bg-primary/5 px-4 py-1 text-center text-[10px] font-mono text-primary border-b border-border">System Call Interface</div>
              <div className="bg-primary/10 px-4 py-3 text-center space-y-1">
                <div className="text-xs font-bold text-primary">Kernel Space (Single Address Space)</div>
                <div className="flex flex-wrap justify-center gap-2 mt-2">
                  {["File System", "Device Drivers", "Scheduler", "Memory Mgmt", "Networking", "IPC"].map(s => (
                    <span key={s} className="text-[10px] bg-primary/20 text-primary px-2 py-1 rounded font-mono">{s}</span>
                  ))}
                </div>
              </div>
              <div className="bg-muted/50 px-4 py-2 text-center text-xs font-mono text-muted-foreground border-t border-border">Hardware</div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="concept-card">
                <h4 className="font-semibold text-xs text-success">✓ Advantages</h4>
                <ul className="text-xs text-muted-foreground mt-1 space-y-1 list-disc list-inside">
                  <li>Very fast — no context switches between services</li>
                  <li>Direct function calls (no IPC overhead)</li>
                  <li>Efficient shared data structures</li>
                </ul>
              </div>
              <div className="concept-card">
                <h4 className="font-semibold text-xs text-destructive">✗ Disadvantages</h4>
                <ul className="text-xs text-muted-foreground mt-1 space-y-1 list-disc list-inside">
                  <li>One buggy driver can crash entire OS</li>
                  <li>Hard to maintain and debug</li>
                  <li>Large codebase, tightly coupled</li>
                </ul>
              </div>
            </div>
            <p className="text-xs text-muted-foreground"><strong>Examples:</strong> Linux, Unix, MS-DOS, FreeBSD</p>
          </TabsContent>

          {/* Microkernel */}
          <TabsContent value="micro" className="space-y-4 mt-4">
            <div className="flex items-start gap-3">
              <Shield className="h-6 w-6 text-accent shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-lg">Microkernel</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Only the bare minimum runs in kernel space: inter-process communication (IPC), basic scheduling, and low-level address space management. Everything else — drivers, file systems, networking — runs as user-space servers communicating via message passing.
                </p>
              </div>
            </div>
            <div className="border border-border rounded-lg overflow-hidden">
              <div className="bg-muted/30 px-4 py-2 text-center space-y-1 border-b border-border">
                <div className="text-xs font-mono text-muted-foreground">User Space</div>
                <div className="flex flex-wrap justify-center gap-2">
                  {["File Server", "Device Drivers", "Network Server", "Display Server"].map(s => (
                    <span key={s} className="text-[10px] bg-accent/15 text-accent px-2 py-1 rounded font-mono">{s}</span>
                  ))}
                </div>
              </div>
              <div className="flex justify-center py-1">
                <span className="text-[10px] font-mono text-warning">↕ IPC (Message Passing) ↕</span>
              </div>
              <div className="bg-accent/10 px-4 py-3 text-center border-t border-border">
                <div className="text-xs font-bold text-accent">Microkernel (Minimal)</div>
                <div className="flex justify-center gap-2 mt-1">
                  {["IPC", "Scheduling", "Memory (Basic)"].map(s => (
                    <span key={s} className="text-[10px] bg-accent/20 text-accent px-2 py-1 rounded font-mono">{s}</span>
                  ))}
                </div>
              </div>
              <div className="bg-muted/50 px-4 py-2 text-center text-xs font-mono text-muted-foreground border-t border-border">Hardware</div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="concept-card">
                <h4 className="font-semibold text-xs text-success">✓ Advantages</h4>
                <ul className="text-xs text-muted-foreground mt-1 space-y-1 list-disc list-inside">
                  <li>More stable — driver crash doesn't kill OS</li>
                  <li>Easier to extend and port</li>
                  <li>Better security isolation</li>
                </ul>
              </div>
              <div className="concept-card">
                <h4 className="font-semibold text-xs text-destructive">✗ Disadvantages</h4>
                <ul className="text-xs text-muted-foreground mt-1 space-y-1 list-disc list-inside">
                  <li>Slower due to IPC overhead</li>
                  <li>More complex system design</li>
                  <li>Frequent context switches</li>
                </ul>
              </div>
            </div>
            <p className="text-xs text-muted-foreground"><strong>Examples:</strong> Minix, QNX, L4, GNU Hurd, seL4</p>
          </TabsContent>

          {/* Layered */}
          <TabsContent value="layered" className="space-y-4 mt-4">
            <div className="flex items-start gap-3">
              <Layers className="h-6 w-6 text-warning shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-lg">Layered Architecture</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  The OS is divided into N layers (levels). Layer 0 is hardware, and the outermost layer is the user interface. Each layer only uses services of the layer directly below it, providing clean abstraction boundaries.
                </p>
              </div>
            </div>
            <div className="border border-border rounded-lg overflow-hidden">
              {[
                { label: "Layer 5: User Interface", bg: "bg-muted/30", text: "text-muted-foreground" },
                { label: "Layer 4: I/O Management", bg: "bg-info/10", text: "text-info" },
                { label: "Layer 3: Communication", bg: "bg-warning/10", text: "text-warning" },
                { label: "Layer 2: Memory Management", bg: "bg-accent/10", text: "text-accent" },
                { label: "Layer 1: CPU Scheduling", bg: "bg-primary/10", text: "text-primary" },
                { label: "Layer 0: Hardware", bg: "bg-muted/50", text: "text-muted-foreground" },
              ].map((l, i) => (
                <div key={i} className={`${l.bg} px-4 py-2 text-center text-xs font-mono ${l.text} ${i < 5 ? "border-b border-border" : ""}`}>
                  {l.label}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="concept-card">
                <h4 className="font-semibold text-xs text-success">✓ Advantages</h4>
                <ul className="text-xs text-muted-foreground mt-1 space-y-1 list-disc list-inside">
                  <li>Easy to debug — test one layer at a time</li>
                  <li>Clear separation of concerns</li>
                  <li>Each layer can be modified independently</li>
                </ul>
              </div>
              <div className="concept-card">
                <h4 className="font-semibold text-xs text-destructive">✗ Disadvantages</h4>
                <ul className="text-xs text-muted-foreground mt-1 space-y-1 list-disc list-inside">
                  <li>Hard to define layers correctly</li>
                  <li>Performance overhead (layer traversal)</li>
                  <li>Less flexible than other approaches</li>
                </ul>
              </div>
            </div>
            <p className="text-xs text-muted-foreground"><strong>Examples:</strong> THE OS (Dijkstra), early Windows NT layers</p>
          </TabsContent>

          {/* Modular */}
          <TabsContent value="modular" className="space-y-4 mt-4">
            <div className="flex items-start gap-3">
              <Puzzle className="h-6 w-6 text-success shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-lg">Modular Kernel</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  The kernel has a set of core components and can dynamically load/unload additional modules (drivers, file systems) at runtime. This is the most common modern approach — it combines the speed of monolithic kernels with the flexibility of microkernels.
                </p>
              </div>
            </div>
            <div className="border border-border rounded-lg overflow-hidden">
              <div className="bg-muted/30 px-4 py-2 text-center text-xs font-mono text-muted-foreground border-b border-border">User Applications</div>
              <div className="bg-success/5 px-4 py-3 text-center border-b border-border">
                <div className="text-xs font-bold text-success">Loadable Kernel Modules (LKMs)</div>
                <div className="flex flex-wrap justify-center gap-2 mt-1">
                  {["USB Driver", "ext4 FS", "NFS", "Bluetooth", "GPU Driver"].map(s => (
                    <span key={s} className="text-[10px] bg-success/15 text-success px-2 py-1 rounded font-mono">{s}</span>
                  ))}
                </div>
              </div>
              <div className="bg-primary/10 px-4 py-2 text-center border-b border-border">
                <div className="text-xs font-bold text-primary">Core Kernel</div>
                <div className="flex justify-center gap-2 mt-1">
                  {["Scheduler", "Memory", "VFS", "IPC"].map(s => (
                    <span key={s} className="text-[10px] bg-primary/20 text-primary px-2 py-1 rounded font-mono">{s}</span>
                  ))}
                </div>
              </div>
              <div className="bg-muted/50 px-4 py-2 text-center text-xs font-mono text-muted-foreground">Hardware</div>
            </div>
            <div className="concept-card">
              <h4 className="font-semibold text-xs">Key Feature: Dynamic Loading</h4>
              <p className="text-xs text-muted-foreground mt-1">
                Modules can be loaded with <code className="bg-muted px-1 rounded text-[10px]">insmod</code> / <code className="bg-muted px-1 rounded text-[10px]">modprobe</code> and removed with <code className="bg-muted px-1 rounded text-[10px]">rmmod</code> at runtime — no reboot needed. Each module communicates with the core kernel through well-defined interfaces.
              </p>
            </div>
            <p className="text-xs text-muted-foreground"><strong>Examples:</strong> Modern Linux (uses loadable kernel modules), Solaris</p>
          </TabsContent>

          {/* Hybrid */}
          <TabsContent value="hybrid" className="space-y-4 mt-4">
            <div className="flex items-start gap-3">
              <Server className="h-6 w-6 text-info shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-lg">Hybrid Kernel</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Combines aspects of monolithic and microkernel designs. Some services that would be in user space in a pure microkernel are kept in kernel space for performance, while still maintaining modularity. Most modern commercial operating systems use this approach.
                </p>
              </div>
            </div>
            <div className="border border-border rounded-lg overflow-hidden">
              <div className="bg-muted/30 px-4 py-2 text-center text-xs font-mono text-muted-foreground border-b border-border">User Applications & Some Services</div>
              <div className="bg-info/10 px-4 py-3 text-center">
                <div className="text-xs font-bold text-info">Kernel Space (Extended Microkernel)</div>
                <div className="flex flex-wrap justify-center gap-2 mt-1">
                  {["IPC", "Scheduling", "Memory", "File System", "Some Drivers"].map(s => (
                    <span key={s} className="text-[10px] bg-info/20 text-info px-2 py-1 rounded font-mono">{s}</span>
                  ))}
                </div>
              </div>
              <div className="bg-muted/50 px-4 py-2 text-center text-xs font-mono text-muted-foreground border-t border-border">Hardware</div>
            </div>
            <p className="text-xs text-muted-foreground"><strong>Examples:</strong> Windows NT/10/11, macOS (XNU kernel), iOS</p>
          </TabsContent>

          {/* Exokernel */}
          <TabsContent value="exo" className="space-y-4 mt-4">
            <div className="flex items-start gap-3">
              <ArrowLeftRight className="h-6 w-6 text-destructive shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-lg">Exokernel</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  A radical approach: the kernel provides almost no abstractions. It only ensures safe multiplexing of hardware resources. Applications (via "library operating systems") implement their own OS abstractions, allowing maximum customization and performance.
                </p>
              </div>
            </div>
            <div className="border border-border rounded-lg overflow-hidden">
              <div className="bg-muted/30 px-4 py-3 text-center border-b border-border">
                <div className="text-xs font-mono text-muted-foreground">Application + LibOS (Custom abstractions)</div>
                <div className="flex justify-center gap-2 mt-1">
                  {["Custom FS", "Custom VM", "Custom Net Stack"].map(s => (
                    <span key={s} className="text-[10px] bg-destructive/15 text-destructive px-2 py-1 rounded font-mono">{s}</span>
                  ))}
                </div>
              </div>
              <div className="bg-destructive/10 px-4 py-2 text-center border-b border-border">
                <div className="text-xs font-bold text-destructive">Exokernel (Minimal — resource protection only)</div>
              </div>
              <div className="bg-muted/50 px-4 py-2 text-center text-xs font-mono text-muted-foreground">Hardware</div>
            </div>
            <p className="text-xs text-muted-foreground"><strong>Examples:</strong> MIT Exokernel, Nemesis (research OS)</p>
          </TabsContent>
        </Tabs>
      </motion.div>

      {/* Comparison Table */}
      <motion.div {...fadeUp(0.2)} className="sim-card space-y-4">
        <h2 className="text-xl font-bold">Kernel Comparison</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 px-3 font-semibold">Feature</th>
                <th className="text-center py-2 px-3 font-semibold">Monolithic</th>
                <th className="text-center py-2 px-3 font-semibold">Microkernel</th>
                <th className="text-center py-2 px-3 font-semibold">Modular</th>
                <th className="text-center py-2 px-3 font-semibold">Hybrid</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Performance", "★★★★★", "★★★☆☆", "★★★★☆", "★★★★☆"],
                ["Stability", "★★☆☆☆", "★★★★★", "★★★★☆", "★★★★☆"],
                ["Modularity", "★★☆☆☆", "★★★★★", "★★★★★", "★★★★☆"],
                ["Code Size", "Large", "Small", "Medium", "Medium"],
                ["IPC Overhead", "None", "High", "Low", "Low"],
                ["Debugging", "Hard", "Easy", "Medium", "Medium"],
              ].map(([feat, ...vals]) => (
                <tr key={feat} className="border-b border-border/50">
                  <td className="py-2 px-3 font-medium">{feat}</td>
                  {vals.map((v, i) => (
                    <td key={i} className="py-2 px-3 text-center text-muted-foreground">{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* System Structure */}
      <motion.div {...fadeUp(0.25)} className="sim-card space-y-4">
        <h2 className="text-xl font-bold">OS System Structure Overview</h2>
        <p className="text-sm text-muted-foreground">
          An operating system sits between user applications and hardware. Here's how the full structure looks:
        </p>
        <div className="border border-border rounded-lg overflow-hidden text-center text-xs font-mono">
          {[
            { label: "User Applications (Browsers, Editors, Games)", bg: "bg-muted/20", text: "text-foreground" },
            { label: "System Libraries & Utilities (libc, shell, compilers)", bg: "bg-muted/40", text: "text-foreground" },
            { label: "System Call Interface", bg: "bg-warning/15", text: "text-warning" },
            { label: "Kernel (Process, Memory, File, I/O, Network subsystems)", bg: "bg-primary/15", text: "text-primary" },
            { label: "Hardware Abstraction Layer (HAL)", bg: "bg-accent/15", text: "text-accent" },
            { label: "Hardware (CPU, RAM, Disk, NIC, GPU)", bg: "bg-muted/50", text: "text-muted-foreground" },
          ].map((l, i) => (
            <div key={i} className={`${l.bg} ${l.text} px-4 py-2.5 ${i < 5 ? "border-b border-border" : ""}`}>
              {l.label}
            </div>
          ))}
        </div>
      </motion.div>

      {/* System Programs */}
      <motion.div {...fadeUp(0.3)} className="sim-card space-y-4">
        <h2 className="text-xl font-bold">System Programs</h2>
        <p className="text-sm text-muted-foreground">
          System programs (system utilities) provide a convenient environment for program development and execution. They sit between the system call interface and applications.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {[
            { title: "File Management", desc: "Create, delete, copy, rename, print, list files and directories." },
            { title: "Status Information", desc: "Date, time, memory, disk space, users — e.g., top, df, uptime." },
            { title: "File Modification", desc: "Text editors and search utilities — e.g., vi, nano, sed, grep." },
            { title: "Programming Support", desc: "Compilers, assemblers, debuggers, interpreters — e.g., gcc, gdb." },
            { title: "Program Loading", desc: "Loaders and linkers that prepare programs for execution in memory." },
            { title: "Communication", desc: "Send messages, browse web, remote login — e.g., ssh, ftp, mail." },
          ].map((s, i) => (
            <motion.div key={s.title} {...fadeUp(0.35 + i * 0.03)} className="concept-card">
              <h4 className="font-semibold text-xs">{s.title}</h4>
              <p className="text-[11px] text-muted-foreground mt-1">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* OS Design Approaches */}
      <motion.div {...fadeUp(0.35)} className="sim-card space-y-4">
        <h2 className="text-xl font-bold">OS Design Principles</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="concept-card space-y-2">
            <h4 className="font-semibold text-sm">Mechanism vs Policy</h4>
            <p className="text-xs text-muted-foreground">
              <strong>Mechanism</strong> = <em>how</em> something is done (e.g., timer interrupt for CPU protection). <strong>Policy</strong> = <em>what</em> decision to make (e.g., which process to run next). Good OS design separates the two — mechanisms should be general-purpose, while policies can change.
            </p>
          </div>
          <div className="concept-card space-y-2">
            <h4 className="font-semibold text-sm">Simple vs Complex Structure</h4>
            <p className="text-xs text-muted-foreground">
              Early OS (like MS-DOS) had minimal structure — applications could directly access hardware. Modern OS use layered or modular designs to enforce protection and abstraction, trading some performance for reliability and security.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
