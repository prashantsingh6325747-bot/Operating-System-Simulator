import { useState } from "react";
import { motion } from "framer-motion";
import { Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

const states = ["New", "Ready", "Running", "Waiting", "Terminated"];
const stateColors: Record<string, string> = {
  New: "border-info bg-info/10 text-info",
  Ready: "border-warning bg-warning/10 text-warning",
  Running: "border-success bg-success/10 text-success",
  Waiting: "border-accent bg-accent/10 text-accent",
  Terminated: "border-destructive bg-destructive/10 text-destructive",
};

const transitions = [
  { from: "New", to: "Ready", label: "Admitted" },
  { from: "Ready", to: "Running", label: "Scheduler dispatch" },
  { from: "Running", to: "Ready", label: "Interrupt (preempted)" },
  { from: "Running", to: "Waiting", label: "I/O or event wait" },
  { from: "Waiting", to: "Ready", label: "I/O complete" },
  { from: "Running", to: "Terminated", label: "Exit" },
];

const sequence = ["New", "Ready", "Running", "Waiting", "Ready", "Running", "Terminated"];

export default function ProcessStateDiagram({ compact = false }: { compact?: boolean }) {
  const [activeState, setActiveState] = useState("New");

  const animate = () => {
    setActiveState("New");
    let i = 0;
    const interval = setInterval(() => {
      i++;
      if (i >= sequence.length) { clearInterval(interval); return; }
      setActiveState(sequence[i]);
    }, 1000);
  };

  return (
    <div className="sim-card space-y-4">
      <div className="flex items-center justify-between">
        <h2 className={compact ? "text-lg font-bold" : "text-xl font-bold"}>Process State Diagram</h2>
        <div className="flex gap-2">
          <Button size="sm" onClick={animate}><Play className="h-3 w-3 mr-1" />Animate</Button>
          <Button size="sm" variant="outline" onClick={() => setActiveState("New")}><RotateCcw className="h-3 w-3 mr-1" />Reset</Button>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        {states.map((s) => (
          <motion.div
            key={s}
            animate={{ scale: s === activeState ? 1.15 : 1, opacity: s === activeState ? 1 : 0.5 }}
            className={`flow-node ${stateColors[s]} px-4 py-2 font-bold text-sm`}
          >
            {s}
          </motion.div>
        ))}
      </div>

      <div className="space-y-1.5">
        <h4 className="font-semibold text-xs">Transitions:</h4>
        {transitions.map((t, i) => (
          <div key={i} className="text-sm flex items-center gap-2 text-muted-foreground">
            <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{t.from}</code>
            <span>→</span>
            <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{t.to}</code>
            <span className="text-xs">({t.label})</span>
          </div>
        ))}
      </div>
    </div>
  );
}
