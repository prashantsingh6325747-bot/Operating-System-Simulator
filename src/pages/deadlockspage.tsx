import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Check, X, Play, RotateCcw, Shield, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const conditions = [
  { name: "Mutual Exclusion", desc: "At least one resource must be held in a non-shareable mode. Only one process can use the resource at a time.", prevention: "Make resources shareable (e.g., read-only files). Not always possible for printers, etc." },
  { name: "Hold and Wait", desc: "A process holds at least one resource while waiting to acquire additional resources held by other processes.", prevention: "Require processes to request all resources at once before execution, or release all before requesting new." },
  { name: "No Preemption", desc: "Resources cannot be forcibly taken from a process — they must be released voluntarily.", prevention: "If a process requests a resource it can't get, force it to release all held resources and re-request." },
  { name: "Circular Wait", desc: "A circular chain of processes, each waiting for a resource held by the next process in the chain.", prevention: "Impose a total ordering on resource types and require processes to request resources in increasing order." },
];

const solutions = [
  { name: "Deadlock Prevention", desc: "Ensure at least one of the four necessary conditions cannot hold. Restricts how requests are made.", approach: "Negate one condition: e.g., require all resources upfront (no hold-and-wait), or impose ordering (no circular wait).", color: "primary" },
  { name: "Deadlock Avoidance", desc: "Use algorithms like Banker's Algorithm to dynamically check if granting a request keeps the system in a safe state.", approach: "Before allocating, simulate the allocation. If the resulting state is safe, proceed. Otherwise, make the process wait.", color: "accent" },
  { name: "Deadlock Detection & Recovery", desc: "Allow deadlocks to occur, then detect them using a wait-for graph or resource allocation graph, and recover.", approach: "Recovery options: Process termination (abort one or all), Resource preemption (take resources from a process).", color: "warning" },
  { name: "Deadlock Ignorance", desc: "Ostrich Algorithm — pretend deadlocks don't happen. Used by most general-purpose OS (Windows, Linux, UNIX).", approach: "If deadlocks are rare and the cost of prevention/avoidance is high, just let users restart. Pragmatic approach.", color: "muted-foreground" },
];

// Banker's Algorithm
interface BankersState {
  n: number;
  m: number;
  allocation: number[][];
  max: number[][];
  available: number[];
}

const defaultBankers: BankersState = {
  n: 5, m: 3,
  allocation: [[0,1,0],[2,0,0],[3,0,2],[2,1,1],[0,0,2]],
  max: [[7,5,3],[3,2,2],[9,0,2],[2,2,2],[4,3,3]],
  available: [3,3,2],
};

function runSafetyAlgo(state: BankersState): { safe: boolean; sequence: number[]; steps: string[] } {
  const { n, m, allocation, max, available } = state;
  const need = allocation.map((a, i) => a.map((v, j) => max[i][j] - v));
  const work = [...available];
  const finish = Array(n).fill(false);
  const sequence: number[] = [];
  const steps: string[] = [];

  steps.push(`Initial Work = [${work.join(", ")}]`);
  steps.push(`Need matrix computed: Max - Allocation`);

  let found = true;
  while (found) {
    found = false;
    for (let i = 0; i < n; i++) {
      if (!finish[i] && need[i].every((v, j) => v <= work[j])) {
        steps.push(`P${i}: Need [${need[i].join(",")}] ≤ Work [${work.join(",")}] ✓ → Execute & release`);
        for (let j = 0; j < m; j++) work[j] += allocation[i][j];
        steps.push(`  Work becomes [${work.join(", ")}]`);
        finish[i] = true;
        sequence.push(i);
        found = true;
      }
    }
  }

  const safe = finish.every(Boolean);
  if (safe) steps.push(`✅ Safe sequence found: <${sequence.map(i => `P${i}`).join(", ")}>`);
  else steps.push(`❌ No safe sequence exists — UNSAFE state!`);

  return { safe, sequence, steps };
}

