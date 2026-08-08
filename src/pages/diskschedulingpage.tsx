import { useState } from "react";
import { motion } from "framer-motion";
import { Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import MagneticDiskDiagram from "@/components/magneticdiskdiagram";

type DiskAlgo = "FCFS" | "SSTF" | "SCAN" | "C-SCAN" | "LOOK" | "C-LOOK";

function simulateDisk(requests: number[], head: number, diskSize: number, algo: DiskAlgo): { order: number[]; totalSeek: number } {
  if (requests.length === 0) return { order: [], totalSeek: 0 };

  const order: number[] = [head];
  let totalSeek = 0;
  let current = head;

  if (algo === "FCFS") {
    for (const r of requests) {
      totalSeek += Math.abs(r - current);
      current = r;
      order.push(r);
    }
  } else if (algo === "SSTF") {
    const remaining = [...requests];
    while (remaining.length > 0) {
      remaining.sort((a, b) => Math.abs(a - current) - Math.abs(b - current));
      const nearest = remaining.shift()!;
      totalSeek += Math.abs(nearest - current);
      current = nearest;
      order.push(nearest);
    }
  } else if (algo === "SCAN") {
    const left = requests.filter((r) => r < current).sort((a, b) => b - a);
    const right = requests.filter((r) => r >= current).sort((a, b) => a - b);
    for (const r of right) { totalSeek += Math.abs(r - current); current = r; order.push(r); }
    if (left.length > 0) {
      totalSeek += Math.abs(diskSize - 1 - current);
      current = diskSize - 1;
      order.push(current);
      for (const r of left) { totalSeek += Math.abs(r - current); current = r; order.push(r); }
    }
  } else if (algo === "C-SCAN") {
    const right = requests.filter((r) => r >= current).sort((a, b) => a - b);
    const left = requests.filter((r) => r < current).sort((a, b) => a - b);
    for (const r of right) { totalSeek += Math.abs(r - current); current = r; order.push(r); }
    if (left.length > 0) {
      totalSeek += Math.abs(diskSize - 1 - current);
      current = diskSize - 1;
      order.push(current);
      totalSeek += diskSize - 1;
      current = 0;
      order.push(0);
      for (const r of left) { totalSeek += Math.abs(r - current); current = r; order.push(r); }
    }
  } else if (algo === "LOOK") {
    const left = requests.filter((r) => r < current).sort((a, b) => b - a);
    const right = requests.filter((r) => r >= current).sort((a, b) => a - b);
    for (const r of right) { totalSeek += Math.abs(r - current); current = r; order.push(r); }
    for (const r of left) { totalSeek += Math.abs(r - current); current = r; order.push(r); }
  } else if (algo === "C-LOOK") {
    const right = requests.filter((r) => r >= current).sort((a, b) => a - b);
    const left = requests.filter((r) => r < current).sort((a, b) => a - b);
    for (const r of right) { totalSeek += Math.abs(r - current); current = r; order.push(r); }
    if (left.length > 0) {
      totalSeek += Math.abs(left[0] - current);
      current = left[0];
      order.push(current);
      for (let i = 1; i < left.length; i++) { totalSeek += Math.abs(left[i] - current); current = left[i]; order.push(left[i]); }
    }
  }

  return { order, totalSeek };
}

export default function DiskSchedulingPage() {
  const [requestInput, setRequestInput] = useState("98 183 37 122 14 124 65 67");
  const [head, setHead] = useState(53);
  const [diskSize, setDiskSize] = useState(200);
  const [algo, setAlgo] = useState<DiskAlgo>("FCFS");
  const [result, setResult] = useState<ReturnType<typeof simulateDisk> | null>(null);

  const run = () => {
    const reqs = requestInput.split(/[\s,]+/).map(Number).filter((n) => !isNaN(n));
    setResult(simulateDisk(reqs, head, diskSize, algo));
  };

  return (
    <div className="section-container space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Disk Scheduling Simulator</h1>
        <p className="text-muted-foreground mt-2">Visualize disk arm movement for various scheduling algorithms.</p>
      </div>

      {/* Magnetic Disk Diagram */}
      <MagneticDiskDiagram />

      {/* Disk concepts */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { term: "Seek Time", desc: "Time to move head to the desired track" },
          { term: "Rotational Latency", desc: "Time for desired sector to rotate under head" },
          { term: "Transfer Time", desc: "Time to transfer data" },
        ].map((t) => (
          <div key={t.term} className="concept-card text-center">
            <h4 className="font-bold text-xs">{t.term}</h4>
            <p className="text-[10px] text-muted-foreground mt-1">{t.desc}</p>
          </div>
        ))}
      </div>

      <div className="sim-card space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="space-y-1 sm:col-span-2">
            <label className="text-xs font-medium">Request Queue (space-separated)</label>
            <Input value={requestInput} onChange={(e) => setRequestInput(e.target.value)} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">Head Position</label>
            <Input type="number" value={head} onChange={(e) => setHead(parseInt(e.target.value) || 0)} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">Disk Size</label>
            <Input type="number" value={diskSize} onChange={(e) => setDiskSize(parseInt(e.target.value) || 200)} />
          </div>
        </div>
        <div className="flex flex-wrap gap-3 items-end">
          <div className="space-y-1">
            <label className="text-xs font-medium">Algorithm</label>
            <Select value={algo} onValueChange={(v) => setAlgo(v as DiskAlgo)}>
              <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
              <SelectContent>
                {(["FCFS", "SSTF", "SCAN", "C-SCAN", "LOOK", "C-LOOK"] as DiskAlgo[]).map((a) => (
                  <SelectItem key={a} value={a}>{a}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button size="sm" onClick={run}><Play className="h-3 w-3 mr-1" />Simulate</Button>
          <Button size="sm" variant="outline" onClick={() => setResult(null)}><RotateCcw className="h-3 w-3 mr-1" />Reset</Button>
        </div>
      </div>

      {result && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div className="sim-card text-center">
            <span className="text-3xl font-bold text-primary">{result.totalSeek}</span>
            <span className="text-muted-foreground ml-2">total seek distance</span>
          </div>

          {/* Visual graph */}
          <div className="sim-card overflow-x-auto">
            <h3 className="font-bold mb-4">Head Movement</h3>
            <div className="relative" style={{ height: `${result.order.length * 36 + 20}px`, minWidth: "100%" }}>
              {/* Track line */}
              <div className="absolute top-0 left-0 right-0 h-px bg-border" />
              {/* Scale */}
              <div className="flex justify-between text-[10px] text-muted-foreground mb-2">
                <span>0</span>
                <span>{diskSize}</span>
              </div>
              {/* Movement lines */}
              <svg className="absolute inset-0 w-full h-full" style={{ top: 20 }}>
                {result.order.map((pos, i) => {
                  if (i === 0) return null;
                  const prevPos = result.order[i - 1];
                  const x1 = (prevPos / diskSize) * 100;
                  const x2 = (pos / diskSize) * 100;
                  const y1 = (i - 1) * 36 + 10;
                  const y2 = i * 36 + 10;
                  return (
                    <line
                      key={i}
                      x1={`${x1}%`} y1={y1}
                      x2={`${x2}%`} y2={y2}
                      stroke="hsl(var(--primary))"
                      strokeWidth="2"
                      opacity="0.7"
                    />
                  );
                })}
                {result.order.map((pos, i) => (
                  <circle
                    key={i}
                    cx={`${(pos / diskSize) * 100}%`}
                    cy={i * 36 + 10}
                    r="4"
                    fill="hsl(var(--primary))"
                  />
                ))}
              </svg>
              {/* Labels */}
              {result.order.map((pos, i) => (
                <div
                  key={i}
                  className="absolute text-[10px] font-mono text-foreground"
                  style={{ left: `${(pos / diskSize) * 100}%`, top: i * 36 + 22, transform: "translateX(-50%)" }}
                >
                  {pos}
                </div>
              ))}
            </div>
          </div>

          {/* Order list */}
          <div className="sim-card">
            <h3 className="font-bold mb-2">Service Order</h3>
            <div className="flex flex-wrap gap-2">
              {result.order.map((pos, i) => (
                <span key={i} className={`text-xs font-mono px-2 py-1 rounded ${i === 0 ? "bg-primary/20 text-primary" : "bg-muted"}`}>
                  {pos}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
