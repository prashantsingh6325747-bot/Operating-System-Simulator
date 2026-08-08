import { motion } from "framer-motion";

interface GanttBlock {
  id: string;
  start: number;
  end: number;
}

interface Result {
  id: string;
  start: number;
  end: number;
  waiting: number;
  turnaround: number;
  completion: number;
}

interface ProcessStateSnapshot {
  time: number;
  states: Record<string, "New" | "Ready" | "Running" | "Waiting" | "Terminated">;
}

interface Props {
  name: string;
  gantt: GanttBlock[];
  results: Result[];
  avgWait: number;
  avgTurnaround: number;
  cpuUtil: string;
  totalTime: number;
  colorMap: Record<string, string>;
  isBest: boolean;
  stateTimeline: ProcessStateSnapshot[];
}

const stateStyle: Record<string, string> = {
  New: "bg-info/20 text-info border-info",
  Ready: "bg-warning/20 text-warning border-warning",
  Running: "bg-success/20 text-success border-success",
  Waiting: "bg-accent/20 text-accent border-accent",
  Terminated: "bg-destructive/20 text-destructive border-destructive",
};

export default function AlgorithmResult({ name, gantt, results, avgWait, avgTurnaround, cpuUtil, totalTime, colorMap, isBest, stateTimeline }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`sim-card space-y-4 ${isBest ? "ring-2 ring-success" : ""}`}
    >
      <div className="flex items-center gap-3">
        <h3 className="text-lg font-bold">{name}</h3>
        {isBest && (
          <span className="text-xs font-bold bg-success/20 text-success px-2 py-0.5 rounded-full border border-success/30">
            ⭐ Recommended
          </span>
        )}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { label: "Avg Wait", value: avgWait.toFixed(2) },
          { label: "Avg Turnaround", value: avgTurnaround.toFixed(2) },
          { label: "CPU Util", value: `${cpuUtil}%` },
          { label: "Total Time", value: totalTime.toString() },
        ].map((s) => (
          <div key={s.label} className="bg-muted/30 rounded-lg p-2 text-center">
            <div className="text-lg font-bold text-primary">{s.value}</div>
            <div className="text-[10px] text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Gantt Chart */}
      <div>
        <h4 className="text-sm font-semibold mb-2">Gantt Chart</h4>
        <div className="overflow-x-auto">
          <div className="flex min-w-fit">
            {(() => {
              const blocks: React.ReactNode[] = [];
              for (let i = 0; i < gantt.length; i++) {
                // Add idle block if there's a gap
                const prevEnd = i === 0 ? 0 : gantt[i - 1].end;
                if (gantt[i].start > prevEnd) {
                  blocks.push(
                    <div
                      key={`idle-${prevEnd}`}
                      className="bg-muted/40 border border-dashed border-muted-foreground/30 text-xs font-mono flex items-center justify-center py-2.5 text-muted-foreground italic"
                      style={{ minWidth: `${Math.max((gantt[i].start - prevEnd) * 36, 28)}px` }}
                    >
                      Idle
                    </div>
                  );
                }
                blocks.push(
                  <div
                    key={i}
                    className={`${colorMap[gantt[i].id] || "bg-muted"} border border-background text-xs font-mono font-bold flex items-center justify-center py-2.5 text-foreground`}
                    style={{ minWidth: `${Math.max((gantt[i].end - gantt[i].start) * 36, 28)}px` }}
                  >
                    {gantt[i].id}
                  </div>
                );
              }
              return blocks;
            })()}
          </div>
          <div className="flex min-w-fit">
            {(() => {
              const labels: React.ReactNode[] = [];
              for (let i = 0; i < gantt.length; i++) {
                const prevEnd = i === 0 ? 0 : gantt[i - 1].end;
                if (gantt[i].start > prevEnd) {
                  labels.push(
                    <div key={`idle-t-${prevEnd}`} className="text-[10px] text-muted-foreground font-mono" style={{ minWidth: `${Math.max((gantt[i].start - prevEnd) * 36, 28)}px` }}>
                      {prevEnd}
                    </div>
                  );
                }
                labels.push(
                  <div key={`t-${i}`} className="text-[10px] text-muted-foreground font-mono" style={{ minWidth: `${Math.max((gantt[i].end - gantt[i].start) * 36, 28)}px` }}>
                    {gantt[i].start}
                    {i === gantt.length - 1 && <span className="float-right">{gantt[i].end}</span>}
                  </div>
                );
              }
              return labels;
            })()}
          </div>
        </div>
      </div>

      {/* Results Table */}
      <div className="overflow-x-auto">
        <h4 className="text-sm font-semibold mb-2">Results</h4>
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-1.5 px-2">Process</th>
              <th className="text-left py-1.5 px-2">Completion</th>
              <th className="text-left py-1.5 px-2">Turnaround</th>
              <th className="text-left py-1.5 px-2">Waiting</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r) => (
              <tr key={r.id} className="border-b border-border/50">
                <td className="py-1.5 px-2 font-medium">{r.id}</td>
                <td className="py-1.5 px-2">{r.completion}</td>
                <td className="py-1.5 px-2">{r.turnaround}</td>
                <td className="py-1.5 px-2">{r.waiting}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Process State Diagram Timeline */}
      {stateTimeline.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold mb-2">Process States Over Time</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-1.5 px-2 font-medium text-muted-foreground">Time</th>
                  {Object.keys(stateTimeline[0]?.states || {}).map((pid) => (
                    <th key={pid} className="text-center py-1.5 px-2 font-medium">{pid}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stateTimeline.map((snap, i) => (
                  <tr key={i} className="border-b border-border/30">
                    <td className="py-1 px-2 font-mono text-muted-foreground">t={snap.time}</td>
                    {Object.entries(snap.states).map(([pid, state]) => (
                      <td key={pid} className="py-1 px-1 text-center">
                        <span className={`inline-block text-[10px] font-bold px-1.5 py-0.5 rounded border ${stateStyle[state]}`}>
                          {state}
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </motion.div>
  );
}
