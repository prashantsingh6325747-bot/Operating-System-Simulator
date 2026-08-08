import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { ArrowRight, ArrowLeftRight, MessageSquare, Database, Workflow, Globe, Mail, ChevronDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

/* ─── IPC Method Data ─── */
const ipcMethods = [
  {
    id: "shared-memory",
    title: "Shared Memory",
    icon: Database,
    shortDesc: "Processes share a common memory region for fast data exchange.",
    details: [
      "A region of memory is mapped into the address space of multiple processes.",
      "The OS sets up the shared region; after that, no kernel involvement is needed for communication.",
      "Fastest IPC method — data doesn't need to be copied between processes.",
      "Requires synchronization (semaphores/mutexes) to avoid race conditions.",
      "Example APIs: POSIX shmget(), shmat(), shmdt()"
    ],
    pros: ["Very fast — no kernel overhead after setup", "Good for large data transfers", "Flexible data structures"],
    cons: ["Needs explicit synchronization", "Complex to manage", "Only works on same machine"],
    example: "Video editing: preview renderer and UI process share frame buffer memory."
  },
  {
    id: "message-passing",
    title: "Message Passing",
    icon: MessageSquare,
    shortDesc: "Processes communicate by sending and receiving messages via the kernel.",
    details: [
      "Processes use send() and receive() system calls to exchange messages.",
      "The kernel manages message buffers and handles delivery.",
      "Can be blocking (synchronous) or non-blocking (asynchronous).",
      "Easier to implement correctly — no shared state means no race conditions.",
      "Works across network boundaries for distributed systems."
    ],
    pros: ["No synchronization needed", "Works across machines", "Simpler programming model"],
    cons: ["Slower — data copied to/from kernel", "Overhead for small messages", "Kernel involvement on every operation"],
    example: "Microservices communicating via message queues (RabbitMQ, Kafka)."
  },
  {
    id: "pipes",
    title: "Pipes",
    icon: Workflow,
    shortDesc: "Unidirectional byte stream between related (or named) processes.",
    details: [
      "Ordinary pipes: created between parent-child processes, exist only while processes run.",
      "Named pipes (FIFOs): exist as filesystem entries, allow unrelated processes to communicate.",
      "Data flows in one direction — use two pipes for bidirectional communication.",
      "Follows producer-consumer model: writer produces, reader consumes.",
      "Example: Unix shell command 'ls | grep .txt' uses a pipe."
    ],
    pros: ["Simple to use", "Built into OS shells", "Automatic flow control"],
    cons: ["Unidirectional (ordinary)", "Only for related processes (ordinary)", "Limited to byte streams"],
    example: "Shell pipelines: cat file.txt | sort | uniq | wc -l"
  },
  {
    id: "sockets",
    title: "Sockets",
    icon: Globe,
    shortDesc: "Endpoints for bidirectional communication, locally or over a network.",
    details: [
      "A socket is identified by an IP address + port number.",
      "Supports TCP (reliable, ordered) and UDP (fast, unordered) protocols.",
      "Works for both local (loopback 127.0.0.1) and remote communication.",
      "Client-server model: server binds and listens, client connects.",
      "Most versatile IPC — foundation of all networked applications."
    ],
    pros: ["Works across networks", "Bidirectional", "Language/platform agnostic"],
    cons: ["Higher overhead than pipes/shared memory", "Complex setup for connection management", "Security considerations"],
    example: "Web browsers communicating with web servers over HTTP (TCP sockets)."
  },
  {
    id: "signals",
    title: "Signals",
    icon: Mail,
    shortDesc: "Asynchronous notifications sent to a process to trigger predefined actions.",
    details: [
      "Signals are software interrupts delivered to a process by the OS or another process.",
      "Each signal has a default action: terminate, ignore, stop, or continue.",
      "Processes can install custom signal handlers to override default behavior.",
      "Limited data — signals only carry the signal number (no payload).",
      "Common signals: SIGKILL (9), SIGTERM (15), SIGINT (Ctrl+C), SIGSEGV."
    ],
    pros: ["Very lightweight", "Asynchronous — no blocking", "Built into every Unix system"],
    cons: ["No data payload", "Limited number of signals", "Can be lost if not handled"],
    example: "Ctrl+C sends SIGINT to the foreground process to request termination."
  },
];

/* ─── Diagram Components ─── */
function SharedMemoryDiagram() {
  const [step, setStep] = useState(0);
  const steps = ["Setup", "Process A Writes", "Process B Reads", "Synchronized"];

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        {steps.map((s, i) => (
          <Button key={s} size="sm" variant={step === i ? "default" : "outline"} onClick={() => setStep(i)}>
            {s}
          </Button>
        ))}
      </div>
      <div className="relative bg-muted/30 rounded-xl p-6 border border-border min-h-[220px] flex items-center justify-center">
        <div className="flex items-center gap-4 sm:gap-8 w-full justify-center">
          {/* Process A */}
          <motion.div
            animate={{ borderColor: step === 1 ? "hsl(var(--primary))" : "hsl(var(--border))" }}
            className="border-2 rounded-lg p-4 text-center min-w-[100px] bg-card"
          >
            <div className="text-xs text-muted-foreground mb-1">Process A</div>
            <div className="font-mono text-sm font-bold text-primary">PID 101</div>
            {step >= 1 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs mt-2 text-primary">
                write("Hello")
              </motion.div>
            )}
          </motion.div>

          {/* Arrows to shared mem */}
          <div className="flex flex-col items-center gap-1">
            <motion.div animate={{ opacity: step >= 1 ? 1 : 0.3 }}>
              <ArrowRight className="h-5 w-5 text-primary" />
            </motion.div>
            <motion.div animate={{ opacity: step >= 2 ? 1 : 0.3 }}>
              <ArrowRight className="h-5 w-5 text-primary rotate-180" />
            </motion.div>
          </div>

          {/* Shared Memory Region */}
          <motion.div
            animate={{
              borderColor: step === 0 ? "hsl(var(--border))" : "hsl(var(--primary))",
              scale: step === 3 ? 1.05 : 1,
            }}
            className="border-2 border-dashed rounded-lg p-4 text-center min-w-[120px] bg-primary/5"
          >
            <div className="text-xs text-muted-foreground mb-1">Shared Memory</div>
            <div className="font-mono text-sm">
              {step === 0 && <span className="text-muted-foreground">[ empty ]</span>}
              {step === 1 && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-primary font-bold">"Hello"</motion.span>}
              {step >= 2 && <span className="text-primary font-bold">"Hello"</span>}
            </div>
            {step === 3 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs mt-2 text-accent-foreground bg-accent rounded px-2 py-0.5">
                🔒 Mutex locked
              </motion.div>
            )}
          </motion.div>

          {/* Arrows from shared mem */}
          <div className="flex flex-col items-center gap-1">
            <motion.div animate={{ opacity: step >= 1 ? 1 : 0.3 }}>
              <ArrowRight className="h-5 w-5 text-primary" />
            </motion.div>
            <motion.div animate={{ opacity: step >= 2 ? 1 : 0.3 }}>
              <ArrowRight className="h-5 w-5 text-primary rotate-180" />
            </motion.div>
          </div>

          {/* Process B */}
          <motion.div
            animate={{ borderColor: step === 2 ? "hsl(var(--primary))" : "hsl(var(--border))" }}
            className="border-2 rounded-lg p-4 text-center min-w-[100px] bg-card"
          >
            <div className="text-xs text-muted-foreground mb-1">Process B</div>
            <div className="font-mono text-sm font-bold text-primary">PID 202</div>
            {step >= 2 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs mt-2 text-primary">
                read() → "Hello"
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
      <p className="text-xs text-muted-foreground text-center">
        {step === 0 && "OS creates a shared memory region accessible by both processes."}
        {step === 1 && "Process A writes data directly to the shared memory — no kernel copy needed."}
        {step === 2 && "Process B reads the data directly from shared memory — very fast!"}
        {step === 3 && "A mutex/semaphore ensures only one process accesses the shared region at a time."}
      </p>
    </div>
  );
}

