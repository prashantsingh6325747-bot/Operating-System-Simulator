import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Play, RotateCcw, Power, Cpu, HardDrive, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";

const steps = [
  { icon: Power, label: "Power ON", desc: "Electrical power reaches the motherboard and CPU.", color: "border-destructive bg-destructive/10" },
  { icon: Cpu, label: "BIOS/UEFI", desc: "Firmware initializes hardware and runs POST (Power-On Self Test).", color: "border-warning bg-warning/10" },
  { icon: HardDrive, label: "Bootloader", desc: "GRUB or similar bootloader locates and loads the kernel from disk.", color: "border-info bg-info/10" },
  { icon: Cpu, label: "Kernel Loads", desc: "OS kernel is loaded into memory. Initializes drivers and core services.", color: "border-primary bg-primary/10" },
  { icon: Monitor, label: "OS Starts", desc: "Init/systemd starts user-space services. Login screen appears.", color: "border-success bg-success/10" },
];

export default function BootingPage() {
  const [currentStep, setCurrentStep] = useState(-1);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    if (currentStep >= steps.length - 1) { setRunning(false); return; }
    const t = setTimeout(() => setCurrentStep((s) => s + 1), 1200);
    return () => clearTimeout(t);
  }, [currentStep, running]);

  const start = () => { setCurrentStep(0); setRunning(true); };
  const reset = () => { setCurrentStep(-1); setRunning(false); };

  return (
    <div className="section-container space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Booting Process</h1>
        <p className="text-muted-foreground mt-2">Watch the step-by-step boot sequence.</p>
      </div>
      <div className="flex gap-3">
        <Button onClick={start} disabled={running}><Play className="h-4 w-4 mr-2" />Start Boot</Button>
        <Button variant="outline" onClick={reset}><RotateCcw className="h-4 w-4 mr-2" />Reset</Button>
      </div>
      <div className="space-y-4">
        {steps.map((step, i) => (
          <motion.div
            key={step.label}
            initial={{ opacity: 0.3 }}
            animate={{ opacity: i <= currentStep ? 1 : 0.3, scale: i === currentStep ? 1.02 : 1 }}
            transition={{ duration: 0.4 }}
            className={`sim-card flex items-center gap-4 ${i === currentStep ? "ring-2 ring-primary" : ""}`}
          >
            <div className={`flow-node ${step.color} p-3`}>
              <step.icon className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-muted-foreground">Step {i + 1}</span>
                <h3 className="font-semibold">{step.label}</h3>
              </div>
              <p className="text-sm text-muted-foreground">{step.desc}</p>
            </div>
            {i <= currentStep && (
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="ml-auto text-success text-lg">✓</motion.span>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