function runResourceRequest(state: BankersState, pid: number, request: number[]): { granted: boolean; steps: string[]; newState?: BankersState } {
  const { n, m, allocation, max, available } = state;
  const need = allocation.map((a, i) => a.map((v, j) => max[i][j] - v));
  const steps: string[] = [];

  steps.push(`P${pid} requests [${request.join(", ")}]`);

  // Check request <= need
  if (!request.every((v, j) => v <= need[pid][j])) {
    steps.push(`❌ Request [${request.join(",")}] > Need [${need[pid].join(",")}] — ERROR: exceeded max claim`);
    return { granted: false, steps };
  }
  steps.push(`✓ Request [${request.join(",")}] ≤ Need [${need[pid].join(",")}]`);

  // Check request <= available
  if (!request.every((v, j) => v <= available[j])) {
    steps.push(`❌ Request [${request.join(",")}] > Available [${available.join(",")}] — P${pid} must wait`);
    return { granted: false, steps };
  }
  steps.push(`✓ Request [${request.join(",")}] ≤ Available [${available.join(",")}]`);

  // Pretend allocation
  const newAvail = available.map((v, j) => v - request[j]);
  const newAlloc = allocation.map((a, i) => i === pid ? a.map((v, j) => v + request[j]) : [...a]);
  steps.push(`Pretend allocate: Available=[${newAvail.join(",")}], Alloc[P${pid}]=[${newAlloc[pid].join(",")}]`);

  const tempState: BankersState = { n, m, allocation: newAlloc, max, available: newAvail };
  const safety = runSafetyAlgo(tempState);

  if (safety.safe) {
    steps.push(`✅ Resulting state is safe → Grant request`);
    return { granted: true, steps, newState: tempState };
  } else {
    steps.push(`❌ Resulting state is UNSAFE → Deny request, P${pid} must wait`);
    return { granted: false, steps };
  }
}

