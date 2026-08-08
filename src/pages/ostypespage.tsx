import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowRight, Cpu, HardDrive, Monitor, Users, Clock, Globe, Network, Zap, Layers } from "lucide-react";

const osTypes = [
  {
    name: "Batch Operating System",
    icon: Layers,
    color: "border-primary/40 bg-primary/5",
    tagColor: "bg-primary/20 text-primary",
    shortDesc: "Jobs collected and processed in batches without user interaction.",
    fullDesc: "A Batch Operating System collects similar jobs into groups (batches) and processes them one after another without direct user interaction. An operator sorts jobs with similar requirements and submits them as a batch. The OS processes each job sequentially, and users collect output after processing is complete. This was the earliest form of OS used in mainframe computers in the 1960s–70s.",
    features: [
      "No direct user-computer interaction during execution",
      "Jobs are grouped by similar resource requirements",
      "Operator acts as intermediary between user and computer",
      "Efficient for large-volume, repetitive tasks (payroll, billing)",
      "Reduced idle time by keeping CPU busy with queued jobs",
    ],
    advantages: ["Efficient for repetitive tasks", "Reduced setup time", "Multiple users can share the system"],
    disadvantages: ["No user interaction", "Debugging is difficult", "One failed job can stall the batch"],
    examples: ["IBM OS/360", "Early payroll systems", "Bank statement processing"],
    diagram: "batch",
  },
  {
    name: "Multiprogramming OS",
    icon: Cpu,
    color: "border-accent/40 bg-accent/5",
    tagColor: "bg-accent/20 text-accent",
    shortDesc: "Multiple programs in memory; CPU switches on I/O wait.",
    fullDesc: "Multiprogramming OS keeps multiple programs loaded in main memory simultaneously. When the currently running program needs to wait for an I/O operation (like reading from disk), the CPU doesn't sit idle — it switches to another program that is ready to execute. This dramatically improves CPU utilization compared to single-program systems. The key idea is that no single program keeps the CPU busy 100% of the time.",
    features: [
      "Multiple programs reside in memory simultaneously",
      "CPU switches to another job when current job waits for I/O",
      "Maximizes CPU utilization (reduced idle time)",
      "Memory management is required to allocate space for multiple programs",
      "Job scheduling decides which job runs next",
    ],
    advantages: ["High CPU utilization", "Reduced response time", "Supports multiple simultaneous jobs"],
    disadvantages: ["Complex memory management", "No user interaction with running programs", "CPU scheduling required"],
    examples: ["IBM OS/MFT", "IBM OS/MVT", "THE operating system"],
    diagram: "multiprogramming",
  },
  {
    name: "Multitasking OS",
    icon: Monitor,
    color: "border-success/40 bg-success/5",
    tagColor: "bg-success/20 text-success",
    shortDesc: "Multiple tasks appear to run simultaneously via rapid switching.",
    fullDesc: "A Multitasking OS extends multiprogramming by adding rapid context switching between tasks, giving each task a small time slice. This creates the illusion that multiple programs are running at the same time on a single CPU. The OS rapidly switches between processes so fast that users perceive all tasks as running simultaneously. Modern desktop operating systems like Windows, macOS, and Linux are all multitasking systems.",
    features: [
      "Rapid context switching between processes (milliseconds)",
      "Each process gets a fair share of CPU time (time slicing)",
      "User can interact with multiple applications simultaneously",
      "Supports both preemptive and cooperative multitasking",
      "Requires efficient memory and process management",
    ],
    advantages: ["Responsive user experience", "Run multiple apps at once", "Efficient CPU usage"],
    disadvantages: ["Context switching overhead", "Complex scheduling", "Potential resource contention"],
    examples: ["Windows 10/11", "macOS", "Linux Desktop"],
    diagram: "multitasking",
  },
  {
    name: "Time Sharing OS",
    icon: Clock,
    color: "border-info/40 bg-info/5",
    tagColor: "bg-info/20 text-info",
    shortDesc: "CPU time divided among many users for quick response.",
    fullDesc: "Time Sharing OS divides CPU time among multiple users connected via terminals. Each user gets a small time quantum (typically 10–100 milliseconds). The OS cycles through all users so quickly that each feels they have a dedicated machine. This concept was revolutionary in the 1960s–70s, allowing expensive mainframe computers to serve many users simultaneously. It is a logical extension of multiprogramming with the added goal of fast interactive response.",
    features: [
      "Multiple users share the same computer simultaneously",
      "Each user gets a fixed time quantum of CPU time",
      "Fast switching gives illusion of dedicated machine per user",
      "Interactive computing with quick response times",
      "Requires terminal/console for each user connection",
    ],
    advantages: ["Multiple users served simultaneously", "Quick response time", "Reduced CPU idle time"],
    disadvantages: ["Security concerns with shared resources", "Complex scheduling", "Requires reliable communication"],
    examples: ["UNIX", "Multics", "CTSS (Compatible Time-Sharing System)"],
    diagram: "timesharing",
  },
  {
    name: "Multiprocessing OS",
    icon: Cpu,
    color: "border-warning/40 bg-warning/5",
    tagColor: "bg-warning/20 text-warning",
    shortDesc: "Multiple CPUs work together for true parallel execution.",
    fullDesc: "A Multiprocessing OS uses two or more CPUs (processors) within a single computer system. These processors share memory, I/O devices, and the system bus. Processes can truly run in parallel — not just appear to — because different CPUs execute different processes at the same time. This provides increased throughput, fault tolerance (if one CPU fails, others continue), and better reliability for critical applications.",
    features: [
      "Two or more physical CPUs in one system",
      "True parallel execution of processes",
      "Shared memory architecture (symmetric or asymmetric)",
      "Increased throughput — more work done per unit time",
      "Fault tolerance — system continues if one CPU fails",
    ],
    advantages: ["True parallelism", "Increased reliability", "Higher throughput"],
    disadvantages: ["Complex OS design", "Expensive hardware", "Load balancing challenges"],
    examples: ["Windows Server", "Linux SMP", "IBM zSeries"],
    diagram: "multiprocessing",
  },
  {
    name: "Distributed OS",
    icon: Globe,
    color: "border-destructive/40 bg-destructive/5",
    tagColor: "bg-destructive/20 text-destructive",
    shortDesc: "Networked computers appear as a single coherent system.",
    fullDesc: "A Distributed Operating System manages a group of independent computers connected via a network and makes them appear as a single unified system to users. Resources (files, printers, processing power) are shared transparently across all nodes. A user on one machine can access resources on another without knowing the physical location. This provides scalability, fault tolerance, and resource sharing across geographical distances.",
    features: [
      "Multiple independent computers connected via network",
      "Appears as single system to users (transparency)",
      "Resources shared across all connected nodes",
      "Fault tolerant — system survives individual node failures",
      "Scalable — add more nodes to increase capacity",
    ],
    advantages: ["Scalability", "Fault tolerance", "Resource sharing across locations"],
    disadvantages: ["Network dependency", "Security complexity", "Difficult to implement"],
    examples: ["Google's infrastructure", "Apache Hadoop", "LOCUS"],
    diagram: "distributed",
  },
  {
    name: "Network OS",
    icon: Network,
    color: "border-primary/40 bg-primary/5",
    tagColor: "bg-primary/20 text-primary",
    shortDesc: "Server manages network resources like files and printers.",
    fullDesc: "A Network Operating System runs on a server and provides services to client computers connected over a network. Unlike a Distributed OS, each computer maintains its own OS — the network OS provides shared access to files, printers, security, and applications through the server. Users are aware they are accessing remote resources. Common in office environments with a central server managing shared resources for all connected workstations.",
    features: [
      "Centralized server manages shared resources",
      "Client computers maintain their own local OS",
      "File sharing, printer sharing across the network",
      "Centralized security and user management",
      "Users explicitly access remote resources (not transparent)",
    ],
    advantages: ["Centralized management", "Easy resource sharing", "Centralized security"],
    disadvantages: ["Server dependency (single point of failure)", "Expensive server hardware", "Requires network admin"],
    examples: ["Windows Server", "Novell NetWare", "Linux Server distributions"],
    diagram: "network",
  },
  {
    name: "Real-Time OS (RTOS)",
    icon: Zap,
    color: "border-accent/40 bg-accent/5",
    tagColor: "bg-accent/20 text-accent",
    shortDesc: "Strict time constraints for safety-critical applications.",
    fullDesc: "A Real-Time Operating System guarantees that critical tasks are completed within strict time deadlines. The correctness of the system depends not only on the logical result but also on the time at which the result is produced. There are two types: Hard RTOS (missing a deadline is catastrophic — e.g., aircraft control, medical devices) and Soft RTOS (missing a deadline degrades quality but isn't fatal — e.g., video streaming, online gaming).",
    features: [
      "Guaranteed response within strict time constraints",
      "Deterministic behavior — predictable execution times",
      "Hard RTOS: deadline miss = system failure (aircraft, medical)",
      "Soft RTOS: deadline miss = degraded quality (streaming, gaming)",
      "Minimal interrupt latency and fast context switching",
    ],
    advantages: ["Predictable timing", "High reliability", "Suitable for safety-critical systems"],
    disadvantages: ["Limited multitasking", "Complex to develop", "Expensive and specialized"],
    examples: ["VxWorks (spacecraft)", "FreeRTOS (IoT)", "QNX (automotive)"],
    diagram: "realtime",
  },
];

