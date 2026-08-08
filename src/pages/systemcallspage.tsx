import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const syscallTypes = [
  { name: "Process Control", examples: ["fork()", "exec()", "exit()", "wait()"], desc: "Create, terminate, and manage processes." },
  { name: "File Manipulation", examples: ["open()", "read()", "write()", "close()"], desc: "Interact with the file system." },
  { name: "Device Manipulation", examples: ["ioctl()", "read()", "write()"], desc: "Request and release devices." },
  { name: "Information Maintenance", examples: ["getpid()", "alarm()", "sleep()"], desc: "Transfer info between OS and programs." },
  { name: "Communication", examples: ["pipe()", "shmget()", "mmap()"], desc: "Inter-process communication." },
];

export default function SystemCallsPage() {
  return (
    <div className="section-container space-y-10">
      <div>
        <h1 className="text-3xl font-bold">System Calls & APIs</h1>
        <p className="text-muted-foreground mt-2">System calls are the interface between user programs and the OS kernel.</p>
      </div>

      {/* Flow diagram */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="sim-card flex flex-col items-center gap-4">
        <h2 className="text-lg font-bold">System Call Flow</h2>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {["User Program", "System Call Interface", "Kernel", "Hardware"].map((label, i) => (
            <div key={label} className="flex items-center gap-3">
              <div className={`flow-node ${i === 0 ? "border-info bg-info/10" : i === 1 ? "border-warning bg-warning/10" : i === 2 ? "border-primary bg-primary/10" : "border-accent bg-accent/10"}`}>
                {label}
              </div>
              {i < 3 && <ArrowRight className="h-4 w-4 text-muted-foreground" />}
            </div>
          ))}
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {syscallTypes.map((sc, i) => (
          <motion.div
            key={sc.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="concept-card"
          >
            <h3 className="font-semibold">{sc.name}</h3>
            <p className="text-sm text-muted-foreground mt-1">{sc.desc}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              {sc.examples.map((ex) => (
                <code key={ex} className="text-xs font-mono px-2 py-1 rounded bg-muted text-primary">{ex}</code>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
