import { useState } from "react";
import { motion } from "framer-motion";
import { Play, RotateCcw, Plus, Trash2, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AlgorithmResult from "@/components/algorithmresult";
import { Process, SimResult, simulate, ALL_ALGORITHMS, colors } from "@/lib/cpuscheduling";

export default function CPUSchedulingPage() {
  const [processes, setProcesses] = useState<Process[]>([
    { id: "P1", arrival: 0, burst: 5, priority: 2 },
    { id: "P2", arrival: 1, burst: 3, priority: 1 },
    { id: "P3", arrival: 2, burst: 8, priority: 3 },
    { id: "P4", arrival: 3, burst: 2, priority: 4 },
  ]);
  const [quantum, setQuantum] = useState(2);
  const [simulated, setSimulated] = useState(false);
  const [allResults, setAllResults] = useState<Record<string, SimResult>>({});
  const [bestAlgo, setBestAlgo] = useState("");

  const addProcess = () => {
    const id = `P${processes.length + 1}`;
    setProcesses([...processes, { id, arrival: 0, burst: 1, priority: 1 }]);
  };

  const removeProcess = (i: number) => setProcesses(processes.filter((_, idx) => idx !== i));

  const updateProcess = (i: number, field: keyof Process, val: string) => {
    const updated = [...processes];
    if (field === "id") updated[i] = { ...updated[i], id: val };
    else updated[i] = { ...updated[i], [field]: Math.max(0, parseInt(val) || 0) };
    setProcesses(updated);
  };

  const run = () => {
    const results: Record<string, SimResult> = {};
    let best = "";
    let bestAvgWait = Infinity;

    for (const algo of ALL_ALGORITHMS) {
      const res = simulate(processes, algo, quantum);
      results[algo] = res;
      const avgWait = res.results.length > 0 ? res.results.reduce((s, r) => s + r.waiting, 0) / res.results.length : 0;
      if (avgWait < bestAvgWait) { bestAvgWait = avgWait; best = algo; }
    }

    setAllResults(results);
    setBestAlgo(best);
    setSimulated(true);
  };

  const reset = () => { setSimulated(false); setAllResults({}); setBestAlgo(""); };

  const colorMap: Record<string, string> = {};
  processes.forEach((p, i) => { colorMap[p.id] = colors[i % colors.length]; });
  const totalBurst = processes.reduce((s, p) => s + p.burst, 0);

  return (
    <div className="section-container space-y-8">
      <div>
        <h1 className="text-3xl font-bold">CPU Scheduling Simulator</h1>
        <p className="text-muted-foreground mt-2">Add processes and simulate <strong>all algorithms at once</strong> to find the best one.</p>
      </div>

      {/* Input */}
      <div className="sim-card space-y-4">
        <div className="space-y-1">
          <label className="text-xs font-medium">Time Quantum (for Round Robin)</label>
          <Input type="number" className="w-24" value={quantum} onChange={(e) => setQuantum(Math.max(1, parseInt(e.target.value) || 1))} />
        </div>

        {/* Process Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 px-2">Process</th>
                <th className="text-left py-2 px-2">Arrival</th>
                <th className="text-left py-2 px-2">Burst</th>
                <th className="text-left py-2 px-2">Priority</th>
                <th className="py-2 px-2"></th>
              </tr>
            </thead>
            <tbody>
              {processes.map((p, i) => (
                <tr key={i} className="border-b border-border/50">
                  <td className="py-2 px-2"><Input className="w-16 h-8 text-xs" value={p.id} onChange={(e) => updateProcess(i, "id", e.target.value)} /></td>
                  <td className="py-2 px-2"><Input type="number" className="w-16 h-8 text-xs" value={p.arrival} onChange={(e) => updateProcess(i, "arrival", e.target.value)} /></td>
                  <td className="py-2 px-2"><Input type="number" className="w-16 h-8 text-xs" value={p.burst} onChange={(e) => updateProcess(i, "burst", e.target.value)} /></td>
                  <td className="py-2 px-2"><Input type="number" className="w-16 h-8 text-xs" value={p.priority} onChange={(e) => updateProcess(i, "priority", e.target.value)} /></td>
                  <td className="py-2 px-2">
                    <button onClick={() => removeProcess(i)} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex gap-3">
          <Button size="sm" variant="outline" onClick={addProcess}><Plus className="h-3 w-3 mr-1" />Add Process</Button>
          <Button size="sm" onClick={run}><Play className="h-3 w-3 mr-1" />Simulate All</Button>
          <Button size="sm" variant="outline" onClick={reset}><RotateCcw className="h-3 w-3 mr-1" />Reset</Button>
        </div>
      </div>

      {/* Results */}
      {simulated && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          {/* Recommendation Banner */}
          <div className="sim-card flex items-center gap-3 bg-success/10 border-success/30">
            <Trophy className="h-6 w-6 text-success" />
            <div>
              <div className="font-bold text-success">Best Algorithm: {bestAlgo}</div>
              <div className="text-xs text-muted-foreground">Based on lowest average waiting time</div>
            </div>
          </div>

          {/* Comparison Table */}
          <div className="sim-card overflow-x-auto">
            <h3 className="font-bold mb-3">Algorithm Comparison</h3>
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 px-2">Algorithm</th>
                  <th className="text-left py-2 px-2">Avg Wait</th>
                  <th className="text-left py-2 px-2">Avg Turnaround</th>
                  <th className="text-left py-2 px-2">CPU Util</th>
                  <th className="text-left py-2 px-2">Total Time</th>
                </tr>
              </thead>
              <tbody>
                {ALL_ALGORITHMS.map((algo) => {
                  const res = allResults[algo];
                  if (!res || res.results.length === 0) return null;
                  const avgW = res.results.reduce((s, r) => s + r.waiting, 0) / res.results.length;
                  const avgT = res.results.reduce((s, r) => s + r.turnaround, 0) / res.results.length;
                  const tt = Math.max(...res.gantt.map((g) => g.end));
                  const util = tt > 0 ? ((totalBurst / tt) * 100).toFixed(1) : "0";
                  return (
                    <tr key={algo} className={`border-b border-border/50 ${algo === bestAlgo ? "bg-success/5" : ""}`}>
                      <td className="py-2 px-2 font-medium">{algo} {algo === bestAlgo && "⭐"}</td>
                      <td className="py-2 px-2">{avgW.toFixed(2)}</td>
                      <td className="py-2 px-2">{avgT.toFixed(2)}</td>
                      <td className="py-2 px-2">{util}%</td>
                      <td className="py-2 px-2">{tt}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Per-algorithm results */}
          {ALL_ALGORITHMS.map((algo) => {
            const res = allResults[algo];
            if (!res || res.gantt.length === 0) return null;
            const avgW = res.results.reduce((s, r) => s + r.waiting, 0) / res.results.length;
            const avgT = res.results.reduce((s, r) => s + r.turnaround, 0) / res.results.length;
            const tt = Math.max(...res.gantt.map((g) => g.end));
            const util = tt > 0 ? ((totalBurst / tt) * 100).toFixed(1) : "0";
            return (
              <AlgorithmResult
                key={algo}
                name={algo}
                gantt={res.gantt}
                results={res.results}
                avgWait={avgW}
                avgTurnaround={avgT}
                cpuUtil={util}
                totalTime={tt}
                colorMap={colorMap}
                isBest={algo === bestAlgo}
                stateTimeline={res.stateTimeline}
              />
            );
          })}
        </motion.div>
      )}
    </div>
  );
}
