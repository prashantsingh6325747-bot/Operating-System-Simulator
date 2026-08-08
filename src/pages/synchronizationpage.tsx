import { motion } from "framer-motion";
import { Lock, Unlock, AlertTriangle, ShieldCheck, Cpu, Zap } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const mechanisms = [
  { name: "Mutex", desc: "Mutual Exclusion lock. Only one process can hold the lock at a time. Others must wait.", type: "Binary" },
  { name: "Binary Semaphore", desc: "Similar to mutex. Value is 0 or 1. Used for signaling between processes.", type: "0/1" },
  { name: "Counting Semaphore", desc: "Can have value > 1. Controls access to a resource pool with multiple instances.", type: "0..N" },
  { name: "Monitor", desc: "High-level synchronization construct. Encapsulates shared data with procedures that ensure mutual exclusion.", type: "Object" },
];

const programSections = [
  { name: "Entry Section", desc: "Code that requests permission to enter the critical section. Implements synchronization logic (e.g., acquire lock).", color: "primary", icon: "🔑" },
  { name: "Critical Section", desc: "The code segment where the process accesses shared resources (shared variables, files, databases). Only ONE process may execute here at a time.", color: "destructive", icon: "⚠️" },
  { name: "Exit Section", desc: "Code that releases the lock or signals other processes that the critical section is now free.", color: "accent", icon: "🔓" },
  { name: "Remainder Section", desc: "The rest of the code that does not involve shared resources. Multiple processes can execute this concurrently.", color: "muted-foreground", icon: "📄" },
];

const csRules = [
  { name: "Mutual Exclusion", desc: "If process Pi is executing in its critical section, no other process can be executing in its critical section.", icon: "🔒" },
  { name: "Progress", desc: "If no process is executing in its critical section and some processes wish to enter, then only those processes NOT in their remainder section can participate in deciding who enters next — and this decision cannot be postponed indefinitely.", icon: "⏩" },
  { name: "Bounded Waiting", desc: "There exists a bound on the number of times other processes are allowed to enter their critical sections after a process has made a request to enter and before that request is granted.", icon: "⏱️" },
];

