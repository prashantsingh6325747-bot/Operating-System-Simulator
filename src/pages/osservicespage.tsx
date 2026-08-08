import { motion } from "framer-motion";
import { Play, FileText, Wifi, AlertCircle, PieChart, Shield, BarChart3, HardDrive } from "lucide-react";

const services = [
  { icon: Play, title: "Program Execution", desc: "Load programs into memory, run them, and handle termination — whether normal or abnormal." },
  { icon: HardDrive, title: "I/O Operations", desc: "Programs may need to read/write to files or devices. The OS provides controlled access to I/O resources." },
  { icon: FileText, title: "File System Manipulation", desc: "Create, delete, read, write, and organize files and directories on storage devices." },
  { icon: Wifi, title: "Communication", desc: "Enable processes to exchange information via shared memory or message passing, locally or over networks." },
  { icon: AlertCircle, title: "Error Detection", desc: "Constantly monitor for errors in CPU, memory, I/O, and user programs. Take appropriate corrective actions." },
  { icon: PieChart, title: "Resource Allocation", desc: "When multiple processes run simultaneously, allocate resources (CPU, memory, files) fairly and efficiently." },
  { icon: BarChart3, title: "Accounting", desc: "Track which users use how many resources. Useful for billing, usage statistics, and system tuning." },
  { icon: Shield, title: "Protection & Security", desc: "Control access to resources. Authenticate users, defend against unauthorized access and malicious attacks." },
];

export default function OSServicesPage() {
  return (
    <div className="section-container space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Operating System Services</h1>
        <p className="text-muted-foreground mt-2">Services provided by the OS to programs and users.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {services.map((s, i) => (
          <motion.div
            key={s.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="concept-card flex items-start gap-4"
          >
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <s.icon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold">{s.title}</h3>
              <p className="text-sm text-muted-foreground mt-1">{s.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