function MessagePassingDiagram() {
  const [sending, setSending] = useState(false);
  const [received, setReceived] = useState(false);

  const handleSend = () => {
    setSending(true);
    setReceived(false);
    setTimeout(() => {
      setSending(false);
      setReceived(true);
    }, 1500);
  };

  return (
    <div className="space-y-4">
      <div className="relative bg-muted/30 rounded-xl p-6 border border-border min-h-[220px] flex items-center justify-center">
        <div className="flex items-center gap-4 sm:gap-10 w-full justify-center relative">
          {/* Sender */}
          <div className="border-2 border-border rounded-lg p-4 text-center min-w-[100px] bg-card">
            <div className="text-xs text-muted-foreground mb-1">Sender</div>
            <div className="font-mono text-sm font-bold text-primary">Process A</div>
            <div className="text-xs mt-1 font-mono text-muted-foreground">send(B, msg)</div>
          </div>

          {/* Kernel / Message Queue */}
          <div className="flex flex-col items-center gap-2">
            <motion.div
              animate={{ x: sending ? [0, 60, 120] : 0, opacity: sending ? [1, 1, 0] : 0 }}
              transition={{ duration: 1.5 }}
              className="absolute"
            >
              <Mail className="h-5 w-5 text-primary" />
            </motion.div>
            <div className="border-2 border-dashed border-border rounded-lg p-3 text-center bg-accent/10 min-w-[110px]">
              <div className="text-xs text-muted-foreground mb-1">Kernel</div>
              <div className="text-xs font-mono">Message Queue</div>
              <div className="flex gap-1 mt-2 justify-center">
                {[0, 1, 2].map(i => (
                  <div key={i} className={`h-4 w-6 rounded text-[10px] flex items-center justify-center border ${i === 0 && (sending || received) ? 'bg-primary/20 border-primary' : 'border-border bg-muted/50'}`}>
                    {i === 0 && (sending || received) ? 'M' : ''}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Receiver */}
          <motion.div
            animate={{ borderColor: received ? "hsl(var(--primary))" : "hsl(var(--border))" }}
            className="border-2 rounded-lg p-4 text-center min-w-[100px] bg-card"
          >
            <div className="text-xs text-muted-foreground mb-1">Receiver</div>
            <div className="font-mono text-sm font-bold text-primary">Process B</div>
            <div className="text-xs mt-1 font-mono text-muted-foreground">recv(A, &msg)</div>
            {received && (
              <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="text-xs mt-1 text-primary font-bold">
                ✓ Received!
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
      <div className="flex justify-center">
        <Button size="sm" onClick={handleSend} disabled={sending}>
          {sending ? "Sending..." : "Send Message"}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground text-center">
        Messages pass through the kernel. The OS copies data from sender's space → kernel buffer → receiver's space.
      </p>
    </div>
  );
}

function PipeDiagram() {
  const [flowing, setFlowing] = useState(false);

  return (
    <div className="space-y-4">
      <div className="relative bg-muted/30 rounded-xl p-6 border border-border min-h-[200px] flex flex-col items-center justify-center gap-6">
        {/* Ordinary Pipe */}
        <div>
          <div className="text-xs font-semibold text-muted-foreground mb-2 text-center">Ordinary Pipe (Parent ↔ Child)</div>
          <div className="flex items-center gap-3">
            <div className="border border-border rounded-lg px-3 py-2 bg-card text-xs font-mono">
              <div className="font-bold text-primary">Parent</div>
              <div className="text-muted-foreground">write(fd[1])</div>
            </div>
            <div className="flex items-center">
              <div className="relative h-6 w-24 sm:w-32 border-2 border-primary/50 rounded-full bg-primary/5 overflow-hidden">
                {flowing && (
                  <motion.div
                    animate={{ x: [-20, 130] }}
                    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                    className="absolute top-1 left-0 h-3 w-5 bg-primary/40 rounded-full"
                  />
                )}
                <div className="absolute inset-0 flex items-center justify-center text-[10px] text-primary font-mono">
                  PIPE →
                </div>
              </div>
            </div>
            <div className="border border-border rounded-lg px-3 py-2 bg-card text-xs font-mono">
              <div className="font-bold text-primary">Child</div>
              <div className="text-muted-foreground">read(fd[0])</div>
            </div>
          </div>
        </div>

        {/* Named Pipe */}
        <div>
          <div className="text-xs font-semibold text-muted-foreground mb-2 text-center">Named Pipe / FIFO (Unrelated Processes)</div>
          <div className="flex items-center gap-3">
            <div className="border border-border rounded-lg px-3 py-2 bg-card text-xs font-mono">
              <div className="font-bold text-primary">Process X</div>
            </div>
            <div className="relative h-6 w-24 sm:w-32 border-2 border-accent rounded-full bg-accent/5 overflow-hidden">
              {flowing && (
                <motion.div
                  animate={{ x: [-20, 130] }}
                  transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
                  className="absolute top-1 left-0 h-3 w-5 bg-accent/40 rounded-full"
                />
              )}
              <div className="absolute inset-0 flex items-center justify-center text-[10px] text-accent-foreground font-mono">
                /tmp/myfifo →
              </div>
            </div>
            <div className="border border-border rounded-lg px-3 py-2 bg-card text-xs font-mono">
              <div className="font-bold text-primary">Process Y</div>
            </div>
          </div>
        </div>
      </div>
      <div className="flex justify-center">
        <Button size="sm" variant={flowing ? "secondary" : "default"} onClick={() => setFlowing(!flowing)}>
          {flowing ? "Stop Flow" : "Start Data Flow"}
        </Button>
      </div>
    </div>
  );
}

function SocketDiagram() {
  const [connected, setConnected] = useState(false);

  return (
    <div className="space-y-4">
      <div className="relative bg-muted/30 rounded-xl p-6 border border-border min-h-[220px] flex items-center justify-center">
        <div className="flex items-center gap-4 sm:gap-8 w-full justify-center">
          {/* Server */}
          <div className="border-2 border-border rounded-lg p-4 bg-card text-center">
            <div className="text-xs text-muted-foreground mb-1">Server</div>
            <Globe className="h-6 w-6 text-primary mx-auto mb-1" />
            <div className="font-mono text-xs">192.168.1.1</div>
            <div className="font-mono text-xs text-primary font-bold">:8080</div>
            <div className="text-[10px] text-muted-foreground mt-1 space-y-0.5">
              <div>1. socket()</div>
              <div>2. bind()</div>
              <div>3. listen()</div>
              <div>4. accept()</div>
            </div>
          </div>

          {/* Connection */}
          <div className="flex flex-col items-center gap-2">
            <motion.div
              animate={{
                scaleX: connected ? 1 : 0,
                opacity: connected ? 1 : 0.3,
              }}
              className="h-1 w-20 sm:w-28 bg-primary rounded origin-left"
            />
            <div className={`text-xs font-mono px-2 py-1 rounded ${connected ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
              {connected ? "TCP ESTABLISHED" : "DISCONNECTED"}
            </div>
            <motion.div
              animate={{
                scaleX: connected ? 1 : 0,
                opacity: connected ? 1 : 0.3,
              }}
              className="h-1 w-20 sm:w-28 bg-primary rounded origin-right"
            />
          </div>

          {/* Client */}
          <div className="border-2 border-border rounded-lg p-4 bg-card text-center">
            <div className="text-xs text-muted-foreground mb-1">Client</div>
            <Globe className="h-6 w-6 text-primary mx-auto mb-1" />
            <div className="font-mono text-xs">192.168.1.5</div>
            <div className="font-mono text-xs text-primary font-bold">:54321</div>
            <div className="text-[10px] text-muted-foreground mt-1 space-y-0.5">
              <div>1. socket()</div>
              <div>2. connect()</div>
              <div>3. send()/recv()</div>
            </div>
          </div>
        </div>
      </div>
      <div className="flex justify-center">
        <Button size="sm" onClick={() => setConnected(!connected)}>
          {connected ? "Disconnect" : "Connect"}
        </Button>
      </div>
    </div>
  );
}

function SignalDiagram() {
  const [signalSent, setSignalSent] = useState<string | null>(null);

  const signals = [
    { name: "SIGINT", num: 2, action: "Terminate", trigger: "Ctrl+C" },
    { name: "SIGKILL", num: 9, action: "Force Kill", trigger: "kill -9" },
    { name: "SIGTERM", num: 15, action: "Graceful Stop", trigger: "kill" },
    { name: "SIGSTOP", num: 19, action: "Pause Process", trigger: "Ctrl+Z" },
  ];

  return (
    <div className="space-y-4">
      <div className="relative bg-muted/30 rounded-xl p-6 border border-border">
        <div className="flex flex-col sm:flex-row items-center gap-4 justify-center">
          {/* Signal Source */}
          <div className="border border-border rounded-lg p-3 bg-card text-center min-w-[100px]">
            <div className="text-xs text-muted-foreground">Source</div>
            <div className="text-sm font-bold text-primary">Kernel / User</div>
          </div>

          <ArrowRight className="h-5 w-5 text-primary rotate-90 sm:rotate-0" />

          {/* Signal */}
          <AnimatePresence mode="wait">
            <motion.div
              key={signalSent || "none"}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className={`border-2 border-dashed rounded-lg p-3 text-center min-w-[100px] ${signalSent ? 'border-primary bg-primary/10' : 'border-border bg-muted/30'}`}
            >
              <div className="text-xs text-muted-foreground">Signal</div>
              <div className="font-mono text-sm font-bold">{signalSent || "—"}</div>
            </motion.div>
          </AnimatePresence>

          <ArrowRight className="h-5 w-5 text-primary rotate-90 sm:rotate-0" />

          {/* Target Process */}
          <motion.div
            animate={{
              borderColor: signalSent === "SIGKILL" ? "hsl(var(--destructive))" : signalSent ? "hsl(var(--primary))" : "hsl(var(--border))",
            }}
            className="border-2 rounded-lg p-3 bg-card text-center min-w-[100px]"
          >
            <div className="text-xs text-muted-foreground">Target</div>
            <div className="text-sm font-bold text-primary">Process</div>
            {signalSent && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs mt-1">
                {signals.find(s => s.name === signalSent)?.action}
              </motion.div>
            )}
          </motion.div>
        </div>

        {/* Signal buttons */}
        <div className="flex flex-wrap gap-2 justify-center mt-6">
          {signals.map(s => (
            <Button
              key={s.name}
              size="sm"
              variant={signalSent === s.name ? "default" : "outline"}
              onClick={() => setSignalSent(s.name)}
              className="text-xs"
            >
              {s.name} ({s.num})
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}

const diagramMap: Record<string, () => JSX.Element> = {
  "shared-memory": SharedMemoryDiagram,
  "message-passing": MessagePassingDiagram,
  "pipes": PipeDiagram,
  "sockets": SocketDiagram,
  "signals": SignalDiagram,
};

/* ─── Comparison Table ─── */
function ComparisonTable() {
  const rows = [
    { method: "Shared Memory", speed: "⚡ Fastest", direction: "Bidirectional", scope: "Same machine", complexity: "High" },
    { method: "Message Passing", speed: "Medium", direction: "Bidirectional", scope: "Local + Network", complexity: "Medium" },
    { method: "Pipes", speed: "Fast", direction: "Unidirectional", scope: "Same machine", complexity: "Low" },
    { method: "Sockets", speed: "Medium", direction: "Bidirectional", scope: "Local + Network", complexity: "High" },
    { method: "Signals", speed: "⚡ Fastest", direction: "Unidirectional", scope: "Same machine", complexity: "Low" },
  ];

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
        <thead>
          <tr className="bg-muted/50">
            <th className="text-left p-3 border-b border-border font-semibold">Method</th>
            <th className="text-left p-3 border-b border-border font-semibold">Speed</th>
            <th className="text-left p-3 border-b border-border font-semibold">Direction</th>
            <th className="text-left p-3 border-b border-border font-semibold">Scope</th>
            <th className="text-left p-3 border-b border-border font-semibold">Complexity</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <motion.tr
              key={r.method}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="border-b border-border last:border-0 hover:bg-muted/20"
            >
              <td className="p-3 font-medium text-primary">{r.method}</td>
              <td className="p-3">{r.speed}</td>
              <td className="p-3">{r.direction}</td>
              <td className="p-3">{r.scope}</td>
              <td className="p-3">{r.complexity}</td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ─── Main Page ─── */
export default function IPCPage() {
  const [expanded, setExpanded] = useState<string | null>("shared-memory");

  return (
    <div className="section-container space-y-10">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Inter-Process Communication (IPC)</h1>
        <p className="text-muted-foreground mt-2">
          Mechanisms that allow processes to exchange data and coordinate their actions. Essential for building concurrent and distributed systems.
        </p>
      </div>

      {/* Why IPC? */}
      <Card className="border-primary/20 bg-primary/5">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Why Do Processes Need to Communicate?</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { title: "Data Sharing", desc: "Multiple processes may need access to the same data." },
              { title: "Computation Speedup", desc: "Break tasks into subtasks that run on multiple cores." },
              { title: "Modularity", desc: "Divide system functions into separate processes." },
              { title: "Convenience", desc: "Users run multiple tasks simultaneously that may need to cooperate." },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-card rounded-lg p-3 border border-border"
              >
                <div className="font-semibold text-sm">{item.title}</div>
                <div className="text-xs text-muted-foreground mt-1">{item.desc}</div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Two Models Overview */}
      <div>
        <h2 className="text-xl font-bold mb-4">Two Fundamental Models</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Database className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <div className="font-bold">Shared Memory</div>
                  <div className="text-xs text-muted-foreground">Fast, process-managed</div>
                </div>
              </div>
              <div className="bg-muted/30 rounded-lg p-3 border border-border">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-mono border border-border rounded px-2 py-1 bg-card">P₁</div>
                  <ArrowLeftRight className="h-4 w-4 text-primary" />
                  <div className="text-xs font-mono border border-dashed border-primary rounded px-3 py-1 bg-primary/5">Shared Region</div>
                  <ArrowLeftRight className="h-4 w-4 text-primary" />
                  <div className="text-xs font-mono border border-border rounded px-2 py-1 bg-card">P₂</div>
                </div>
                <div className="text-center text-[10px] text-muted-foreground mt-2">No kernel after setup</div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <MessageSquare className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <div className="font-bold">Message Passing</div>
                  <div className="text-xs text-muted-foreground">Safe, kernel-managed</div>
                </div>
              </div>
              <div className="bg-muted/30 rounded-lg p-3 border border-border">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-mono border border-border rounded px-2 py-1 bg-card">P₁</div>
                  <ArrowRight className="h-4 w-4 text-primary" />
                  <div className="text-xs font-mono border border-dashed border-primary rounded px-3 py-1 bg-primary/5">Kernel</div>
                  <ArrowRight className="h-4 w-4 text-primary" />
                  <div className="text-xs font-mono border border-border rounded px-2 py-1 bg-card">P₂</div>
                </div>
                <div className="text-center text-[10px] text-muted-foreground mt-2">Kernel copies data</div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Detailed IPC Methods */}
      <div>
        <h2 className="text-xl font-bold mb-4">IPC Mechanisms in Detail</h2>
        <div className="space-y-4">
          {ipcMethods.map((method) => {
            const isExpanded = expanded === method.id;
            const Diagram = diagramMap[method.id];
            return (
              <motion.div
                key={method.id}
                layout
                className="border border-border rounded-xl overflow-hidden bg-card"
              >
                <button
                  onClick={() => setExpanded(isExpanded ? null : method.id)}
                  className="w-full flex items-center justify-between p-4 hover:bg-muted/30 transition-colors text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <method.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <div className="font-semibold">{method.title}</div>
                      <div className="text-xs text-muted-foreground">{method.shortDesc}</div>
                    </div>
                  </div>
                  <motion.div animate={{ rotate: isExpanded ? 180 : 0 }}>
                    <ChevronDown className="h-5 w-5 text-muted-foreground" />
                  </motion.div>
                </button>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="p-4 pt-0 space-y-5">
                        {/* Diagram */}
                        <Diagram />

                        {/* Details */}
                        <div>
                          <h4 className="font-semibold text-sm mb-2">How It Works</h4>
                          <ul className="space-y-1.5">
                            {method.details.map((d, i) => (
                              <motion.li
                                key={i}
                                initial={{ opacity: 0, x: -5 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className="text-sm text-muted-foreground flex gap-2"
                              >
                                <span className="text-primary mt-0.5">•</span>
                                <span>{d}</span>
                              </motion.li>
                            ))}
                          </ul>
                        </div>

                        {/* Pros & Cons */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="bg-primary/5 rounded-lg p-3 border border-primary/20">
                            <div className="text-xs font-bold text-primary mb-2">✓ Advantages</div>
                            <ul className="space-y-1">
                              {method.pros.map(p => (
                                <li key={p} className="text-xs text-muted-foreground">• {p}</li>
                              ))}
                            </ul>
                          </div>
                          <div className="bg-destructive/5 rounded-lg p-3 border border-destructive/20">
                            <div className="text-xs font-bold text-destructive mb-2">✗ Disadvantages</div>
                            <ul className="space-y-1">
                              {method.cons.map(c => (
                                <li key={c} className="text-xs text-muted-foreground">• {c}</li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {/* Real-world example */}
                        <div className="bg-muted/30 rounded-lg p-3 border border-border">
                          <div className="text-xs font-bold text-muted-foreground mb-1">💡 Real-World Example</div>
                          <div className="text-sm">{method.example}</div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Comparison Table */}
      <div>
        <h2 className="text-xl font-bold mb-4">Comparison of IPC Methods</h2>
        <ComparisonTable />
      </div>

      {/* When to Use What */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">When to Use Which IPC?</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { scenario: "High-speed data transfer between local processes", recommendation: "Shared Memory", color: "bg-primary/10 border-primary/20" },
              { scenario: "Simple parent-child data flow", recommendation: "Pipes", color: "bg-accent/10 border-accent/20" },
              { scenario: "Distributed system / network communication", recommendation: "Sockets", color: "bg-primary/10 border-primary/20" },
              { scenario: "Event notification without data", recommendation: "Signals", color: "bg-accent/10 border-accent/20" },
              { scenario: "Decoupled processes needing reliability", recommendation: "Message Passing", color: "bg-primary/10 border-primary/20" },
              { scenario: "Shell command chaining", recommendation: "Pipes (Named/Unnamed)", color: "bg-accent/10 border-accent/20" },
            ].map((item, i) => (
              <motion.div
                key={item.scenario}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`rounded-lg p-3 border ${item.color}`}
              >
                <div className="text-xs text-muted-foreground">{item.scenario}</div>
                <div className="font-semibold text-sm mt-1 text-primary">→ {item.recommendation}</div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