function OSDiagram({ type }: { type: string }) {
  const boxBase = "rounded-lg border px-3 py-2 text-xs font-semibold text-center";
  const arrowClass = "text-muted-foreground";

  switch (type) {
    case "batch":
      return (
        <div className="flex flex-col items-center gap-2">
          <div className="text-xs font-bold text-muted-foreground mb-1">Batch Processing Flow</div>
          <div className="flex items-center gap-2 flex-wrap justify-center">
            {["Job 1", "Job 2", "Job 3"].map((j, i) => (
              <div key={j} className={`${boxBase} border-primary/30 bg-primary/10`}>{j}</div>
            ))}
          </div>
          <ArrowRight className={`h-4 w-4 ${arrowClass} rotate-90`} />
          <div className={`${boxBase} border-warning/30 bg-warning/10`}>Operator Groups into Batch</div>
          <ArrowRight className={`h-4 w-4 ${arrowClass} rotate-90`} />
          <div className={`${boxBase} border-accent/30 bg-accent/10`}>CPU Processes Sequentially</div>
          <ArrowRight className={`h-4 w-4 ${arrowClass} rotate-90`} />
          <div className={`${boxBase} border-success/30 bg-success/10`}>Output Collected</div>
        </div>
      );
    case "multiprogramming":
      return (
        <div className="flex flex-col items-center gap-2">
          <div className="text-xs font-bold text-muted-foreground mb-1">CPU Utilization with Multiprogramming</div>
          <div className="flex items-center gap-3">
            <div className="flex flex-col gap-1.5">
              {["Program A", "Program B", "Program C"].map((p, i) => (
                <div key={p} className={`${boxBase} border-primary/30 bg-primary/10`}>{p}</div>
              ))}
            </div>
            <div className="flex flex-col items-center gap-1">
              <ArrowRight className={`h-4 w-4 ${arrowClass}`} />
              <span className="text-[10px] text-muted-foreground">loaded</span>
            </div>
            <div className={`${boxBase} border-info/30 bg-info/10 py-4`}>
              <HardDrive className="h-4 w-4 mx-auto mb-1 text-info" />
              Memory
            </div>
            <div className="flex flex-col items-center gap-1">
              <ArrowRight className={`h-4 w-4 ${arrowClass}`} />
              <span className="text-[10px] text-muted-foreground">switch</span>
            </div>
            <div className={`${boxBase} border-accent/30 bg-accent/10 py-4`}>
              <Cpu className="h-4 w-4 mx-auto mb-1 text-accent" />
              CPU
            </div>
          </div>
          <p className="text-[10px] text-muted-foreground mt-1">When Program A waits for I/O, CPU switches to Program B</p>
        </div>
      );
    case "multitasking":
      return (
        <div className="flex flex-col items-center gap-2">
          <div className="text-xs font-bold text-muted-foreground mb-1">Time-Sliced Execution</div>
          <div className="w-full max-w-xs">
            <div className="flex gap-0.5">
              {["A", "B", "C", "A", "B", "C", "A", "B"].map((p, i) => (
                <div
                  key={i}
                  className={`flex-1 py-1.5 text-[10px] font-bold text-center rounded-sm ${
                    p === "A" ? "bg-primary/20 text-primary" : p === "B" ? "bg-accent/20 text-accent" : "bg-success/20 text-success"
                  }`}
                >
                  {p}
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-[10px] text-muted-foreground">Time →</span>
              <div className="flex gap-2">
                <span className="text-[10px] text-primary">■ Task A</span>
                <span className="text-[10px] text-accent">■ Task B</span>
                <span className="text-[10px] text-success">■ Task C</span>
              </div>
            </div>
          </div>
          <p className="text-[10px] text-muted-foreground">CPU rapidly switches tasks — appears simultaneous</p>
        </div>
      );
    case "timesharing":
      return (
        <div className="flex flex-col items-center gap-2">
          <div className="text-xs font-bold text-muted-foreground mb-1">Time Sharing Among Users</div>
          <div className="flex items-center gap-3">
            <div className="flex flex-col gap-1.5">
              {["User 1", "User 2", "User 3"].map((u) => (
                <div key={u} className={`${boxBase} border-info/30 bg-info/10`}>
                  <Users className="h-3 w-3 inline mr-1 text-info" />{u}
                </div>
              ))}
            </div>
            <div className="flex flex-col items-center">
              <ArrowRight className={`h-4 w-4 ${arrowClass}`} />
              <span className="text-[10px] text-muted-foreground">terminals</span>
            </div>
            <div className={`${boxBase} border-warning/30 bg-warning/10 py-4`}>
              <Clock className="h-4 w-4 mx-auto mb-1 text-warning" />
              CPU<br /><span className="text-[10px] font-normal">quantum: 20ms</span>
            </div>
          </div>
          <p className="text-[10px] text-muted-foreground">Each user gets a time quantum — feels like own machine</p>
        </div>
      );
    case "multiprocessing":
      return (
        <div className="flex flex-col items-center gap-2">
          <div className="text-xs font-bold text-muted-foreground mb-1">Symmetric Multiprocessing</div>
          <div className="flex items-center gap-2">
            {["CPU 1", "CPU 2", "CPU 3"].map((c) => (
              <div key={c} className={`${boxBase} border-warning/30 bg-warning/10`}>
                <Cpu className="h-3 w-3 inline mr-1 text-warning" />{c}
              </div>
            ))}
          </div>
          <div className="w-32 h-2 rounded-full bg-muted border border-border flex items-center justify-center">
            <span className="text-[8px] font-mono text-muted-foreground">Shared Bus</span>
          </div>
          <div className={`${boxBase} border-info/30 bg-info/10 px-6`}>
            <HardDrive className="h-3 w-3 inline mr-1 text-info" />Shared Memory
          </div>
          <p className="text-[10px] text-muted-foreground">Multiple CPUs execute processes truly in parallel</p>
        </div>
      );
    case "distributed":
      return (
        <div className="flex flex-col items-center gap-2">
          <div className="text-xs font-bold text-muted-foreground mb-1">Distributed System Architecture</div>
          <div className="flex items-center gap-2 flex-wrap justify-center">
            {["Node A", "Node B", "Node C"].map((n) => (
              <div key={n} className={`${boxBase} border-destructive/30 bg-destructive/10`}>
                <Monitor className="h-3 w-3 inline mr-1 text-destructive" />{n}
              </div>
            ))}
          </div>
          <div className="w-48 h-2 rounded-full bg-muted border border-border flex items-center justify-center">
            <span className="text-[8px] font-mono text-muted-foreground">Network</span>
          </div>
          <div className={`${boxBase} border-muted bg-muted/30`}>Appears as Single System to User</div>
          <p className="text-[10px] text-muted-foreground">Independent computers work together transparently</p>
        </div>
      );
    case "network":
      return (
        <div className="flex flex-col items-center gap-2">
          <div className="text-xs font-bold text-muted-foreground mb-1">Client-Server Model</div>
          <div className={`${boxBase} border-primary/30 bg-primary/10 px-6`}>
            <HardDrive className="h-3 w-3 inline mr-1 text-primary" />Server (Network OS)
          </div>
          <div className="flex gap-4 mt-1">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <div className="h-4 border-l border-dashed border-muted-foreground" />
                <div className={`${boxBase} border-info/30 bg-info/10`}>
                  <Monitor className="h-3 w-3 inline mr-1 text-info" />Client {i}
                </div>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-muted-foreground">Clients access server resources explicitly</p>
        </div>
      );
    case "realtime":
      return (
        <div className="flex flex-col items-center gap-2">
          <div className="text-xs font-bold text-muted-foreground mb-1">Hard vs Soft Real-Time</div>
          <div className="flex gap-3">
            <div className="flex flex-col items-center gap-1 p-2 rounded-lg border border-destructive/20 bg-destructive/5">
              <span className="text-[10px] font-bold text-destructive">Hard RTOS</span>
              <span className="text-[10px] text-muted-foreground">Deadline miss = failure</span>
              <span className="text-[10px] text-muted-foreground">✈️ Aircraft, 🏥 Medical</span>
            </div>
            <div className="flex flex-col items-center gap-1 p-2 rounded-lg border border-warning/20 bg-warning/5">
              <span className="text-[10px] font-bold text-warning">Soft RTOS</span>
              <span className="text-[10px] text-muted-foreground">Deadline miss = degraded</span>
              <span className="text-[10px] text-muted-foreground">🎮 Gaming, 📺 Streaming</span>
            </div>
          </div>
          <div className="w-full max-w-xs mt-1">
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-muted-foreground">Event</span>
              <ArrowRight className="h-3 w-3 text-muted-foreground" />
              <div className={`${boxBase} border-accent/30 bg-accent/10`}>Process</div>
              <ArrowRight className="h-3 w-3 text-muted-foreground" />
              <span className="text-[10px] text-muted-foreground">Response</span>
              <ArrowRight className="h-3 w-3 text-muted-foreground" />
              <span className="text-[10px] font-bold text-success">✓ Deadline</span>
            </div>
          </div>
        </div>
      );
    default:
      return null;
  }
}

export default function OSTypesPage() {
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <div className="section-container space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Types of Operating Systems</h1>
        <p className="text-muted-foreground mt-2">Click on any type to explore its details, features, and architecture diagram.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {osTypes.map((os, i) => (
          <motion.div
            key={os.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            onClick={() => setSelected(i)}
            className={`concept-card ${os.color} cursor-pointer hover:scale-[1.02] transition-transform ${selected === i ? "ring-2 ring-primary" : ""}`}
          >
            <div className="flex items-center gap-2 mb-2">
              <os.icon className="h-4 w-4 text-muted-foreground" />
              <h3 className="font-semibold text-sm">{os.name}</h3>
            </div>
            <p className="text-xs text-muted-foreground line-clamp-2">{os.shortDesc}</p>
          </motion.div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {selected !== null && (
          <motion.div
            key={selected}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="sim-card space-y-5"
          >
            {/* Header */}
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                {(() => { const Icon = osTypes[selected].icon; return <Icon className="h-6 w-6 text-muted-foreground" />; })()}
                <h2 className="text-xl font-bold">{osTypes[selected].name}</h2>
              </div>
              <button onClick={() => setSelected(null)} className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Description */}
            <p className="text-sm text-muted-foreground leading-relaxed">{osTypes[selected].fullDesc}</p>

            {/* Diagram */}
            <div className="rounded-lg border border-border bg-card p-4">
              <OSDiagram type={osTypes[selected].diagram} />
            </div>

            {/* Features */}
            <div>
              <h4 className="font-semibold text-sm mb-2">Key Features</h4>
              <div className="space-y-1.5">
                {osTypes[selected].features.map((f) => (
                  <div key={f} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0 mt-1.5" />
                    {f}
                  </div>
                ))}
              </div>
            </div>

            {/* Advantages & Disadvantages */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-lg border border-success/20 bg-success/5 p-3">
                <h4 className="font-semibold text-sm text-success mb-2">✓ Advantages</h4>
                {osTypes[selected].advantages.map((a) => (
                  <div key={a} className="text-xs text-muted-foreground mb-1">• {a}</div>
                ))}
              </div>
              <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-3">
                <h4 className="font-semibold text-sm text-destructive mb-2">✗ Disadvantages</h4>
                {osTypes[selected].disadvantages.map((d) => (
                  <div key={d} className="text-xs text-muted-foreground mb-1">• {d}</div>
                ))}
              </div>
            </div>

            {/* Examples */}
            <div>
              <h4 className="font-semibold text-sm mb-2">Real-World Examples</h4>
              <div className="flex flex-wrap gap-2">
                {osTypes[selected].examples.map((e) => (
                  <span key={e} className={`text-xs px-2.5 py-1 rounded-full ${osTypes[selected].tagColor}`}>{e}</span>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