export default function SynchronizationPage() {
  const [locked, setLocked] = useState(false);
  const [semVal, setSemVal] = useState(1);
  const [raceStep, setRaceStep] = useState(0);
  const [petersonStep, setPetersonStep] = useState(0);

  const raceSteps = [
    { p1: "Read counter (5)", p2: "—", val: 5, desc: "P1 reads shared counter = 5" },
    { p1: "—", p2: "Read counter (5)", val: 5, desc: "P2 also reads counter = 5 (before P1 writes)" },
    { p1: "counter = 5 + 1 = 6", p2: "—", val: 6, desc: "P1 increments and writes 6" },
    { p1: "—", p2: "counter = 5 + 1 = 6", val: 6, desc: "P2 also writes 6 (should be 7!) — RACE CONDITION!" },
  ];

  const petersonSteps = [
    { desc: "Initial: flag[0]=false, flag[1]=false, turn=0", p0: "idle", p1: "idle" },
    { desc: "P0 wants to enter: flag[0]=true, turn=1", p0: "wants CS", p1: "idle" },
    { desc: "P0 checks: flag[1]==false → enters CS", p0: "IN CS ✅", p1: "idle" },
    { desc: "P1 wants to enter: flag[1]=true, turn=0", p0: "IN CS", p1: "waiting (flag[0] && turn==0)" },
    { desc: "P0 exits: flag[0]=false", p0: "exited", p1: "enters CS ✅" },
  ];

  return (
    <div className="section-container space-y-12">
      <div>
        <h1 className="text-3xl font-bold">Process Synchronization</h1>
        <p className="text-muted-foreground mt-2">Coordinating processes that access shared resources to avoid race conditions and ensure data consistency.</p>
      </div>

      {/* Program Structure */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold">Structure of a Process Program</h2>
        <p className="text-sm text-muted-foreground">Every process that accesses shared resources has its code divided into four logical sections:</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {programSections.map((s, i) => (
            <motion.div key={s.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className="concept-card space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-lg">{s.icon}</span>
                <h3 className="font-bold text-foreground">{s.name}</h3>
              </div>
              <p className="text-sm text-muted-foreground">{s.desc}</p>
            </motion.div>
          ))}
        </div>
        <div className="sim-card">
          <h3 className="text-sm font-bold mb-3">Program Flow</h3>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {["do {", "Entry Section", "→", "Critical Section", "→", "Exit Section", "→", "Remainder Section", "} while(true)"].map((s, i) => (
              <span key={i} className={`text-sm font-mono px-2 py-1 rounded ${
                s === "Critical Section" ? "bg-destructive/10 text-destructive font-bold border border-destructive/20" :
                s === "Entry Section" ? "bg-primary/10 text-primary font-bold border border-primary/20" :
                s === "Exit Section" ? "bg-accent/10 text-accent-foreground font-bold border border-accent/20" :
                s === "→" ? "text-muted-foreground" :
                "text-muted-foreground"
              }`}>{s}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Critical Section Problem */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold">The Critical Section Problem</h2>
        <div className="sim-card">
          <p className="text-sm text-muted-foreground leading-relaxed">
            The <strong className="text-foreground">Critical Section Problem</strong> is to design a protocol that processes use to cooperate. Each process must request permission to enter its critical section (entry section), execute the critical section, then release (exit section). The solution must satisfy three requirements:
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {csRules.map((r, i) => (
            <motion.div key={r.name} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.15 }}
              className="concept-card space-y-2 border-l-4 border-primary">
              <div className="flex items-center gap-2">
                <span className="text-lg">{r.icon}</span>
                <h3 className="font-bold text-sm">{r.name}</h3>
              </div>
              <p className="text-xs text-muted-foreground">{r.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Race Condition */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-destructive" /> Race Condition
        </h2>
        <div className="sim-card space-y-4">
          <p className="text-sm text-muted-foreground">
            A <strong className="text-foreground">race condition</strong> occurs when multiple processes access and manipulate shared data concurrently, and the final result depends on the <strong className="text-foreground">order of execution</strong> (which is non-deterministic). The outcome is unpredictable and may be incorrect.
          </p>
          <div className="bg-muted/20 rounded-lg p-4">
            <h4 className="text-sm font-bold mb-3">Example: Two processes incrementing a shared counter</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="p-2 text-left font-semibold">Step</th>
                    <th className="p-2 text-left font-semibold text-primary">Process P1</th>
                    <th className="p-2 text-left font-semibold text-accent-foreground">Process P2</th>
                    <th className="p-2 text-left font-semibold">Counter Value</th>
                  </tr>
                </thead>
                <tbody>
                  {raceSteps.map((s, i) => (
                    <tr key={i} className={`border-b border-border/30 transition-all ${i <= raceStep ? "opacity-100" : "opacity-20"} ${i === 3 && i <= raceStep ? "bg-destructive/10" : ""}`}>
                      <td className="p-2 font-mono text-xs">{i + 1}</td>
                      <td className="p-2 font-mono text-xs text-primary">{s.p1}</td>
                      <td className="p-2 font-mono text-xs text-accent-foreground">{s.p2}</td>
                      <td className="p-2 font-mono text-xs font-bold">{i <= raceStep ? s.val : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center gap-3 mt-3">
              <Button size="sm" variant="outline" onClick={() => setRaceStep(s => Math.min(3, s + 1))} disabled={raceStep >= 3}>Next Step</Button>
              <Button size="sm" variant="ghost" onClick={() => setRaceStep(0)}>Reset</Button>
              {raceStep >= 3 && (
                <span className="text-xs text-destructive font-bold animate-pulse">❌ Expected 7, got 6 — Data inconsistency!</span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Peterson's Solution */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-primary" /> Peterson's Solution
        </h2>
        <div className="sim-card space-y-4">
          <p className="text-sm text-muted-foreground">
            A classic <strong className="text-foreground">software-based solution</strong> for two processes (P0, P1). Uses two shared variables: <code className="bg-muted px-1 rounded text-xs">flag[2]</code> (indicates intent to enter CS) and <code className="bg-muted px-1 rounded text-xs">turn</code> (whose turn it is). Satisfies all three CS requirements.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-muted/20 rounded-lg p-4">
              <h4 className="text-xs font-bold mb-2 text-primary">Process Pi Code:</h4>
              <pre className="text-xs font-mono text-muted-foreground leading-relaxed">{`do {
  flag[i] = true;      // I want to enter
  turn = j;            // Give turn to other
  while (flag[j] && turn == j)
    ; // busy wait
  
  /* Critical Section */
  
  flag[i] = false;     // I'm leaving
  
  /* Remainder Section */
} while (true);`}</pre>
            </div>

            <div className="bg-muted/20 rounded-lg p-4 space-y-2">
              <h4 className="text-xs font-bold mb-2">Step-by-Step Simulation</h4>
              {petersonSteps.map((s, i) => (
                <div key={i} className={`text-xs p-2 rounded transition-all font-mono ${i <= petersonStep ? "opacity-100 bg-primary/5 border border-primary/20" : "opacity-20 bg-muted/10"}`}>
                  <span className="text-muted-foreground">{s.desc}</span>
                  <div className="flex gap-4 mt-1">
                    <span className="text-primary">P0: {s.p0}</span>
                    <span className="text-accent-foreground">P1: {s.p1}</span>
                  </div>
                </div>
              ))}
              <div className="flex gap-2 mt-2">
                <Button size="sm" variant="outline" onClick={() => setPetersonStep(s => Math.min(4, s + 1))} disabled={petersonStep >= 4}>Next</Button>
                <Button size="sm" variant="ghost" onClick={() => setPetersonStep(0)}>Reset</Button>
              </div>
            </div>
          </div>

          <div className="bg-success/5 border border-success/20 rounded-lg p-3 text-xs text-muted-foreground space-y-1">
            <p className="font-bold text-success">Why it works:</p>
            <p>• <strong>Mutual Exclusion:</strong> Both flag[i] and flag[j] can be true, but turn can only be 0 or 1 — only one process passes the while loop.</p>
            <p>• <strong>Progress:</strong> A process only waits when the other has set its flag AND it's the other's turn.</p>
            <p>• <strong>Bounded Waiting:</strong> After Pi exits and sets flag[i]=false, Pj immediately enters (waits at most one turn).</p>
            <p className="text-destructive mt-1">⚠️ <strong>Limitation:</strong> Only works for 2 processes. Modern CPUs may reorder instructions, breaking correctness without memory barriers.</p>
          </div>
        </div>
      </section>

      {/* Synchronization Hardware */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Cpu className="h-5 w-5 text-primary" /> Synchronization Hardware
        </h2>
        <div className="sim-card space-y-4">
          <p className="text-sm text-muted-foreground">
            Many systems provide <strong className="text-foreground">hardware instructions</strong> that execute atomically (cannot be interrupted), making synchronization simpler and more efficient than software solutions.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-muted/20 rounded-lg p-4 space-y-2">
              <h4 className="text-sm font-bold text-primary">Test-and-Set (TAS)</h4>
              <pre className="text-xs font-mono text-muted-foreground leading-relaxed">{`boolean test_and_set(boolean *target) {
  boolean rv = *target; // read old value
  *target = true;       // set to true
  return rv;            // return old value
}
// Atomic! Both steps happen as one.

// Usage:
do {
  while (test_and_set(&lock))
    ; // busy wait
  /* Critical Section */
  lock = false;
  /* Remainder Section */
} while (true);`}</pre>
            </div>
            <div className="bg-muted/20 rounded-lg p-4 space-y-2">
              <h4 className="text-sm font-bold text-primary">Compare-and-Swap (CAS)</h4>
              <pre className="text-xs font-mono text-muted-foreground leading-relaxed">{`int compare_and_swap(int *value,
                     int expected,
                     int new_value) {
  int temp = *value;
  if (*value == expected)
    *value = new_value;
  return temp;
}

// Usage:
do {
  while (compare_and_swap(&lock, 0, 1) != 0)
    ; // busy wait
  /* Critical Section */
  lock = 0;
  /* Remainder Section */
} while (true);`}</pre>
            </div>
          </div>
          <div className="bg-muted/30 rounded-lg p-3 text-xs text-muted-foreground">
            <strong className="text-foreground">Key advantage:</strong> Hardware atomicity guarantees no interleaving. However, these still use <strong>busy waiting</strong> (spinlocks), wasting CPU cycles.
          </div>
        </div>
      </section>

      {/* Semaphores */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Zap className="h-5 w-5 text-primary" /> Semaphores
        </h2>
        <div className="sim-card space-y-4">
          <p className="text-sm text-muted-foreground">
            A <strong className="text-foreground">semaphore S</strong> is an integer variable accessed only through two atomic operations: <code className="bg-muted px-1 rounded text-xs">wait(S)</code> (also called P or down) and <code className="bg-muted px-1 rounded text-xs">signal(S)</code> (also called V or up). Invented by Dijkstra.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-muted/20 rounded-lg p-4">
              <h4 className="text-sm font-bold mb-2">Operations</h4>
              <pre className="text-xs font-mono text-muted-foreground leading-relaxed">{`wait(S) {       // P operation
  while (S <= 0)
    ; // busy wait
  S--;
}

signal(S) {     // V operation
  S++;
}`}</pre>
              <p className="text-xs text-muted-foreground mt-2 italic">Both operations must be atomic (indivisible).</p>
            </div>
            <div className="bg-muted/20 rounded-lg p-4 space-y-3">
              <h4 className="text-sm font-bold mb-2">Interactive Demo</h4>
              <div className="flex items-center justify-center gap-4">
                <div className="text-center">
                  <div className={`text-4xl font-bold font-mono ${semVal > 0 ? "text-success" : "text-destructive"}`}>{semVal}</div>
                  <div className="text-xs text-muted-foreground">Semaphore Value</div>
                </div>
              </div>
              <div className="flex justify-center gap-3">
                <Button size="sm" variant="outline" onClick={() => setSemVal(s => s - 1)} disabled={semVal <= 0}>
                  wait(S) — P
                </Button>
                <Button size="sm" variant="outline" onClick={() => setSemVal(s => s + 1)}>
                  signal(S) — V
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setSemVal(1)}>Reset</Button>
              </div>
              <p className="text-xs text-muted-foreground text-center">
                {semVal > 0 ? "✅ Resource available — process can enter CS" : "❌ Resource busy — process must wait (blocked)"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="concept-card space-y-2 border-l-4 border-primary">
              <h4 className="font-bold text-sm">Binary Semaphore (Mutex)</h4>
              <p className="text-xs text-muted-foreground">Value can only be 0 or 1. Acts like a lock. <strong>wait()</strong> acquires the lock, <strong>signal()</strong> releases it. Used for mutual exclusion.</p>
              <pre className="text-xs font-mono text-muted-foreground bg-muted/20 rounded p-2">{`semaphore mutex = 1;
wait(mutex);   // enter CS
/* Critical Section */
signal(mutex); // exit CS`}</pre>
            </div>
            <div className="concept-card space-y-2 border-l-4 border-accent">
              <h4 className="font-bold text-sm">Counting Semaphore</h4>
              <p className="text-xs text-muted-foreground">Value can range over an unrestricted domain. Used to control access to a resource with <strong>multiple instances</strong> (e.g., 5 printers).</p>
              <pre className="text-xs font-mono text-muted-foreground bg-muted/20 rounded p-2">{`semaphore printers = 5;
wait(printers);   // use a printer
/* Use printer */
signal(printers); // release printer`}</pre>
            </div>
          </div>

          <div className="bg-muted/30 rounded-lg p-3 text-xs text-muted-foreground space-y-1">
            <p className="font-bold text-foreground">Busy Waiting vs. Blocking Semaphore:</p>
            <p>• <strong>Spinlock (busy waiting):</strong> Process loops in wait() until S &gt; 0. Wastes CPU, but no context switch overhead. Good for short critical sections on multiprocessors.</p>
            <p>• <strong>Blocking semaphore:</strong> If S ≤ 0, process is added to a waiting queue and blocked. signal() wakes a process from the queue. More efficient for long waits.</p>
          </div>
        </div>
      </section>

      {/* Mutex Lock Demo */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold">Mutex Lock Demo</h2>
        <div className="sim-card space-y-4">
          <div className="flex items-center justify-center gap-6">
            <motion.div animate={{ opacity: locked ? 0.4 : 1 }} className="flow-node border-primary bg-primary/10">
              Process A
            </motion.div>
            <motion.div animate={{ scale: locked ? 1.1 : 1 }}>
              {locked ? <Lock className="h-8 w-8 text-destructive" /> : <Unlock className="h-8 w-8 text-success" />}
            </motion.div>
            <div className="flow-node border-destructive bg-destructive/10">
              Critical Section
            </div>
          </div>
          <div className="flex justify-center">
            <Button size="sm" onClick={() => setLocked(!locked)}>
              {locked ? "Release Lock" : "Acquire Lock"}
            </Button>
          </div>
        </div>
      </section>

      {/* Mechanisms Overview */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold">Synchronization Mechanisms Overview</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {mechanisms.map((m, i) => (
            <motion.div
              key={m.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="concept-card"
            >
              <div className="flex justify-between items-start">
                <h3 className="font-semibold">{m.name}</h3>
                <code className="text-xs bg-muted px-2 py-0.5 rounded">{m.type}</code>
              </div>
              <p className="text-sm text-muted-foreground mt-2">{m.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
