import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GitBranch, Play, Copy, Server, Cpu, HardDrive, ChevronDown, ChevronUp, ArrowRight, ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import ProcessStateDiagram from "@/components/ProcessStateDiagram";

/* ───── fork() simulation ───── */
const forkSteps = [
  { label: "Parent calls fork()", parent: "Running", child: null, desc: "Parent process invokes fork() system call to create a new child process." },
  { label: "OS duplicates PCB", parent: "Running", child: "New", desc: "OS copies parent's PCB, memory space, file descriptors, and registers." },
  { label: "Child placed in Ready Queue", parent: "Running", child: "Ready", desc: "Child process is admitted to the ready queue by the scheduler." },
  { label: "Both processes execute", parent: "Running", child: "Running", desc: "fork() returns child PID to parent (>0) and 0 to child. Both continue from next instruction." },
];

export default function ProcessManagementPage() {
  const [forkStep, setForkStep] = useState(0);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const toggle = (id: string) => setExpandedSection(prev => prev === id ? null : id);

  const animateFork = () => {
    setForkStep(0);
    let i = 0;
    const iv = setInterval(() => {
      i++;
      if (i >= forkSteps.length) { clearInterval(iv); return; }
      setForkStep(i);
    }, 1200);
  };

  return (
    <div className="section-container space-y-10">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Process Management</h1>
        <p className="text-muted-foreground mt-2">A process is a program in execution — the fundamental unit of work in an OS.</p>
      </div>

      {/* Memory Layout */}
      <div className="sim-card">
        <h2 className="text-xl font-bold mb-4">Process Memory Layout</h2>
        <div className="max-w-xs mx-auto border border-border rounded-lg overflow-hidden">
          {[
            { name: "Stack", desc: "Function calls, local variables", color: "bg-destructive/10 border-destructive" },
            { name: "↕ Free Space", desc: "Stack grows down, heap grows up", color: "bg-muted/30 border-border" },
            { name: "Heap", desc: "Dynamically allocated memory", color: "bg-warning/10 border-warning" },
            { name: "Data", desc: "Global & static variables", color: "bg-primary/10 border-primary" },
            { name: "Text", desc: "Program code (instructions)", color: "bg-success/10 border-success" },
          ].map((c, i) => (
            <div key={c.name} className={`flex justify-between items-center px-4 py-3 border-b last:border-b-0 ${c.color}`}>
              <span className="font-bold text-sm">{c.name}</span>
              <span className="text-xs text-muted-foreground">{c.desc}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground text-center mt-3">↑ Low Address — High Address ↓</p>
      </div>

      {/* Process State Diagram */}
      <ProcessStateDiagram />

      {/* ════════ Process Creation ════════ */}
      <div className="sim-card space-y-5">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <GitBranch className="h-5 w-5 text-primary" /> Process Creation
        </h2>
        <p className="text-sm text-muted-foreground">
          A new process is created by an existing process using system calls. In UNIX/Linux, <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono text-primary">fork()</code> creates a child process, while in Windows, <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono text-primary">CreateProcess()</code> is used.
        </p>

        {/* Process Tree Diagram */}
        <div className="border border-border rounded-lg p-5">
          <h3 className="font-semibold text-sm mb-4 text-center">Process Tree (UNIX)</h3>
          <div className="flex flex-col items-center gap-2">
            <div className="flow-node border-primary bg-primary/10 px-5 py-2 font-bold text-sm">init (PID 1)</div>
            <ArrowDown className="h-4 w-4 text-muted-foreground" />
            <div className="flex gap-8">
              {[
                { name: "login", children: ["bash", "ssh"] },
                { name: "systemd", children: ["cron", "nginx"] },
              ].map(branch => (
                <div key={branch.name} className="flex flex-col items-center gap-2">
                  <div className="flow-node border-accent bg-accent/10 px-4 py-1.5 font-semibold text-xs">{branch.name}</div>
                  <ArrowDown className="h-3 w-3 text-muted-foreground" />
                  <div className="flex gap-3">
                    {branch.children.map(c => (
                      <div key={c} className="flow-node border-success bg-success/10 px-3 py-1 text-xs font-medium">{c}</div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <p className="text-xs text-muted-foreground text-center mt-4">Every process (except init) has exactly one parent. Processes form a tree hierarchy.</p>
        </div>
      </div>

      {/* ════════ Why Create a Child Process? ════════ */}
      <div className="sim-card space-y-4">
        <button onClick={() => toggle("why")} className="flex items-center justify-between w-full text-left">
          <h2 className="text-xl font-bold">Why Create a Child Process?</h2>
          {expandedSection === "why" ? <ChevronUp className="h-5 w-5 text-muted-foreground" /> : <ChevronDown className="h-5 w-5 text-muted-foreground" />}
        </button>
        <AnimatePresence>
          {(expandedSection === "why" || expandedSection === null) && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                {[
                  { title: "Parallel Execution", desc: "Break a task into subtasks that run concurrently on multiple cores for faster completion.", icon: "⚡" },
                  { title: "Isolation & Protection", desc: "Child runs in its own address space — a crash in child doesn't kill the parent.", icon: "🛡️" },
                  { title: "Running a New Program", desc: "Use fork() + exec() to replace child's memory image with a completely different program.", icon: "🔄" },
                  { title: "Server Request Handling", desc: "Web servers fork a child for each request so the parent can keep listening for new connections.", icon: "🌐" },
                ].map(r => (
                  <div key={r.title} className="concept-card flex gap-3 items-start">
                    <span className="text-2xl">{r.icon}</span>
                    <div>
                      <h4 className="font-bold text-sm">{r.title}</h4>
                      <p className="text-xs text-muted-foreground mt-1">{r.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ════════ How to Create a Process (fork() simulation) ════════ */}
      <div className="sim-card space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">How to Create a Process — fork() Simulator</h2>
          <Button size="sm" onClick={animateFork}><Play className="h-3 w-3 mr-1" />Simulate</Button>
        </div>

        {/* Code snippet */}
        <div className="bg-muted/50 border border-border rounded-lg p-4 font-mono text-xs leading-relaxed">
          <div className="text-muted-foreground">// UNIX process creation</div>
          <div><span className="text-primary">pid_t</span> pid = <span className="text-accent">fork</span>();</div>
          <div className="mt-1"><span className="text-primary">if</span> (pid == <span className="text-warning">0</span>) {"{"}</div>
          <div className="pl-4 text-success">// Child process code</div>
          <div className="pl-4"><span className="text-accent">exec</span>(<span className="text-warning">"/bin/ls"</span>);</div>
          <div>{"}"} <span className="text-primary">else</span> {"{"}</div>
          <div className="pl-4 text-success">// Parent process code</div>
          <div className="pl-4"><span className="text-accent">wait</span>(<span className="text-warning">NULL</span>);</div>
          <div>{"}"}</div>
        </div>

        {/* Visual simulation */}
        <div className="border border-border rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">Step {forkStep + 1}/{forkSteps.length}: {forkSteps[forkStep].label}</span>
          </div>
          <div className="flex items-center justify-center gap-8">
            <motion.div
              animate={{ scale: 1.05 }}
              className="flow-node border-primary bg-primary/10 px-6 py-4 text-center min-w-[120px]"
            >
              <div className="font-bold text-sm">Parent</div>
              <div className="text-xs text-muted-foreground mt-1">{forkSteps[forkStep].parent}</div>
              <div className="text-[10px] font-mono text-primary mt-1">PID: 100</div>
            </motion.div>

            {forkSteps[forkStep].child && (
              <>
                <div className="flex flex-col items-center">
                  <Copy className="h-4 w-4 text-muted-foreground" />
                  <span className="text-[10px] text-muted-foreground">fork()</span>
                </div>
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1.05 }}
                  className="flow-node border-accent bg-accent/10 px-6 py-4 text-center min-w-[120px]"
                >
                  <div className="font-bold text-sm">Child</div>
                  <div className="text-xs text-muted-foreground mt-1">{forkSteps[forkStep].child}</div>
                  <div className="text-[10px] font-mono text-accent mt-1">PID: 101</div>
                </motion.div>
              </>
            )}
          </div>
          <p className="text-sm text-muted-foreground text-center">{forkSteps[forkStep].desc}</p>
        </div>
      </div>

      {/* ════════ Resource Allocation for Child ════════ */}
      <div className="sim-card space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <HardDrive className="h-5 w-5 text-primary" /> How the Child Gets Its Resources
        </h2>
        <p className="text-sm text-muted-foreground">The OS can allocate resources to a child process in different ways:</p>

        <div className="border border-border rounded-lg overflow-hidden">
          {[
            {
              method: "Inherit from Parent",
              desc: "Child gets a copy of parent's open files, memory mappings, and environment variables.",
              detail: "Default behavior of fork() — child is an almost exact copy of the parent.",
              color: "border-l-4 border-l-primary",
            },
            {
              method: "Subset of Parent's Resources",
              desc: "Parent may restrict which resources the child can use to prevent overloading.",
              detail: "E.g., parent shares only specific file descriptors or limits CPU time.",
              color: "border-l-4 border-l-warning",
            },
            {
              method: "Obtain from OS Directly",
              desc: "Child requests resources independently from the operating system.",
              detail: "After exec(), child has a fresh address space and can open its own files.",
              color: "border-l-4 border-l-accent",
            },
          ].map(r => (
            <div key={r.method} className={`p-4 border-b last:border-b-0 ${r.color}`}>
              <h4 className="font-bold text-sm">{r.method}</h4>
              <p className="text-xs text-muted-foreground mt-1">{r.desc}</p>
              <p className="text-xs text-muted-foreground/70 mt-1 italic">{r.detail}</p>
            </div>
          ))}
        </div>

        {/* Resource flow diagram */}
        <div className="flex items-center justify-center gap-3 py-3">
          <div className="flow-node border-primary bg-primary/10 px-4 py-2 text-xs font-bold">Parent PCB</div>
          <div className="flex flex-col items-center">
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
            <span className="text-[10px] text-muted-foreground">copy / share</span>
          </div>
          <div className="border border-border rounded-lg p-3 space-y-1">
            {["File Descriptors", "Memory Map", "Env Variables", "Signal Handlers"].map(r => (
              <div key={r} className="text-[10px] bg-muted/50 rounded px-2 py-0.5 font-mono">{r}</div>
            ))}
          </div>
          <div className="flex flex-col items-center">
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
            <span className="text-[10px] text-muted-foreground">inherited</span>
          </div>
          <div className="flow-node border-accent bg-accent/10 px-4 py-2 text-xs font-bold">Child PCB</div>
        </div>
      </div>

      {/* ════════ Execution Possibilities for Parent ════════ */}
      <div className="sim-card space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Cpu className="h-5 w-5 text-primary" /> Execution Possibilities for Parent
        </h2>
        <p className="text-sm text-muted-foreground">After creating a child, the parent has two choices:</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Option 1: Concurrent */}
          <div className="border border-border rounded-lg p-4 space-y-3">
            <h3 className="font-bold text-sm text-success">Option 1: Execute Concurrently</h3>
            <p className="text-xs text-muted-foreground">Parent and child run simultaneously. Parent does NOT call wait().</p>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono w-10 text-muted-foreground">t=0</span>
                <div className="flex gap-1 flex-1">
                  <div className="h-5 bg-primary/20 border border-primary rounded flex-1 flex items-center justify-center text-[10px] font-bold">Parent</div>
                  <div className="h-5 bg-accent/20 border border-accent rounded flex-1 flex items-center justify-center text-[10px] font-bold">Child</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono w-10 text-muted-foreground">t=1</span>
                <div className="flex gap-1 flex-1">
                  <div className="h-5 bg-primary/20 border border-primary rounded flex-1 flex items-center justify-center text-[10px] font-bold">Parent</div>
                  <div className="h-5 bg-accent/20 border border-accent rounded flex-1 flex items-center justify-center text-[10px] font-bold">Child</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono w-10 text-muted-foreground">t=2</span>
                <div className="flex gap-1 flex-1">
                  <div className="h-5 bg-primary/20 border border-primary rounded flex-1 flex items-center justify-center text-[10px] font-bold">Parent</div>
                  <div className="h-5 bg-muted/30 border border-border rounded flex-1 flex items-center justify-center text-[10px] text-muted-foreground">Child done</div>
                </div>
              </div>
            </div>
            <p className="text-[10px] text-muted-foreground italic">Used in: Web servers, background daemons</p>
          </div>

          {/* Option 2: Wait */}
          <div className="border border-border rounded-lg p-4 space-y-3">
            <h3 className="font-bold text-sm text-warning">Option 2: Wait for Child</h3>
            <p className="text-xs text-muted-foreground">Parent blocks using wait() until child terminates.</p>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono w-10 text-muted-foreground">t=0</span>
                <div className="flex gap-1 flex-1">
                  <div className="h-5 bg-muted/30 border border-border rounded flex-1 flex items-center justify-center text-[10px] text-muted-foreground">Parent (wait)</div>
                  <div className="h-5 bg-accent/20 border border-accent rounded flex-1 flex items-center justify-center text-[10px] font-bold">Child</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono w-10 text-muted-foreground">t=1</span>
                <div className="flex gap-1 flex-1">
                  <div className="h-5 bg-muted/30 border border-border rounded flex-1 flex items-center justify-center text-[10px] text-muted-foreground">Parent (wait)</div>
                  <div className="h-5 bg-accent/20 border border-accent rounded flex-1 flex items-center justify-center text-[10px] font-bold">Child</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono w-10 text-muted-foreground">t=2</span>
                <div className="flex gap-1 flex-1">
                  <div className="h-5 bg-primary/20 border border-primary rounded flex-1 flex items-center justify-center text-[10px] font-bold">Parent resumes</div>
                  <div className="h-5 bg-muted/30 border border-border rounded flex-1 flex items-center justify-center text-[10px] text-muted-foreground">Child done</div>
                </div>
              </div>
            </div>
            <p className="text-[10px] text-muted-foreground italic">Used in: Shell (bash waits for commands)</p>
          </div>
        </div>
      </div>

      {/* ════════ Address Space of Child Process ════════ */}
      <div className="sim-card space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Server className="h-5 w-5 text-primary" /> Address Space of Child Process
        </h2>
        <p className="text-sm text-muted-foreground">After fork(), the child's address space depends on what happens next:</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Scenario 1: Duplicate */}
          <div className="border border-border rounded-lg p-4 space-y-3">
            <h3 className="font-bold text-sm text-primary">Scenario 1: Duplicate (fork only)</h3>
            <p className="text-xs text-muted-foreground">Child gets an exact copy of parent's address space. Both have same code, data, heap, stack — but in separate memory.</p>
            <div className="flex gap-3 justify-center">
              {["Parent", "Child"].map(label => (
                <div key={label} className="border border-border rounded overflow-hidden w-24">
                  <div className={`text-[10px] font-bold text-center py-1 ${label === "Parent" ? "bg-primary/10" : "bg-accent/10"}`}>{label}</div>
                  {["Stack", "Heap", "Data", "Text"].map(s => (
                    <div key={s} className="text-[9px] text-center py-0.5 border-t border-border">{s}</div>
                  ))}
                </div>
              ))}
            </div>
            <p className="text-[10px] text-center text-muted-foreground">Identical contents, separate address spaces</p>
          </div>

          {/* Scenario 2: exec() replaces */}
          <div className="border border-border rounded-lg p-4 space-y-3">
            <h3 className="font-bold text-sm text-accent">Scenario 2: Replace (fork + exec)</h3>
            <p className="text-xs text-muted-foreground">Child calls exec() which replaces its entire address space with a new program.</p>
            <div className="flex gap-3 items-center justify-center">
              <div className="border border-border rounded overflow-hidden w-24">
                <div className="text-[10px] font-bold text-center py-1 bg-accent/10">Child (before)</div>
                {["Stack", "Heap", "Data", "Text"].map(s => (
                  <div key={s} className="text-[9px] text-center py-0.5 border-t border-border text-muted-foreground line-through">{s}</div>
                ))}
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
              <div className="border border-border rounded overflow-hidden w-24">
                <div className="text-[10px] font-bold text-center py-1 bg-success/10">Child (after)</div>
                {["New Stack", "New Heap", "New Data", "New Text"].map(s => (
                  <div key={s} className="text-[9px] text-center py-0.5 border-t border-border text-success">{s}</div>
                ))}
              </div>
            </div>
            <p className="text-[10px] text-center text-muted-foreground">exec() loads entirely new program image</p>
          </div>
        </div>

        {/* Copy-on-Write note */}
        <div className="bg-muted/30 border border-border rounded-lg p-4">
          <h4 className="font-bold text-sm flex items-center gap-2">💡 Copy-on-Write (COW) Optimization</h4>
          <p className="text-xs text-muted-foreground mt-2">
            Modern OS doesn't actually copy the entire address space on fork(). Instead, parent and child <strong>share the same physical pages</strong> marked as read-only. A page is duplicated only when one process tries to <strong>write</strong> to it. This makes fork() nearly instant, even for processes with large memory.
          </p>
          <div className="flex items-center justify-center gap-4 mt-3">
            <div className="flow-node border-primary bg-primary/10 px-3 py-1 text-[10px] font-bold">Parent Page Table</div>
            <div className="flex flex-col items-center">
              <span className="text-[10px] text-muted-foreground">shared (read-only)</span>
              <div className="flex gap-1">
                <ArrowRight className="h-3 w-3 text-muted-foreground" />
              </div>
            </div>
            <div className="flow-node border-warning bg-warning/10 px-3 py-1 text-[10px] font-bold">Physical Pages</div>
            <div className="flex flex-col items-center">
              <span className="text-[10px] text-muted-foreground">shared (read-only)</span>
              <div className="flex gap-1">
                <ArrowRight className="h-3 w-3 text-muted-foreground rotate-180" />
              </div>
            </div>
            <div className="flow-node border-accent bg-accent/10 px-3 py-1 text-[10px] font-bold">Child Page Table</div>
          </div>
        </div>
      </div>
    </div>
  );
}
