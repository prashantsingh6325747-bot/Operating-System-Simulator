import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GitBranch, Cpu, Layers, ArrowRight, ArrowLeftRight, AlertTriangle, Check, X } from "lucide-react";

const threadingModels = [
  {
    name: "Many-to-One",
    desc: "Many user-level threads map to a single kernel thread. Thread management is done in user space, so it's efficient — but the entire process blocks if one thread makes a blocking system call.",
    pros: ["Fast context switching", "No kernel involvement"],
    cons: ["One block → all block", "No true parallelism"],
    diagram: { user: 4, kernel: 1 },
  },
  {
    name: "One-to-One",
    desc: "Each user-level thread maps to a kernel thread. Provides more concurrency — one thread blocking doesn't affect others. However, creating a thread requires creating a kernel thread (overhead).",
    pros: ["True parallelism", "One block doesn't affect others"],
    cons: ["Expensive creation", "Kernel resource limit"],
    diagram: { user: 3, kernel: 3 },
  },
  {
    name: "Many-to-Many",
    desc: "Many user-level threads are multiplexed onto a smaller or equal number of kernel threads. Developers can create as many threads as needed; the OS maps them efficiently.",
    pros: ["True parallelism", "Flexible mapping", "No limit on user threads"],
    cons: ["Complex implementation"],
    diagram: { user: 5, kernel: 3 },
  },
];

const processVsThread = [
  { aspect: "Definition", process: "An executing program with its own memory", thread: "A lightweight unit of execution within a process" },
  { aspect: "Memory", process: "Separate address space", thread: "Shared address space with other threads" },
  { aspect: "Creation Time", process: "Heavyweight — slow to create", thread: "Lightweight — fast to create" },
  { aspect: "Communication", process: "IPC needed (pipes, sockets)", thread: "Direct shared memory access" },
  { aspect: "Context Switch", process: "Expensive (TLB flush, page tables)", thread: "Cheap (same address space)" },
  { aspect: "Isolation", process: "Crash doesn't affect others", thread: "Crash can bring down entire process" },
  { aspect: "Resource", process: "Each has own resources", thread: "Share code, data, files of process" },
];

const multithreadingIssues = [
  { name: "Race Condition", desc: "Two threads access shared data simultaneously, and the outcome depends on the order of execution. Solved using mutex/semaphores.", icon: "⚡" },
  { name: "Deadlock", desc: "Two or more threads wait forever for each other's held resources. Can occur with improper lock ordering.", icon: "🔒" },
  { name: "Priority Inversion", desc: "A high-priority thread waits for a low-priority thread holding a needed lock, while a medium-priority thread runs instead.", icon: "🔄" },
  { name: "Starvation", desc: "A thread never gets CPU time because other threads keep getting scheduled ahead of it.", icon: "⏳" },
  { name: "Signal Handling", desc: "Which thread should receive a signal? Delivering signals in multithreaded programs requires careful design.", icon: "📡" },
  { name: "fork() Semantics", desc: "If a thread calls fork(), should the child duplicate all threads or just the calling thread? POSIX duplicates only the calling thread.", icon: "🍴" },
];

