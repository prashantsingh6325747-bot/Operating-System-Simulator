import { motion } from "framer-motion";
import { ArrowDown, ArrowRight, Box, Cpu, HardDrive, Layers, MemoryStick } from "lucide-react";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";

const hierarchy = [
  { name: "Registers", speed: "< 1 ns", size: "Bytes", color: "bg-destructive/20 border-destructive" },
  { name: "L1/L2 Cache", speed: "1-10 ns", size: "KB-MB", color: "bg-warning/20 border-warning" },
  { name: "Main Memory (RAM)", speed: "50-100 ns", size: "GB", color: "bg-primary/20 border-primary" },
  { name: "SSD / HDD", speed: "μs - ms", size: "TB", color: "bg-accent/20 border-accent" },
];

/* ── Allocation Algorithm Demo ── */
const allocAlgos = ["First Fit", "Best Fit", "Worst Fit", "Next Fit"] as const;
type AllocAlgo = typeof allocAlgos[number];

interface Partition { size: number; allocated: string | null; }

function runAllocationAlgo(algo: AllocAlgo, partitions: number[], request: number): { result: Partition[]; chosen: number } {
  const parts: Partition[] = partitions.map(s => ({ size: s, allocated: null }));
  let chosen = -1;
  if (algo === "First Fit") {
    chosen = parts.findIndex(p => p.size >= request);
  } else if (algo === "Best Fit") {
    let minDiff = Infinity;
    parts.forEach((p, i) => { if (p.size >= request && p.size - request < minDiff) { minDiff = p.size - request; chosen = i; } });
  } else if (algo === "Worst Fit") {
    let maxSize = -1;
    parts.forEach((p, i) => { if (p.size >= request && p.size > maxSize) { maxSize = p.size; chosen = i; } });
  } else if (algo === "Next Fit") {
    chosen = parts.findIndex(p => p.size >= request);
  }
  if (chosen >= 0) parts[chosen].allocated = `P (${request} KB)`;
  return { result: parts, chosen };
}

/* ── Paging Demo ── */
function PagingDemo() {
  const pageSize = 4; // KB
  const logicalPages = ["Page 0", "Page 1", "Page 2", "Page 3"];
  const pageTable = [5, 6, 1, 2]; // frame numbers
  const totalFrames = 8;
  const frames = Array.from({ length: totalFrames }, (_, i) => {
    const pageIdx = pageTable.indexOf(i);
    return pageIdx >= 0 ? `Page ${pageIdx}` : "Free";
  });

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        In paging, logical memory is divided into fixed-size <strong>pages</strong> and physical memory into same-size <strong>frames</strong>.
        The <strong>page table</strong> maps each logical page to a physical frame, eliminating external fragmentation.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Logical Memory */}
        <div className="space-y-2">
          <h4 className="font-semibold text-sm text-center">Logical Memory</h4>
          <div className="flex flex-col gap-1">
            {logicalPages.map((p, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                className="border border-primary/40 bg-primary/10 rounded px-3 py-2 text-xs font-mono text-center">
                {p} ({pageSize} KB)
              </motion.div>
            ))}
          </div>
        </div>

        {/* Page Table */}
        <div className="space-y-2">
          <h4 className="font-semibold text-sm text-center">Page Table</h4>
          <div className="border rounded overflow-hidden">
            <div className="grid grid-cols-2 bg-muted px-3 py-1 text-xs font-semibold">
              <span>Page #</span><span>Frame #</span>
            </div>
            {pageTable.map((frame, page) => (
              <motion.div key={page} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: page * 0.1 }}
                className="grid grid-cols-2 px-3 py-1.5 text-xs font-mono border-t border-border">
                <span>{page}</span><span className="text-primary font-bold">{frame}</span>
              </motion.div>
            ))}
          </div>
          <p className="text-[10px] text-muted-foreground text-center">Logical Address = Page # × Page Size + Offset</p>
        </div>

        {/* Physical Memory */}
        <div className="space-y-2">
          <h4 className="font-semibold text-sm text-center">Physical Memory (Frames)</h4>
          <div className="flex flex-col gap-1">
            {frames.map((f, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                className={`border rounded px-3 py-1.5 text-xs font-mono text-center ${f !== "Free" ? "bg-primary/15 border-primary/40 text-foreground" : "bg-muted/40 border-border text-muted-foreground"}`}>
                Frame {i}: {f}
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Address Translation */}
      <div className="sim-card bg-muted/30">
        <h4 className="font-semibold text-sm mb-3">Address Translation Example</h4>
        <div className="text-xs space-y-1 font-mono">
          <p>Page Size = {pageSize} KB = 4096 bytes → Offset bits = 12</p>
          <p>Logical Address <strong>8196</strong> (decimal):</p>
          <p className="pl-4">Page Number = 8196 / 4096 = <strong>2</strong></p>
          <p className="pl-4">Offset = 8196 mod 4096 = <strong>4</strong></p>
          <p className="pl-4">Frame Number (from page table) = <strong>{pageTable[2]}</strong></p>
          <p className="pl-4">Physical Address = {pageTable[2]} × 4096 + 4 = <strong>{pageTable[2] * 4096 + 4}</strong></p>
        </div>
      </div>
    </div>
  );
}

