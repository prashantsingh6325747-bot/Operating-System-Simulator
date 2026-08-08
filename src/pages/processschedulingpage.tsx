import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";

const schedulers = [
  {
    name: "Long-Term Scheduler",
    aka: "Job Scheduler",
    desc: "Selects processes from the job pool (secondary storage) and loads them into memory. Controls the degree of multiprogramming.",
    speed: "Runs infrequently",
  },
  {
    name: "Medium-Term Scheduler",
    aka: "Swapper",
    desc: "Handles swapping — moves processes between main memory and disk to free up memory or adjust the process mix.",
    speed: "Runs occasionally",
  },
  {
    name: "Short-Term Scheduler",
    aka: "CPU Scheduler",
    desc: "Selects which ready process gets the CPU next. Must be very fast as it runs extremely frequently.",
    speed: "Runs very frequently (ms)",
  },
];

export default function ProcessSchedulingPage() {
  return (
    <div className="section-container space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Process Scheduling</h1>
        <p className="text-muted-foreground mt-2">Three levels of schedulers manage process execution.</p>
      </div>
      <div className="flex flex-col items-center gap-4">
        {schedulers.map((s, i) => (
          <div key={s.name} className="flex flex-col items-center">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15 }}
              className="sim-card max-w-lg w-full"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold">{s.name}</h3>
                  <span className="text-xs text-primary font-mono">({s.aka})</span>
                </div>
                <span className="text-xs bg-muted px-2 py-1 rounded text-muted-foreground">{s.speed}</span>
              </div>
              <p className="text-sm text-muted-foreground mt-2">{s.desc}</p>
            </motion.div>
            {i < schedulers.length - 1 && <ArrowDown className="h-5 w-5 text-muted-foreground my-2" />}
          </div>
        ))}
      </div>
    </div>
  );
}