export default function ThreadsPage() {
  const [activeModel, setActiveModel] = useState(0);

  return (
    <div className="section-container space-y-12">
      <div>
        <h1 className="text-3xl font-bold">Threads & Multithreading</h1>
        <p className="text-muted-foreground mt-2">A comprehensive guide to threads — the smallest unit of CPU execution.</p>
      </div>

      {/* What are Threads */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold">What are Threads?</h2>
        <div className="sim-card">
          <p className="text-sm text-muted-foreground leading-relaxed">
            A <strong className="text-foreground">thread</strong> (also called a <em>lightweight process</em>) is the basic unit of CPU utilization. It comprises a <strong className="text-foreground">thread ID</strong>, a <strong className="text-foreground">program counter</strong>, a <strong className="text-foreground">register set</strong>, and a <strong className="text-foreground">stack</strong>. Threads belonging to the same process share the code section, data section, and OS resources like open files and signals.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[
              { label: "Own to Each Thread", items: ["Thread ID", "Program Counter", "Register Set", "Stack"], color: "primary" },
              { label: "Shared Among Threads", items: ["Code Section", "Data Section", "Open Files", "Signals"], color: "accent" },
            ].map((g) => (
              <div key={g.label} className={`rounded-lg border border-${g.color}/30 bg-${g.color}/5 p-3`}>
                <div className={`text-xs font-bold text-${g.color} mb-2`}>{g.label}</div>
                {g.items.map((item) => (
                  <div key={item} className="text-xs text-muted-foreground py-0.5">• {item}</div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Single vs Multithreaded Process */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold">Single-Threaded vs Multi-Threaded Process</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Single-threaded */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="sim-card flex flex-col items-center gap-3">
            <h3 className="font-semibold text-sm">Single-Threaded</h3>
            <div className="flex flex-col items-center gap-2 w-full">
              <div className="w-full rounded-lg border border-primary/30 bg-primary/5 p-3">
                <div className="text-[10px] text-muted-foreground mb-1">Process</div>
                <div className="flex gap-2">
                  <div className="flex-1 rounded bg-primary/20 p-2 text-center">
                    <div className="text-[10px] font-bold text-primary">Code</div>
                  </div>
                  <div className="flex-1 rounded bg-primary/20 p-2 text-center">
                    <div className="text-[10px] font-bold text-primary">Data</div>
                  </div>
                  <div className="flex-1 rounded bg-primary/20 p-2 text-center">
                    <div className="text-[10px] font-bold text-primary">Files</div>
                  </div>
                </div>
                <div className="mt-2 flex justify-center">
                  <div className="rounded bg-accent/20 border border-accent/30 px-4 py-2 text-center">
                    <div className="text-[10px] font-bold text-accent">Thread</div>
                    <div className="text-[9px] text-muted-foreground">Registers + Stack + PC</div>
                  </div>
                </div>
              </div>
            </div>
            <p className="text-xs text-muted-foreground text-center">Only one execution flow. If it blocks, the entire process blocks.</p>
          </motion.div>

          {/* Multi-threaded */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="sim-card flex flex-col items-center gap-3">
            <h3 className="font-semibold text-sm">Multi-Threaded</h3>
            <div className="flex flex-col items-center gap-2 w-full">
              <div className="w-full rounded-lg border border-primary/30 bg-primary/5 p-3">
                <div className="text-[10px] text-muted-foreground mb-1">Process (Shared)</div>
                <div className="flex gap-2">
                  <div className="flex-1 rounded bg-primary/20 p-2 text-center">
                    <div className="text-[10px] font-bold text-primary">Code</div>
                  </div>
                  <div className="flex-1 rounded bg-primary/20 p-2 text-center">
                    <div className="text-[10px] font-bold text-primary">Data</div>
                  </div>
                  <div className="flex-1 rounded bg-primary/20 p-2 text-center">
                    <div className="text-[10px] font-bold text-primary">Files</div>
                  </div>
                </div>
                <div className="mt-2 flex gap-2 justify-center">
                  {["T1", "T2", "T3"].map((t, i) => (
                    <motion.div
                      key={t}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + i * 0.15 }}
                      className="rounded bg-accent/20 border border-accent/30 px-3 py-2 text-center"
                    >
                      <GitBranch className="h-3 w-3 mx-auto text-accent" />
                      <div className="text-[10px] font-bold text-accent">{t}</div>
                      <div className="text-[9px] text-muted-foreground">Reg+Stack+PC</div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
            <p className="text-xs text-muted-foreground text-center">Multiple execution flows. Other threads continue if one blocks.</p>
          </motion.div>
        </div>
      </section>

      {/* Process vs Thread */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold">Process vs Thread</h2>
        <div className="sim-card overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 px-3 text-muted-foreground">Aspect</th>
                <th className="text-left py-2 px-3 text-primary font-bold">Process</th>
                <th className="text-left py-2 px-3 text-accent font-bold">Thread</th>
              </tr>
            </thead>
            <tbody>
              {processVsThread.map((row, i) => (
                <motion.tr
                  key={row.aspect}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="border-b border-border/30"
                >
                  <td className="py-2 px-3 font-semibold">{row.aspect}</td>
                  <td className="py-2 px-3 text-muted-foreground">{row.process}</td>
                  <td className="py-2 px-3 text-muted-foreground">{row.thread}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Advantages of Threads */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold">Advantages of Multithreading</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { title: "Responsiveness", desc: "One thread handles UI while another does computation. The application remains responsive even during long operations.", icon: <Cpu className="h-4 w-4" /> },
            { title: "Resource Sharing", desc: "Threads share memory and resources of parent process — no need for IPC mechanisms. Reduces overhead significantly.", icon: <Layers className="h-4 w-4" /> },
            { title: "Economy", desc: "Thread creation is ~30x faster than process creation. Context switching between threads is ~5x faster than between processes.", icon: <ArrowRight className="h-4 w-4" /> },
            { title: "Scalability", desc: "Threads can run on different CPU cores for true parallelism on multiprocessor/multicore systems.", icon: <ArrowLeftRight className="h-4 w-4" /> },
          ].map((b, i) => (
            <motion.div
              key={b.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="concept-card"
            >
              <div className="flex items-center gap-2 text-primary">{b.icon}<h3 className="font-semibold">{b.title}</h3></div>
              <p className="text-sm text-muted-foreground mt-1">{b.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* User-Level vs Kernel-Level Threads */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold">User-Level vs Kernel-Level Threads</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="sim-card space-y-3">
            <h3 className="font-bold text-primary text-sm">User-Level Threads (ULT)</h3>
            <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 space-y-2">
              <div className="flex gap-2 justify-center">
                {["U1", "U2", "U3"].map((t) => (
                  <div key={t} className="flow-node border-primary bg-primary/10 text-[10px]">{t}</div>
                ))}
              </div>
              <div className="text-center text-[10px] text-muted-foreground font-bold">— Thread Library (user space) —</div>
              <div className="flex justify-center">
                <div className="flow-node border-muted-foreground bg-muted text-[10px]">Kernel</div>
              </div>
            </div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li className="flex items-start gap-1"><Check className="h-3 w-3 text-success mt-0.5 shrink-0" /> Managed by thread library, no kernel involvement</li>
              <li className="flex items-start gap-1"><Check className="h-3 w-3 text-success mt-0.5 shrink-0" /> Fast creation and context switching</li>
              <li className="flex items-start gap-1"><Check className="h-3 w-3 text-success mt-0.5 shrink-0" /> Portable across OS</li>
              <li className="flex items-start gap-1"><X className="h-3 w-3 text-destructive mt-0.5 shrink-0" /> Entire process blocks if one thread blocks</li>
              <li className="flex items-start gap-1"><X className="h-3 w-3 text-destructive mt-0.5 shrink-0" /> Cannot exploit multiprocessor</li>
            </ul>
            <p className="text-[10px] text-muted-foreground">Examples: POSIX Pthreads (user-level), Green Threads (Java early)</p>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="sim-card space-y-3">
            <h3 className="font-bold text-accent text-sm">Kernel-Level Threads (KLT)</h3>
            <div className="rounded-lg border border-accent/20 bg-accent/5 p-3 space-y-2">
              <div className="flex gap-2 justify-center">
                {["K1", "K2", "K3"].map((t) => (
                  <div key={t} className="flow-node border-accent bg-accent/10 text-[10px]">{t}</div>
                ))}
              </div>
              <div className="text-center text-[10px] text-muted-foreground font-bold">— Kernel manages all threads —</div>
              <div className="flex gap-2 justify-center">
                {["CPU1", "CPU2"].map((c) => (
                  <div key={c} className="flow-node border-muted-foreground bg-muted text-[10px]">{c}</div>
                ))}
              </div>
            </div>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li className="flex items-start gap-1"><Check className="h-3 w-3 text-success mt-0.5 shrink-0" /> Kernel schedules threads directly</li>
              <li className="flex items-start gap-1"><Check className="h-3 w-3 text-success mt-0.5 shrink-0" /> One thread blocking doesn't block others</li>
              <li className="flex items-start gap-1"><Check className="h-3 w-3 text-success mt-0.5 shrink-0" /> True multiprocessor parallelism</li>
              <li className="flex items-start gap-1"><X className="h-3 w-3 text-destructive mt-0.5 shrink-0" /> Slower creation and context switch</li>
              <li className="flex items-start gap-1"><X className="h-3 w-3 text-destructive mt-0.5 shrink-0" /> More overhead per thread</li>
            </ul>
            <p className="text-[10px] text-muted-foreground">Examples: Windows threads, Linux NPTL, Solaris LWP</p>
          </motion.div>
        </div>
      </section>

      {/* Multithreading Models */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold">Multithreading Models</h2>
        <div className="flex gap-2 mb-4">
          {threadingModels.map((m, i) => (
            <button
              key={m.name}
              onClick={() => setActiveModel(i)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeModel === i ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {m.name}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeModel}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="sim-card space-y-4"
          >
            <h3 className="font-bold">{threadingModels[activeModel].name} Model</h3>
            <p className="text-sm text-muted-foreground">{threadingModels[activeModel].desc}</p>

            {/* Model Diagram */}
            <div className="flex flex-col items-center gap-3 py-4">
              <div className="text-[10px] font-bold text-muted-foreground">User-Level Threads</div>
              <div className="flex gap-3 justify-center">
                {Array.from({ length: threadingModels[activeModel].diagram.user }).map((_, i) => (
                  <motion.div
                    key={`u-${i}`}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: i * 0.1 }}
                    className="w-10 h-10 rounded-full border-2 border-primary bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary"
                  >
                    U{i + 1}
                  </motion.div>
                ))}
              </div>

              {/* Mapping lines description */}
              <div className="flex flex-col items-center gap-1">
                {threadingModels[activeModel].name === "Many-to-One" && (
                  <div className="text-[10px] text-muted-foreground">All map to ↓ single kernel thread</div>
                )}
                {threadingModels[activeModel].name === "One-to-One" && (
                  <div className="text-[10px] text-muted-foreground">Each maps 1:1 ↓ to a kernel thread</div>
                )}
                {threadingModels[activeModel].name === "Many-to-Many" && (
                  <div className="text-[10px] text-muted-foreground">Multiplexed ↓ onto fewer kernel threads</div>
                )}
                <div className="h-6 w-px bg-border" />
              </div>

              <div className="text-[10px] font-bold text-muted-foreground">Kernel-Level Threads</div>
              <div className="flex gap-3 justify-center">
                {Array.from({ length: threadingModels[activeModel].diagram.kernel }).map((_, i) => (
                  <motion.div
                    key={`k-${i}`}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.3 + i * 0.1 }}
                    className="w-10 h-10 rounded-full border-2 border-accent bg-accent/10 flex items-center justify-center text-[10px] font-bold text-accent"
                  >
                    K{i + 1}
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-xs font-bold text-success mb-1">Pros</div>
                {threadingModels[activeModel].pros.map((p) => (
                  <div key={p} className="text-xs text-muted-foreground flex items-center gap-1"><Check className="h-3 w-3 text-success" />{p}</div>
                ))}
              </div>
              <div>
                <div className="text-xs font-bold text-destructive mb-1">Cons</div>
                {threadingModels[activeModel].cons.map((c) => (
                  <div key={c} className="text-xs text-muted-foreground flex items-center gap-1"><X className="h-3 w-3 text-destructive" />{c}</div>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Multithreading Issues */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-warning" />Multithreading Issues</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {multithreadingIssues.map((issue, i) => (
            <motion.div
              key={issue.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="concept-card"
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">{issue.icon}</span>
                <h3 className="font-semibold text-sm">{issue.name}</h3>
              </div>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{issue.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