export default function MemoryManagementPage() {
  const [allocAlgo, setAllocAlgo] = useState<AllocAlgo>("First Fit");
  const [allocRequest, setAllocRequest] = useState(120);
  const partitions = [100, 500, 200, 300, 600];
  const { result: allocResult, chosen } = runAllocationAlgo(allocAlgo, partitions, allocRequest);

  return (
    <div className="section-container space-y-12">
      <div>
        <h1 className="text-3xl font-bold">Memory Management</h1>
        <p className="text-muted-foreground mt-2">How the OS manages main memory for running processes — allocation, protection, and address translation.</p>
      </div>

      {/* ═══ Memory Hierarchy ═══ */}
      <section>
        <div className="sim-card">
          <h2 className="text-lg font-bold mb-4 text-center">Memory Hierarchy</h2>
          <div className="flex flex-col items-center gap-2">
            {hierarchy.map((h, i) => (
              <div key={h.name} className="flex flex-col items-center">
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.15 }}
                  className={`flow-node ${h.color} text-foreground`} style={{ width: `${140 + i * 50}px` }}>
                  <div className="font-bold text-xs">{h.name}</div>
                  <div className="text-[10px] text-muted-foreground">{h.speed} | {h.size}</div>
                </motion.div>
                {i < hierarchy.length - 1 && <ArrowDown className="h-3 w-3 text-muted-foreground my-1" />}
              </div>
            ))}
            <p className="text-xs text-muted-foreground mt-2">↑ Faster & smaller &nbsp;&nbsp; ↓ Slower & larger</p>
          </div>
        </div>
      </section>

      {/* ═══ Memory Management Unit ═══ */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold">Memory Management Unit (MMU)</h2>
        <div className="sim-card space-y-3">
          <p className="text-sm text-muted-foreground">
            The <strong>MMU</strong> is a hardware component that translates <em>logical (virtual) addresses</em> generated by the CPU
            into <em>physical addresses</em> in main memory. Every memory reference passes through the MMU.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 py-4">
            {[
              { label: "CPU", icon: <Cpu className="h-5 w-5" />, bg: "bg-primary/15 border-primary/40" },
              { label: "→ Logical Addr", icon: null, bg: "" },
              { label: "MMU", icon: <MemoryStick className="h-5 w-5" />, bg: "bg-warning/15 border-warning/40" },
              { label: "→ Physical Addr", icon: null, bg: "" },
              { label: "RAM", icon: <HardDrive className="h-5 w-5" />, bg: "bg-accent/15 border-accent/40" },
            ].map((item, i) =>
              item.icon ? (
                <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                  className={`flex flex-col items-center gap-1 border rounded-lg px-4 py-3 ${item.bg}`}>
                  {item.icon}
                  <span className="text-xs font-bold">{item.label}</span>
                </motion.div>
              ) : (
                <ArrowRight key={i} className="h-4 w-4 text-muted-foreground" />
              )
            )}
          </div>
          <div className="text-sm text-muted-foreground space-y-1">
            <p><strong>Key Functions:</strong></p>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li><strong>Address Translation</strong> — Converts logical addresses to physical using page tables or segment tables.</li>
              <li><strong>Memory Protection</strong> — Uses base and limit registers to prevent processes from accessing each other's memory.</li>
              <li><strong>Relocation</strong> — Allows programs to be loaded at any physical address by adding a relocation register value.</li>
              <li><strong>Access Control</strong> — Checks read/write/execute permissions on each memory access.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ═══ Contiguous Memory Allocation ═══ */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold">Contiguous Memory Management Schemes</h2>
        <p className="text-sm text-muted-foreground">Each process occupies a single contiguous block of physical memory.</p>

        {/* Single Contiguous */}
        <div className="sim-card space-y-3">
          <h3 className="font-semibold text-base">1. Single Contiguous Allocation</h3>
          <p className="text-sm text-muted-foreground">
            The simplest scheme — memory is divided into two partitions: one for the <strong>OS</strong> and one for a <strong>single user process</strong>.
            Only one process can reside in memory at a time. Used in early systems like MS-DOS.
          </p>
          <div className="flex gap-0 rounded overflow-hidden border border-border">
            <div className="bg-destructive/20 border-r border-border px-4 py-6 text-center flex-shrink-0" style={{ width: "30%" }}>
              <div className="text-xs font-bold">OS</div>
              <div className="text-[10px] text-muted-foreground">Low Memory</div>
            </div>
            <div className="bg-primary/15 px-4 py-6 text-center flex-grow">
              <div className="text-xs font-bold">User Process</div>
              <div className="text-[10px] text-muted-foreground">Entire remaining memory</div>
            </div>
          </div>
          <div className="text-xs text-muted-foreground space-y-1">
            <p><strong>Advantages:</strong> Simple to implement, no external fragmentation.</p>
            <p><strong>Disadvantages:</strong> Only one process at a time, poor memory utilization, no multiprogramming.</p>
          </div>
        </div>

        {/* Multiple Partitioning */}
        <div className="space-y-4">
          <h3 className="font-semibold text-base">2. Multiple Partitioning</h3>

          {/* Fixed */}
          <div className="sim-card space-y-3">
            <h4 className="font-semibold text-sm">a) Fixed (Static) Partitioning</h4>
            <p className="text-sm text-muted-foreground">
              Memory is divided into a <strong>fixed number of partitions</strong> of predetermined sizes at boot time.
              Each partition holds exactly one process. Partition sizes do not change during execution.
            </p>
            <div className="flex gap-0 rounded overflow-hidden border border-border">
              {[
                { label: "OS", size: "2 MB", bg: "bg-destructive/20" },
                { label: "P1", size: "4 MB", bg: "bg-primary/15" },
                { label: "P2", size: "8 MB", bg: "bg-accent/15" },
                { label: "P3", size: "4 MB", bg: "bg-warning/15" },
                { label: "Empty", size: "8 MB", bg: "bg-muted/40" },
              ].map((p, i) => (
                <div key={i} className={`${p.bg} border-r border-border last:border-r-0 px-2 py-5 text-center flex-1`}>
                  <div className="text-xs font-bold">{p.label}</div>
                  <div className="text-[10px] text-muted-foreground">{p.size}</div>
                </div>
              ))}
            </div>
            <div className="text-xs text-muted-foreground space-y-1">
              <p><strong>Internal Fragmentation:</strong> If a process is smaller than its partition, the leftover space inside the partition is wasted.</p>
              <p><strong>Limitation:</strong> Max number of processes = number of partitions. Large processes may not fit any partition.</p>
            </div>
          </div>

          {/* Dynamic */}
          <div className="sim-card space-y-3">
            <h4 className="font-semibold text-sm">b) Dynamic (Variable) Partitioning</h4>
            <p className="text-sm text-muted-foreground">
              Partitions are created <strong>dynamically</strong> to fit each process exactly. No internal fragmentation,
              but over time, small free gaps appear between allocated blocks — this is <strong>external fragmentation</strong>.
            </p>
            <div className="flex gap-0 rounded overflow-hidden border border-border">
              {[
                { label: "OS", size: "2 MB", bg: "bg-destructive/20" },
                { label: "P1", size: "3 MB", bg: "bg-primary/15" },
                { label: "Hole", size: "1 MB", bg: "bg-muted/50" },
                { label: "P2", size: "5 MB", bg: "bg-accent/15" },
                { label: "Hole", size: "2 MB", bg: "bg-muted/50" },
                { label: "P3", size: "4 MB", bg: "bg-warning/15" },
              ].map((p, i) => (
                <div key={i} className={`${p.bg} border-r border-border last:border-r-0 px-2 py-5 text-center flex-1`}>
                  <div className="text-xs font-bold">{p.label}</div>
                  <div className="text-[10px] text-muted-foreground">{p.size}</div>
                </div>
              ))}
            </div>
            <div className="text-xs text-muted-foreground space-y-1">
              <p><strong>External Fragmentation:</strong> Total free memory may be enough, but it's scattered in non-contiguous holes.</p>
              <p><strong>Solution:</strong> Compaction (see below) or use non-contiguous allocation (paging/segmentation).</p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ Compaction ═══ */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold">Compaction</h2>
        <div className="sim-card space-y-4">
          <p className="text-sm text-muted-foreground">
            <strong>Compaction</strong> is a technique to solve external fragmentation by <em>shuffling</em> all processes to one end of memory,
            combining all free holes into one large contiguous block. It requires dynamic relocation (relocation register).
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-center">Before Compaction</h4>
              <div className="flex flex-col gap-0 rounded overflow-hidden border border-border">
                {[
                  { label: "P1", bg: "bg-primary/15", h: "h-8" },
                  { label: "Hole", bg: "bg-muted/50", h: "h-4" },
                  { label: "P2", bg: "bg-accent/15", h: "h-10" },
                  { label: "Hole", bg: "bg-muted/50", h: "h-6" },
                  { label: "P3", bg: "bg-warning/15", h: "h-8" },
                  { label: "Hole", bg: "bg-muted/50", h: "h-5" },
                ].map((b, i) => (
                  <div key={i} className={`${b.bg} ${b.h} border-b border-border last:border-b-0 flex items-center justify-center text-xs font-mono`}>
                    {b.label}
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-center">After Compaction</h4>
              <div className="flex flex-col gap-0 rounded overflow-hidden border border-border">
                {[
                  { label: "P1", bg: "bg-primary/15", h: "h-8" },
                  { label: "P2", bg: "bg-accent/15", h: "h-10" },
                  { label: "P3", bg: "bg-warning/15", h: "h-8" },
                  { label: "Free Block", bg: "bg-success/15", h: "h-15" },
                ].map((b, i) => (
                  <div key={i} className={`${b.bg} ${b.h} border-b border-border last:border-b-0 flex items-center justify-center text-xs font-mono`}>
                    {b.label}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="text-xs text-muted-foreground space-y-1">
            <p><strong>Cost:</strong> Expensive — requires moving processes in memory and updating all address references.</p>
            <p><strong>Possible only</strong> with dynamic relocation at execution time (relocation register based).</p>
          </div>
        </div>
      </section>

      {/* ═══ Allocation Algorithms ═══ */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold">Memory Allocation Algorithms</h2>
        <p className="text-sm text-muted-foreground">
          When a process requests memory, the OS must choose which free hole (partition) to allocate. Different strategies have different trade-offs.
        </p>

        {/* Algorithm descriptions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { name: "First Fit", desc: "Allocate the first hole that is big enough. Search starts from the beginning. Fast but may leave small holes at the front.", color: "border-l-primary" },
            { name: "Best Fit", desc: "Allocate the smallest hole that is big enough. Searches entire list. Leaves smallest possible leftover fragment.", color: "border-l-success" },
            { name: "Worst Fit", desc: "Allocate the largest available hole. Idea: leftover is big enough to be useful. In practice, performs poorly.", color: "border-l-destructive" },
            { name: "Next Fit", desc: "Like First Fit, but search starts from where the last allocation ended instead of the beginning. More uniform distribution.", color: "border-l-warning" },
            { name: "Quick Fit", desc: "Maintains separate free lists for commonly requested sizes. Very fast allocation but merging adjacent free blocks (coalescing) is expensive.", color: "border-l-accent" },
          ].map((a) => (
            <motion.div key={a.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className={`concept-card border-l-4 ${a.color}`}>
              <h4 className="font-semibold text-sm">{a.name}</h4>
              <p className="text-xs text-muted-foreground mt-1">{a.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Interactive Demo */}
        <div className="sim-card space-y-4">
          <h3 className="font-semibold text-sm">Interactive Allocation Demo</h3>
          <div className="flex flex-wrap items-end gap-4">
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Algorithm</label>
              <select value={allocAlgo} onChange={e => setAllocAlgo(e.target.value as AllocAlgo)}
                className="border border-input rounded px-3 py-1.5 text-sm bg-background">
                {allocAlgos.map(a => <option key={a}>{a}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Request Size (KB)</label>
              <input type="number" value={allocRequest} onChange={e => setAllocRequest(Number(e.target.value))}
                className="border border-input rounded px-3 py-1.5 text-sm bg-background w-24" />
            </div>
          </div>
          <div className="space-y-2">
            <div className="text-xs text-muted-foreground">Memory Partitions (KB): [{partitions.join(", ")}]</div>
            <div className="flex gap-1">
              {allocResult.map((p, i) => (
                <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                  className={`border rounded px-3 py-4 text-center flex-1 ${i === chosen ? "bg-primary/20 border-primary ring-2 ring-primary/30" : p.allocated ? "bg-accent/15 border-accent/40" : "bg-muted/40 border-border"}`}>
                  <div className="text-xs font-bold">{p.size} KB</div>
                  {i === chosen && <div className="text-[10px] text-primary font-semibold mt-1">← Allocated!</div>}
                </motion.div>
              ))}
            </div>
            {chosen < 0 && <p className="text-xs text-destructive font-semibold">No partition large enough for {allocRequest} KB!</p>}
            {chosen >= 0 && (
              <p className="text-xs text-muted-foreground">
                <strong>{allocAlgo}</strong> selected Partition {chosen + 1} ({partitions[chosen]} KB).
                Internal fragmentation: <strong>{partitions[chosen] - allocRequest} KB</strong> wasted.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ═══ Non-Contiguous Schemes ═══ */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold">Non-Contiguous Memory Management Schemes</h2>
        <p className="text-sm text-muted-foreground">
          Processes don't need contiguous physical memory. Their logical address space is divided into pieces mapped to scattered physical locations.
        </p>

        <Tabs defaultValue="paging" className="w-full">
          <TabsList className="w-full justify-start">
            <TabsTrigger value="paging">Paging</TabsTrigger>
            <TabsTrigger value="segmentation">Segmentation</TabsTrigger>
          </TabsList>

          {/* Paging */}
          <TabsContent value="paging" className="space-y-6 mt-4">
            <div className="sim-card">
              <h3 className="font-semibold text-base mb-3">Paging</h3>
              <PagingDemo />
            </div>
          </TabsContent>

          {/* Segmentation */}
          <TabsContent value="segmentation" className="space-y-4 mt-4">
            <div className="sim-card space-y-4">
              <h3 className="font-semibold text-base mb-2">Segmentation</h3>
              <p className="text-sm text-muted-foreground">
                Segmentation divides the logical address space into <strong>variable-sized segments</strong> based on the logical structure of the program:
                code segment, data segment, stack segment, heap segment, etc. Each segment has a <strong>name</strong> (or number) and a <strong>length</strong>.
              </p>
              <p className="text-sm text-muted-foreground">
                A logical address consists of a <strong>&lt;segment-number, offset&gt;</strong> pair.
                The <strong>Segment Table</strong> maps each segment to its physical base address and limit (length).
              </p>

              {/* Segment Table */}
              <div className="border rounded overflow-hidden">
                <div className="grid grid-cols-4 bg-muted px-3 py-2 text-xs font-semibold">
                  <span>Segment</span><span>Name</span><span>Base</span><span>Limit</span>
                </div>
                {[
                  { seg: 0, name: "Code", base: "0x1000", limit: "0x400" },
                  { seg: 1, name: "Data", base: "0x2000", limit: "0x300" },
                  { seg: 2, name: "Stack", base: "0x5000", limit: "0x200" },
                  { seg: 3, name: "Heap", base: "0x3800", limit: "0x500" },
                ].map((s) => (
                  <div key={s.seg} className="grid grid-cols-4 px-3 py-2 text-xs font-mono border-t border-border">
                    <span>{s.seg}</span>
                    <span className="text-primary font-semibold">{s.name}</span>
                    <span>{s.base}</span>
                    <span>{s.limit}</span>
                  </div>
                ))}
              </div>

              <div className="sim-card bg-muted/30">
                <h4 className="font-semibold text-sm mb-2">Address Translation</h4>
                <div className="text-xs font-mono space-y-1">
                  <p>Logical Address: &lt;segment=1, offset=0x0100&gt;</p>
                  <p>Step 1: Look up Segment 1 → Base = 0x2000, Limit = 0x300</p>
                  <p>Step 2: Check offset (0x100) &lt; limit (0x300) → ✅ Valid</p>
                  <p>Step 3: Physical Address = Base + Offset = 0x2000 + 0x0100 = <strong>0x2100</strong></p>
                </div>
              </div>

              <div className="text-xs text-muted-foreground space-y-1">
                <p><strong>Advantages:</strong> Matches programmer's view of memory. Supports sharing and protection per segment.</p>
                <p><strong>Disadvantages:</strong> Causes external fragmentation (segments are variable-sized). More complex than paging.</p>
              </div>

              {/* Paging vs Segmentation */}
              <div className="mt-4">
                <h4 className="font-semibold text-sm mb-2">Paging vs. Segmentation</h4>
                <div className="border rounded overflow-hidden text-xs">
                  <div className="grid grid-cols-3 bg-muted px-3 py-2 font-semibold">
                    <span>Feature</span><span>Paging</span><span>Segmentation</span>
                  </div>
                  {[
                    ["Division", "Fixed-size pages", "Variable-size segments"],
                    ["Fragmentation", "Internal", "External"],
                    ["User Visibility", "Invisible to user", "Visible (logical units)"],
                    ["Address", "Page #, Offset", "Segment #, Offset"],
                    ["Sharing", "Difficult", "Easy (share whole segment)"],
                    ["Table", "Page Table", "Segment Table (base + limit)"],
                  ].map(([feat, paging, seg], i) => (
                    <div key={i} className="grid grid-cols-3 px-3 py-2 border-t border-border">
                      <span className="font-semibold">{feat}</span>
                      <span className="text-muted-foreground">{paging}</span>
                      <span className="text-muted-foreground">{seg}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </section>

      {/* ═══ Mapping: Page Table → Main Memory ═══ */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold">Mapping from Page Table to Main Memory</h2>
        <div className="sim-card space-y-4">
          <p className="text-sm text-muted-foreground">
            When the CPU generates a logical address, it is split into a <strong>page number (p)</strong> and a <strong>page offset (d)</strong>.
            The page number indexes into the <strong>page table</strong> to get the corresponding <strong>frame number (f)</strong>.
            The physical address is formed by concatenating <strong>f</strong> and <strong>d</strong>.
          </p>

          {/* Visual Flow */}
          <div className="flex flex-col items-center gap-3 py-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="border border-primary/40 bg-primary/10 rounded-lg px-6 py-3 text-center">
              <div className="text-xs font-bold">CPU generates Logical Address</div>
              <div className="font-mono text-sm mt-1">| p (page #) | d (offset) |</div>
            </motion.div>
            <ArrowDown className="h-4 w-4 text-muted-foreground" />
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              className="border border-warning/40 bg-warning/10 rounded-lg px-6 py-3 text-center">
              <div className="text-xs font-bold">Page Table Lookup</div>
              <div className="font-mono text-xs mt-1">page_table[p] → frame number <strong>f</strong></div>
            </motion.div>
            <ArrowDown className="h-4 w-4 text-muted-foreground" />
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
              className="border border-accent/40 bg-accent/10 rounded-lg px-6 py-3 text-center">
              <div className="text-xs font-bold">Physical Address Formed</div>
              <div className="font-mono text-sm mt-1">| f (frame #) | d (offset) |</div>
            </motion.div>
            <ArrowDown className="h-4 w-4 text-muted-foreground" />
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
              className="border border-success/40 bg-success/10 rounded-lg px-6 py-3 text-center">
              <div className="text-xs font-bold">Access Physical Memory (RAM)</div>
              <div className="text-xs text-muted-foreground mt-1">Data at frame f, offset d is fetched</div>
            </motion.div>
          </div>

          {/* TLB */}
          <div className="sim-card bg-muted/30">
            <h4 className="font-semibold text-sm mb-2">Translation Lookaside Buffer (TLB)</h4>
            <p className="text-xs text-muted-foreground">
              Since the page table is stored in main memory, every data access requires <strong>two memory accesses</strong> — one for the page table
              and one for the actual data. This is slow.
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              The <strong>TLB</strong> is a small, fast, associative hardware cache that stores recent page-to-frame mappings.
            </p>
            <div className="mt-3 text-xs font-mono space-y-1">
              <p>1. CPU generates logical address (p, d)</p>
              <p>2. Check TLB for page p</p>
              <p className="pl-4">→ <strong>TLB Hit:</strong> Get frame f directly (fast!)</p>
              <p className="pl-4">→ <strong>TLB Miss:</strong> Look up page table in memory, update TLB</p>
              <p>3. Form physical address (f, d) and access memory</p>
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              <strong>Effective Access Time (EAT)</strong> = hit_ratio × (TLB_time + mem_time) + (1 - hit_ratio) × (TLB_time + 2 × mem_time)
            </p>
          </div>

          {/* Page Table Structures */}
          <div className="space-y-3">
            <h4 className="font-semibold text-sm">Page Table Structures</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { name: "Hierarchical (Multi-Level)", desc: "Page table itself is paged. Two-level: outer page table indexes inner page tables. Reduces memory for sparse address spaces." },
                { name: "Hashed Page Table", desc: "Uses a hash function on the page number. Each bucket contains a chain of entries. Good for large, sparse address spaces (64-bit)." },
                { name: "Inverted Page Table", desc: "One entry per physical frame (not per page). Stores (pid, page#) for each frame. Saves memory but searching is slow without hashing." },
              ].map((pt) => (
                <div key={pt.name} className="concept-card">
                  <h5 className="font-semibold text-xs">{pt.name}</h5>
                  <p className="text-[11px] text-muted-foreground mt-1">{pt.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══ Virtual Memory ═══ */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold">Virtual Memory</h2>
        <div className="sim-card space-y-3">
          <p className="text-sm text-muted-foreground">
            Virtual memory allows a process to execute even when it is <strong>not entirely loaded</strong> into physical memory.
            It separates the logical address space from physical memory, using <strong>demand paging</strong> — pages are loaded into memory
            only when they are accessed (on demand).
          </p>
          <div className="text-sm text-muted-foreground space-y-1">
            <p><strong>Key Concepts:</strong></p>
            <ul className="list-disc list-inside space-y-1 pl-2 text-xs">
              <li><strong>Demand Paging:</strong> Pages loaded only when referenced. Uses a valid/invalid bit in the page table.</li>
              <li><strong>Page Fault:</strong> Occurs when a referenced page is not in memory. OS loads the page from disk (swap space).</li>
              <li><strong>Thrashing:</strong> When a process spends more time paging than executing — occurs when working set exceeds available frames.</li>
              <li><strong>Copy-on-Write:</strong> Parent and child share pages after fork(); a page is copied only when one of them writes to it.</li>
              <li><strong>Page Replacement:</strong> When memory is full, the OS must evict a page to make room (FIFO, LRU, Optimal, etc.).</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