export default function DeadlocksPage() {
  const [bankers, setBankers] = useState<BankersState>(JSON.parse(JSON.stringify(defaultBankers)));
  const [bankersResult, setBankersResult] = useState<{ safe: boolean; sequence: number[]; steps: string[] } | null>(null);
  const [requestResult, setRequestResult] = useState<{ granted: boolean; steps: string[] } | null>(null);
  const [reqPid, setReqPid] = useState(1);
  const [reqVals, setReqVals] = useState([1, 0, 2]);
  const [activeTab, setActiveTab] = useState<"safety" | "request">("safety");

  const need = bankers.allocation.map((a, i) => a.map((v, j) => bankers.max[i][j] - v));

  const updateAlloc = (i: number, j: number, val: string) => {
    const num = Math.max(0, parseInt(val) || 0);
    setBankers(prev => {
      const newAlloc = prev.allocation.map(r => [...r]);
      newAlloc[i][j] = num;
      return { ...prev, allocation: newAlloc };
    });
    setBankersResult(null);
    setRequestResult(null);
  };

  const updateMax = (i: number, j: number, val: string) => {
    const num = Math.max(0, parseInt(val) || 0);
    setBankers(prev => {
      const newMax = prev.max.map(r => [...r]);
      newMax[i][j] = num;
      return { ...prev, max: newMax };
    });
    setBankersResult(null);
    setRequestResult(null);
  };

  const updateAvailable = (j: number, val: string) => {
    const num = Math.max(0, parseInt(val) || 0);
    setBankers(prev => {
      const newAvail = [...prev.available];
      newAvail[j] = num;
      return { ...prev, available: newAvail };
    });
    setBankersResult(null);
    setRequestResult(null);
  };

  const updateReqVal = (j: number, val: string) => {
    const num = Math.max(0, parseInt(val) || 0);
    setReqVals(prev => { const n = [...prev]; n[j] = num; return n; });
    setRequestResult(null);
  };

  const resetBankers = () => {
    setBankers(JSON.parse(JSON.stringify(defaultBankers)));
    setReqPid(1);
    setReqVals([1, 0, 2]);
    setBankersResult(null);
    setRequestResult(null);
  };

  return (
    <div className="section-container space-y-12">
      <div>
        <h1 className="text-3xl font-bold">Deadlocks</h1>
        <p className="text-muted-foreground mt-2">A deadlock is a situation where processes are permanently blocked, each waiting for a resource held by another.</p>
      </div>

      {/* What is Deadlock */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold">What is a Deadlock?</h2>
        <div className="sim-card">
          <p className="text-sm text-muted-foreground leading-relaxed">
            A set of processes is in a deadlock state when <strong className="text-foreground">every process in the set is waiting for an event that can only be caused by another process in the set</strong>. Since all processes are waiting, none can proceed to trigger the event needed by another — they are stuck forever.
          </p>
        </div>
      </section>

      {/* Circular Wait Visualization */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="sim-card flex flex-col items-center gap-4">
        <h2 className="text-lg font-bold">Circular Wait Visualization</h2>
        <div className="relative w-56 h-56">
          {["P1", "P2", "P3", "P4"].map((p, i) => {
            const angle = (i * 90 - 45) * (Math.PI / 180);
            const x = 96 + 80 * Math.cos(angle);
            const y = 96 + 80 * Math.sin(angle);
            return (
              <motion.div
                key={p}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: i * 0.15 }}
                className="absolute flow-node border-destructive bg-destructive/10 w-14 text-xs font-bold"
                style={{ left: x, top: y, transform: "translate(-50%, -50%)" }}
              >
                {p}
              </motion.div>
            );
          })}
          {/* Arrows between processes */}
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 192 192">
            {[0, 1, 2, 3].map((i) => {
              const a1 = (i * 90 - 45) * (Math.PI / 180);
              const a2 = ((i + 1) % 4 * 90 - 45) * (Math.PI / 180);
              const x1 = 96 + 55 * Math.cos(a1);
              const y1 = 96 + 55 * Math.sin(a1);
              const x2 = 96 + 55 * Math.cos(a2);
              const y2 = 96 + 55 * Math.sin(a2);
              return (
                <motion.line
                  key={i}
                  x1={x1} y1={y1} x2={x2} y2={y2}
                  stroke="hsl(var(--destructive))"
                  strokeWidth="1.5"
                  strokeDasharray="4,2"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: 0.5 + i * 0.2, duration: 0.5 }}
                />
              );
            })}
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <AlertTriangle className="h-8 w-8 text-destructive animate-pulse" />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">P1→P2→P3→P4→P1: Each process waits for a resource held by the next → Deadlock!</p>
      </motion.div>

      {/* Necessary Conditions */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold">Necessary Conditions (All 4 must hold simultaneously)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {conditions.map((c, i) => (
            <motion.div key={c.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="concept-card space-y-2">
              <h3 className="font-semibold text-destructive">{i + 1}. {c.name}</h3>
              <p className="text-sm text-muted-foreground">{c.desc}</p>
              <div className="text-xs bg-success/5 border border-success/20 rounded p-2">
                <span className="font-bold text-success">Prevention: </span>
                <span className="text-muted-foreground">{c.prevention}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Resource Allocation Graph */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold">Resource Allocation Graph (RAG)</h2>
        <div className="sim-card space-y-4">
          <p className="text-sm text-muted-foreground">
            A directed graph where <strong className="text-foreground">circles = processes</strong> and <strong className="text-foreground">rectangles = resources</strong> (with dots for instances).
            <strong className="text-foreground"> Request edge</strong> (P→R): process wants resource.
            <strong className="text-foreground"> Assignment edge</strong> (R→P): resource allocated to process.
          </p>

          {/* RAG Diagram */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* No deadlock RAG */}
            <div className="flex flex-col items-center gap-3">
              <h4 className="text-sm font-bold text-success">No Deadlock (No Cycle)</h4>
              <div className="relative bg-muted/20 rounded-lg p-6 w-full h-48">
                <div className="absolute left-8 top-6 w-12 h-12 rounded-full border-2 border-primary bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">P1</div>
                <div className="absolute left-8 bottom-6 w-12 h-12 rounded-full border-2 border-primary bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">P2</div>
                <div className="absolute right-8 top-10 w-14 h-10 rounded border-2 border-accent bg-accent/10 flex items-center justify-center text-xs font-bold text-accent">R1 •</div>
                <div className="absolute right-8 bottom-10 w-14 h-10 rounded border-2 border-accent bg-accent/10 flex items-center justify-center text-xs font-bold text-accent">R2 •</div>
                <svg className="absolute inset-0 w-full h-full" viewBox="0 0 280 192">
                  <defs><marker id="arrow-g" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6" fill="hsl(var(--success))" /></marker></defs>
                  <line x1="70" y1="35" x2="190" y2="50" stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" markerEnd="url(#arrow-g)" strokeDasharray="4,2" />
                  <line x1="200" y1="135" x2="70" y2="155" stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" markerEnd="url(#arrow-g)" />
                </svg>
              </div>
              <p className="text-[10px] text-muted-foreground text-center">P1 requests R1, R2 assigned to P2. No cycle → No deadlock.</p>
            </div>

            {/* Deadlock RAG */}
            <div className="flex flex-col items-center gap-3">
              <h4 className="text-sm font-bold text-destructive">Deadlock (Cycle Exists)</h4>
              <div className="relative bg-muted/20 rounded-lg p-6 w-full h-48">
                <div className="absolute left-8 top-6 w-12 h-12 rounded-full border-2 border-primary bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">P1</div>
                <div className="absolute left-8 bottom-6 w-12 h-12 rounded-full border-2 border-primary bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">P2</div>
                <div className="absolute right-8 top-10 w-14 h-10 rounded border-2 border-destructive bg-destructive/10 flex items-center justify-center text-xs font-bold text-destructive">R1 •</div>
                <div className="absolute right-8 bottom-10 w-14 h-10 rounded border-2 border-destructive bg-destructive/10 flex items-center justify-center text-xs font-bold text-destructive">R2 •</div>
                <svg className="absolute inset-0 w-full h-full" viewBox="0 0 280 192">
                  <defs><marker id="arrow-r" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6" fill="hsl(var(--destructive))" /></marker></defs>
                  <line x1="70" y1="35" x2="190" y2="50" stroke="hsl(var(--destructive))" strokeWidth="1.5" markerEnd="url(#arrow-r)" strokeDasharray="4,2" />
                  <line x1="200" y1="55" x2="70" y2="150" stroke="hsl(var(--destructive))" strokeWidth="1.5" markerEnd="url(#arrow-r)" />
                  <line x1="70" y1="155" x2="190" y2="135" stroke="hsl(var(--destructive))" strokeWidth="1.5" markerEnd="url(#arrow-r)" strokeDasharray="4,2" />
                  <line x1="200" y1="140" x2="70" y2="40" stroke="hsl(var(--destructive))" strokeWidth="1.5" markerEnd="url(#arrow-r)" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <AlertTriangle className="h-5 w-5 text-destructive animate-pulse" />
                </div>
              </div>
              <p className="text-[10px] text-muted-foreground text-center">P1→R1→P2→R2→P1: Cycle with single instances → Deadlock!</p>
            </div>
          </div>

          <div className="bg-muted/30 rounded-lg p-3 text-xs text-muted-foreground space-y-1">
            <p><strong className="text-foreground">Key Insight:</strong></p>
            <p>• If each resource type has <strong>one instance</strong>: Cycle ↔ Deadlock (cycle is necessary AND sufficient).</p>
            <p>• If resource types have <strong>multiple instances</strong>: Cycle is necessary but NOT sufficient for deadlock.</p>
          </div>
        </div>
      </section>

      {/* Handling Deadlocks */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold">Handling Deadlocks</h2>
        <div className="space-y-4">
          {solutions.map((s, i) => (
            <motion.div key={s.name} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }} className="sim-card">
              <div className="flex items-center gap-2 mb-2">
                <Shield className={`h-4 w-4 text-${s.color}`} />
                <h3 className="font-bold">{s.name}</h3>
              </div>
              <p className="text-sm text-muted-foreground">{s.desc}</p>
              <div className="mt-2 bg-muted/20 rounded p-2 text-xs text-muted-foreground">
                <strong className="text-foreground">Approach: </strong>{s.approach}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Banker's Algorithm */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          Banker's Algorithm (Deadlock Avoidance)
        </h2>
        <div className="sim-card space-y-4">
          <p className="text-sm text-muted-foreground">
            The Banker's Algorithm determines if a resource allocation will leave the system in a <strong className="text-foreground">safe state</strong>. A state is safe if the system can find a sequence in which every process can finish.
          </p>

          {/* Data structures */}
          <div className="bg-muted/20 rounded-lg p-4 mb-4">
            <h4 className="text-sm font-bold mb-2">Data Structures</h4>
            <div className="text-sm text-muted-foreground space-y-1">
              <p><strong className="text-foreground">Available[m]</strong>: # of available instances of each resource type</p>
              <p><strong className="text-foreground">Max[n][m]</strong>: Max demand of each process</p>
              <p><strong className="text-foreground">Allocation[n][m]</strong>: Currently allocated to each process</p>
              <p><strong className="text-foreground">Need[n][m]</strong>: Remaining need = Max − Allocation</p>
            </div>
          </div>

          {/* Example System — Large Clear Table */}
          <div className="bg-muted/10 border border-border rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h4 className="text-base font-bold">Example System — 5 Processes, 3 Resources (A, B, C)</h4>
              <Button size="sm" variant="outline" onClick={resetBankers}>
                <RotateCcw className="h-3 w-3 mr-1" />Reset to Default
              </Button>
            </div>

            {/* Available */}
            <div className="flex items-center gap-4 flex-wrap">
              <span className="text-sm font-bold w-20">Available</span>
              {["A", "B", "C"].map((r, j) => (
                <div key={j} className="flex flex-col items-center gap-1">
                  <span className="text-xs font-semibold text-muted-foreground">{r}</span>
                  <input type="number" min={0} value={bankers.available[j]}
                    onChange={e => updateAvailable(j, e.target.value)}
                    className="w-16 h-10 rounded-lg border-2 border-primary/30 bg-background text-center text-base font-mono font-bold focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
                  />
                </div>
              ))}
            </div>

            {/* Main Table */}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="p-2 text-sm font-bold text-foreground border-b-2 border-border" rowSpan={2}>Process</th>
                    <th className="p-2 text-sm font-bold text-center border-b border-primary/30 bg-primary/5 rounded-t" colSpan={3}>Allocation</th>
                    <th className="w-2" rowSpan={2}></th>
                    <th className="p-2 text-sm font-bold text-center border-b border-accent/30 bg-accent/5 rounded-t" colSpan={3}>Max</th>
                    <th className="w-2" rowSpan={2}></th>
                    <th className="p-2 text-sm font-bold text-center border-b border-muted-foreground/30 bg-muted/30 rounded-t" colSpan={3}>Need (auto)</th>
                  </tr>
                  <tr>
                    {["A", "B", "C"].map(r => <th key={`a${r}`} className="p-1 text-xs font-semibold text-primary text-center bg-primary/5">{r}</th>)}
                    {["A", "B", "C"].map(r => <th key={`m${r}`} className="p-1 text-xs font-semibold text-accent-foreground text-center bg-accent/5">{r}</th>)}
                    {["A", "B", "C"].map(r => <th key={`n${r}`} className="p-1 text-xs font-semibold text-muted-foreground text-center bg-muted/30">{r}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {bankers.allocation.map((a, i) => (
                    <tr key={i} className="border-b border-border/30 hover:bg-muted/20 transition-colors">
                      <td className="p-2 text-sm font-bold text-foreground text-center">P{i}</td>
                      {a.map((v, j) => (
                        <td key={`a${j}`} className="p-1 text-center bg-primary/5">
                          <input type="number" min={0} value={v}
                            onChange={e => updateAlloc(i, j, e.target.value)}
                            className="w-14 h-9 rounded-md border border-primary/20 bg-background text-center text-sm font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
                          />
                        </td>
                      ))}
                      <td className="w-2"></td>
                      {bankers.max[i].map((v, j) => (
                        <td key={`m${j}`} className="p-1 text-center bg-accent/5">
                          <input type="number" min={0} value={v}
                            onChange={e => updateMax(i, j, e.target.value)}
                            className="w-14 h-9 rounded-md border border-accent/20 bg-background text-center text-sm font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
                          />
                        </td>
                      ))}
                      <td className="w-2"></td>
                      {need[i].map((v, j) => (
                        <td key={`n${j}`} className={`p-1 text-center text-sm font-mono font-bold bg-muted/30 ${v < 0 ? "text-destructive" : "text-foreground"}`}>
                          {v}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-muted-foreground italic">✏️ Click any Allocation or Max value to edit. Need = Max − Allocation (auto-computed). <span className="text-destructive font-semibold">Red Need values</span> indicate Max &lt; Allocation (invalid).</p>
          </div>

          {/* Tabs */}
          <div className="flex gap-2">
            <button
              onClick={() => { setActiveTab("safety"); setRequestResult(null); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${activeTab === "safety" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
            >
              Safety Algorithm
            </button>
            <button
              onClick={() => { setActiveTab("request"); setBankersResult(null); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${activeTab === "request" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
            >
              Resource-Request Algorithm
            </button>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === "safety" && (
              <motion.div key="safety" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                <div className="bg-muted/20 rounded-lg p-3 text-xs text-muted-foreground space-y-1">
                  <p className="font-bold text-foreground">Safety Algorithm Steps:</p>
                  <p>1. Let Work = Available, Finish[i] = false for all i</p>
                  <p>2. Find process i where Finish[i] = false AND Need[i] ≤ Work</p>
                  <p>3. Work = Work + Allocation[i], Finish[i] = true → go to step 2</p>
                  <p>4. If all Finish[i] = true → system is in SAFE state</p>
                </div>

                <Button size="sm" onClick={() => setBankersResult(runSafetyAlgo(bankers))}>
                  <Play className="h-3 w-3 mr-1" />Run Safety Algorithm
                </Button>

                {bankersResult && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-2">
                    <div className={`rounded-lg border p-3 ${bankersResult.safe ? "border-success/30 bg-success/5" : "border-destructive/30 bg-destructive/5"}`}>
                      <div className={`font-bold text-sm ${bankersResult.safe ? "text-success" : "text-destructive"}`}>
                        {bankersResult.safe ? "✅ System is in SAFE state" : "❌ System is UNSAFE"}
                      </div>
                      {bankersResult.safe && (
                        <div className="flex items-center gap-1 mt-1 flex-wrap">
                          <span className="text-xs text-muted-foreground">Safe Sequence:</span>
                          {bankersResult.sequence.map((p, i) => (
                            <span key={i} className="flex items-center gap-1">
                              <span className="text-xs font-bold bg-primary/20 text-primary px-1.5 py-0.5 rounded">P{p}</span>
                              {i < bankersResult.sequence.length - 1 && <ArrowRight className="h-3 w-3 text-muted-foreground" />}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="bg-muted/20 rounded-lg p-3 max-h-48 overflow-y-auto">
                      <div className="text-xs font-bold mb-1">Step-by-step trace:</div>
                      {bankersResult.steps.map((step, i) => (
                        <div key={i} className="text-[11px] text-muted-foreground font-mono py-0.5 border-b border-border/20">{step}</div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}

            {activeTab === "request" && (
              <motion.div key="request" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                <div className="bg-muted/20 rounded-lg p-3 text-xs text-muted-foreground space-y-1">
                  <p className="font-bold text-foreground">Resource-Request Algorithm Steps:</p>
                  <p>1. If Request[i] ≤ Need[i], go to step 2. Else, error (exceeded max claim).</p>
                  <p>2. If Request[i] ≤ Available, go to step 3. Else, P{reqPid} must wait.</p>
                  <p>3. Pretend to allocate: Available -= Request, Allocation[i] += Request, Need[i] -= Request</p>
                  <p>4. Run Safety Algorithm on new state. If safe → grant. Else → deny & restore old state.</p>
                </div>

                <div className="flex items-center gap-2 flex-wrap text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">Process:</span>
                  <select value={reqPid} onChange={e => { setReqPid(Number(e.target.value)); setRequestResult(null); }}
                    className="w-16 h-7 rounded border border-border bg-background text-center text-xs font-mono focus:outline-none focus:ring-1 focus:ring-ring">
                    {Array.from({ length: bankers.n }, (_, i) => (
                      <option key={i} value={i}>P{i}</option>
                    ))}
                  </select>
                  <span className="font-semibold text-foreground">Request:</span>
                  {reqVals.map((v, j) => (
                    <input key={j} type="number" min={0} value={v}
                      onChange={e => updateReqVal(j, e.target.value)}
                      className="w-12 h-7 rounded border border-border bg-background text-center text-xs font-mono focus:outline-none focus:ring-1 focus:ring-ring"
                    />
                  ))}
                </div>

                <Button size="sm" onClick={() => setRequestResult(runResourceRequest(bankers, reqPid, reqVals))}>
                  <Play className="h-3 w-3 mr-1" />Run Resource-Request
                </Button>

                {requestResult && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-2">
                    <div className={`rounded-lg border p-3 ${requestResult.granted ? "border-success/30 bg-success/5" : "border-destructive/30 bg-destructive/5"}`}>
                      <div className={`font-bold text-sm ${requestResult.granted ? "text-success" : "text-destructive"}`}>
                        {requestResult.granted ? "✅ Request GRANTED" : "❌ Request DENIED"}
                      </div>
                    </div>
                    <div className="bg-muted/20 rounded-lg p-3 max-h-48 overflow-y-auto">
                      <div className="text-xs font-bold mb-1">Step-by-step trace:</div>
                      {requestResult.steps.map((step, i) => (
                        <div key={i} className="text-[11px] text-muted-foreground font-mono py-0.5 border-b border-border/20">{step}</div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Safe vs Unsafe State */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold">Safe State vs Unsafe State vs Deadlock</h2>
        <div className="sim-card">
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center gap-4 flex-wrap justify-center">
              <div className="rounded-lg border-2 border-success bg-success/10 px-6 py-8 text-center w-40">
                <div className="font-bold text-success text-sm">Safe State</div>
                <div className="text-[10px] text-muted-foreground mt-1">A safe sequence exists. System can allocate resources to each process and avoid deadlock.</div>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
              <div className="rounded-lg border-2 border-warning bg-warning/10 px-6 py-8 text-center w-40">
                <div className="font-bold text-warning text-sm">Unsafe State</div>
                <div className="text-[10px] text-muted-foreground mt-1">No safe sequence guaranteed. May or may not lead to deadlock.</div>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
              <div className="rounded-lg border-2 border-destructive bg-destructive/10 px-6 py-8 text-center w-40">
                <div className="font-bold text-destructive text-sm">Deadlock</div>
                <div className="text-[10px] text-muted-foreground mt-1">All deadlocked states are unsafe, but not all unsafe states are deadlocked.</div>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Safe ⊃ Unsafe ⊃ Deadlock — The Banker's Algorithm ensures the system never enters an unsafe state.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
