import { motion } from "framer-motion";
import { ArrowRight, Cpu, HardDrive, Monitor, Shield, FileText, Users } from "lucide-react";
import { Link } from "react-router-dom";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5 } }),
};

const purposes = [
  { icon: Cpu, title: "Process Management", desc: "Create, schedule, and terminate processes" },
  { icon: HardDrive, title: "Memory Management", desc: "Allocate and manage memory for programs" },
  { icon: Monitor, title: "CPU Scheduling", desc: "Decide which process runs on the CPU" },
  { icon: FileText, title: "File Management", desc: "Organize, store, and retrieve files" },
  { icon: Users, title: "Device Management", desc: "Control and coordinate I/O devices" },
  { icon: Shield, title: "Security", desc: "Protect data and authenticate users" },
];

export default function HomePage() {
  return (
    <div className="section-container space-y-16 py-12">
      {/* Hero */}
      <motion.section
        initial="hidden"
        animate="visible"
        className="text-center space-y-6"
      >
        <motion.div variants={fadeUp} custom={0}>
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            Interactive Learning Platform
          </span>
        </motion.div>
        <motion.h1 variants={fadeUp} custom={1} className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight">
          <span className="gradient-text">Operating System</span>
          <br />
          Simulator
        </motion.h1>
        <motion.p variants={fadeUp} custom={2} className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          An Operating System is system software that acts as an interface between the user and computer hardware.
          It manages resources like CPU, memory, files, and devices — allowing programs to run efficiently.
        </motion.p>
        <motion.div variants={fadeUp} custom={3} className="flex flex-wrap justify-center gap-3">
          <Link to="/cpu-scheduling" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity">
            Try CPU Scheduler <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/os-types" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-secondary text-secondary-foreground font-semibold hover:bg-secondary/80 transition-colors">
            Start Learning
          </Link>
        </motion.div>
      </motion.section>

      {/* OS Flow Diagram */}
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="flex flex-col items-center space-y-4"
      >
        <h2 className="text-xl font-bold text-center mb-4">How an OS Works</h2>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <div className="flow-node border-info bg-info/10 text-foreground">
            <Users className="h-5 w-5 mx-auto mb-1 text-info" />
            User
          </div>
          <ArrowRight className="flow-arrow h-5 w-5" />
          <div className="flow-node border-primary bg-primary/10 text-foreground animate-pulse-glow">
            <Monitor className="h-5 w-5 mx-auto mb-1 text-primary" />
            Operating System
          </div>
          <ArrowRight className="flow-arrow h-5 w-5" />
          <div className="flow-node border-accent bg-accent/10 text-foreground">
            <Cpu className="h-5 w-5 mx-auto mb-1 text-accent" />
            Hardware
          </div>
        </div>
        <p className="text-sm text-muted-foreground text-center max-w-md">
          The OS acts as a bridge — managing resources, providing services, and ensuring programs execute safely.
        </p>
      </motion.section>

      {/* Purpose Grid */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-center">What Does an OS Do?</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {purposes.map((p, i) => (
            <motion.div
              key={p.title}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={i}
              className="concept-card flex items-start gap-4"
            >
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <p.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">{p.title}</h3>
                <p className="text-sm text-muted-foreground">{p.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Why OS Matters */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="sim-card space-y-4"
      >
        <h2 className="text-2xl font-bold">Why Operating Systems Matter</h2>
        <ul className="space-y-2 text-muted-foreground">
          <li className="flex items-start gap-2">
            <span className="text-primary mt-1">●</span>
            Without an OS, a computer cannot function — it's the foundation of all software.
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary mt-1">●</span>
            It manages both hardware and software resources efficiently.
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary mt-1">●</span>
            It provides a stable environment for programs to execute safely and reliably.
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary mt-1">●</span>
            Modern OS concepts like scheduling and memory management are critical for performance.
          </li>
        </ul>
      </motion.section>
    </div>
  );
}
