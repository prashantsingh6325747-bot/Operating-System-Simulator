import { useState } from "react";
import { motion } from "framer-motion";
import { Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Algorithm = "FIFO" | "LRU" | "Optimal";

function simulatePageReplacement(refString: number[], frames: number, algo: Algorithm) {
  const steps: { page: number; frameState: (number | null)[]; fault: boolean }[] = [];
  const memory: (number | null)[] = Array(frames).fill(null);
  let faults = 0;
  const recent: number[] = []; // for LRU

  for (let i = 0; i < refString.length; i++) {
    const page = refString[i];
    const inMemory = memory.includes(page);

    if (!inMemory) {
      faults++;
      const emptyIdx = memory.indexOf(null);
      if (emptyIdx !== -1) {
        memory[emptyIdx] = page;
      } else {
        if (algo === "FIFO") {
          // Find oldest
          memory.shift();
          memory.push(page);
          // Keep frames length
          while (memory.length < frames) memory.unshift(null);
          // Actually simpler: use a queue approach
        } else if (algo === "LRU") {
          // Find least recently used
          let lruIdx = 0;
          let minTime = Infinity;
          for (let j = 0; j < memory.length; j++) {
            const lastUsed = recent.lastIndexOf(memory[j]!);
            if (lastUsed < minTime) { minTime = lastUsed; lruIdx = j; }
          }
          memory[lruIdx] = page;
        } else {
          // Optimal: replace the one not used for longest time in future
          let optIdx = 0;
          let farthest = -1;
          for (let j = 0; j < memory.length; j++) {
            const nextUse = refString.indexOf(memory[j]!, i + 1);
            if (nextUse === -1) { optIdx = j; break; }
            if (nextUse > farthest) { farthest = nextUse; optIdx = j; }
          }
          memory[optIdx] = page;
        }
      }
    }
    recent.push(page);
    steps.push({ page, frameState: [...memory], fault: !inMemory });
  }

  // Fix FIFO - redo with proper queue
  if (algo === "FIFO") {
    const mem: (number | null)[] = Array(frames).fill(null);
    const queue: number[] = [];
    const fixedSteps: typeof steps = [];
    let f = 0;
    for (const page of refString) {
      const inMem = mem.includes(page);
      if (!inMem) {
        f++;
        const emptyIdx = mem.indexOf(null);
        if (emptyIdx !== -1) {
          mem[emptyIdx] = page;
          queue.push(page);
        } else {
          const oldest = queue.shift()!;
          const idx = mem.indexOf(oldest);
          mem[idx] = page;
          queue.push(page);
        }
      }
      fixedSteps.push({ page, frameState: [...mem], fault: !inMem });
    }
    return { steps: fixedSteps, faults: f };
  }

  return { steps, faults };
}

export default function PageReplacementPage() {
  const [refInput, setRefInput] = useState("7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1");
  const [frameCount, setFrameCount] = useState(3);
  const [algo, setAlgo] = useState<Algorithm>("FIFO");
  const [result, setResult] = useState<ReturnType<typeof simulatePageReplacement> | null>(null);

  const run = () => {
    const refs = refInput.split(/[\s,]+/).map(Number).filter((n) => !isNaN(n));
    if (refs.length === 0) return;
    setResult(simulatePageReplacement(refs, frameCount, algo));
  };

  return (
    <div className="section-container space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Page Replacement Simulator</h1>
        <p className="text-muted-foreground mt-2">Simulate FIFO, LRU, and Optimal page replacement algorithms.</p>
      </div>

      <div className="sim-card space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1 sm:col-span-2">
            <label className="text-xs font-medium">Reference String (space-separated)</label>
            <Input value={refInput} onChange={(e) => setRefInput(e.target.value)} placeholder="7 0 1 2 0 3 ..." />
          </div>
          <div className="flex gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium">Frames</label>
              <Input type="number" className="w-20" value={frameCount} onChange={(e) => setFrameCount(Math.max(1, parseInt(e.target.value) || 1))} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">Algorithm</label>
              <Select value={algo} onValueChange={(v) => setAlgo(v as Algorithm)}>
                <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="FIFO">FIFO</SelectItem>
                  <SelectItem value="LRU">LRU</SelectItem>
                  <SelectItem value="Optimal">Optimal</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <Button size="sm" onClick={run}><Play className="h-3 w-3 mr-1" />Simulate</Button>
          <Button size="sm" variant="outline" onClick={() => setResult(null)}><RotateCcw className="h-3 w-3 mr-1" />Reset</Button>
        </div>
      </div>

      {result && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div className="sim-card text-center">
            <span className="text-3xl font-bold text-primary">{result.faults}</span>
            <span className="text-muted-foreground ml-2">page faults out of {result.steps.length} references</span>
          </div>

          <div className="sim-card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="py-2 px-3 text-left">Step</th>
                  <th className="py-2 px-3 text-left">Page</th>
                  {Array.from({ length: frameCount }).map((_, i) => (
                    <th key={i} className="py-2 px-3 text-left">F{i + 1}</th>
                  ))}
                  <th className="py-2 px-3 text-left">Fault?</th>
                </tr>
              </thead>
              <tbody>
                {result.steps.map((step, i) => (
                  <tr key={i} className={`border-b border-border/50 ${step.fault ? "bg-destructive/5" : ""}`}>
                    <td className="py-1.5 px-3 text-muted-foreground">{i + 1}</td>
                    <td className="py-1.5 px-3 font-mono font-bold">{step.page}</td>
                    {step.frameState.map((f, j) => (
                      <td key={j} className="py-1.5 px-3 font-mono">
                        {f !== null ? f : "-"}
                      </td>
                    ))}
                    <td className="py-1.5 px-3">
                      {step.fault ? <span className="text-destructive font-bold">✗</span> : <span className="text-success">✓</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
}
