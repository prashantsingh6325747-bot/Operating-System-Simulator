import { motion } from "framer-motion";

export default function MagneticDiskDiagram() {
  const cx = 200, cy = 200;
  const trackRadii = [170, 140, 110, 80];
  const sectorAngles = [0, 60, 120, 180, 240, 300];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="sim-card space-y-4"
    >
      <h2 className="text-xl font-bold">Magnetic Disk Structure</h2>
      <p className="text-sm text-muted-foreground">
        A magnetic disk (HDD) consists of circular platters coated with magnetic material. Data is read/written by a read-write head that moves across the spinning platter.
      </p>

      <div className="flex flex-col lg:flex-row items-center gap-8">
        {/* SVG Diagram */}
        <div className="shrink-0">
          <svg width="400" height="400" viewBox="0 0 400 400" className="max-w-full h-auto">
            {/* Tracks (concentric circles) */}
            {trackRadii.map((r, i) => (
              <circle
                key={`track-${i}`}
                cx={cx} cy={cy} r={r}
                fill="none"
                stroke="hsl(var(--border))"
                strokeWidth="1.5"
                strokeDasharray={i === 1 ? "none" : "none"}
              />
            ))}

            {/* Sector lines */}
            {sectorAngles.map((angle, i) => {
              const rad = (angle * Math.PI) / 180;
              const x1 = cx + 50 * Math.cos(rad);
              const y1 = cy + 50 * Math.sin(rad);
              const x2 = cx + 170 * Math.cos(rad);
              const y2 = cy + 170 * Math.sin(rad);
              return (
                <line key={`sector-${i}`} x1={x1} y1={y1} x2={x2} y2={y2}
                  stroke="hsl(var(--border))" strokeWidth="1" strokeDasharray="4,4" />
              );
            })}

            {/* Center spindle */}
            <circle cx={cx} cy={cy} r="20" fill="hsl(var(--muted))" stroke="hsl(var(--border))" strokeWidth="2" />
            <circle cx={cx} cy={cy} r="6" fill="hsl(var(--primary))" />

            {/* Highlight one sector */}
            <path
              d={`M ${cx + 110 * Math.cos(Math.PI / 3)} ${cy + 110 * Math.sin(Math.PI / 3)}
                  A 110 110 0 0 1 ${cx + 110 * Math.cos(Math.PI * 2 / 3)} ${cy + 110 * Math.sin(Math.PI * 2 / 3)}
                  L ${cx + 80 * Math.cos(Math.PI * 2 / 3)} ${cy + 80 * Math.sin(Math.PI * 2 / 3)}
                  A 80 80 0 0 0 ${cx + 80 * Math.cos(Math.PI / 3)} ${cy + 80 * Math.sin(Math.PI / 3)} Z`}
              fill="hsl(var(--primary) / 0.2)"
              stroke="hsl(var(--primary))"
              strokeWidth="1.5"
            />

            {/* Read/Write arm */}
            <line x1="340" y1="380" x2={cx + 140 * Math.cos(-Math.PI / 6)} y2={cy + 140 * Math.sin(-Math.PI / 6)}
              stroke="hsl(var(--foreground))" strokeWidth="3" strokeLinecap="round" />
            <circle cx={cx + 140 * Math.cos(-Math.PI / 6)} cy={cy + 140 * Math.sin(-Math.PI / 6)} r="6"
              fill="hsl(var(--destructive))" stroke="hsl(var(--foreground))" strokeWidth="1.5" />
            {/* Arm pivot */}
            <circle cx="340" cy="380" r="8" fill="hsl(var(--muted))" stroke="hsl(var(--foreground))" strokeWidth="2" />

            {/* Labels */}
            <text x={cx} y={cy + 4} textAnchor="middle" className="fill-foreground text-[10px] font-bold">Spindle</text>

            {/* Track label */}
            <line x1={cx - 170} y1={cy} x2={cx - 185} y2={cy - 20} stroke="hsl(var(--primary))" strokeWidth="1" />
            <text x={cx - 190} y={cy - 25} textAnchor="end" className="fill-primary text-[10px] font-semibold">Track 0</text>

            <line x1={cx - 140} y1={cy} x2={cx - 155} y2={cy - 45} stroke="hsl(var(--accent))" strokeWidth="1" />
            <text x={cx - 160} y={cy - 50} textAnchor="end" className="fill-accent text-[10px] font-semibold">Track 1</text>

            {/* Sector label */}
            <text x={cx - 30} y={cy + 105} textAnchor="middle" className="fill-primary text-[9px] font-bold">Sector</text>

            {/* R/W Head label */}
            <text x="350" y="370" textAnchor="start" className="fill-foreground text-[10px] font-semibold">Arm</text>
            <text x={cx + 140 * Math.cos(-Math.PI / 6) + 12} y={cy + 140 * Math.sin(-Math.PI / 6) - 8}
              className="fill-destructive text-[9px] font-bold">R/W Head</text>

            {/* Rotation arrow */}
            <path d={`M ${cx + 40} ${cy - 45} A 50 50 0 0 1 ${cx + 50} ${cy - 15}`}
              fill="none" stroke="hsl(var(--warning))" strokeWidth="1.5" markerEnd="url(#arrowhead)" />
            <defs>
              <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
                <polygon points="0 0, 8 3, 0 6" fill="hsl(var(--warning))" />
              </marker>
            </defs>
            <text x={cx + 55} y={cy - 30} className="fill-warning text-[9px] font-bold">Rotation</text>
          </svg>
        </div>

        {/* Component descriptions */}
        <div className="space-y-3 flex-1">
          {[
            { term: "Platter", desc: "Circular disk coated with magnetic material. Data is stored on one or both surfaces. Multiple platters are stacked on the spindle.", color: "border-l-primary" },
            { term: "Track", desc: "Concentric circles on the platter surface. Each track is divided into sectors. Track 0 is the outermost track.", color: "border-l-primary" },
            { term: "Sector", desc: "The smallest unit of storage on a disk (typically 512 bytes or 4 KB). Each sector has an address (CHS or LBA). The highlighted wedge-shaped region in the diagram is one sector.", color: "border-l-accent" },
            { term: "Cylinder", desc: "The set of tracks at the same position across all platters. For example, Track 3 on all surfaces forms Cylinder 3. Reduces head movement during reads.", color: "border-l-warning" },
            { term: "Read/Write Head", desc: "Electromagnetic head that floats nanometers above the platter surface. Reads/writes data by detecting or altering magnetic polarity. One head per surface.", color: "border-l-destructive" },
            { term: "Disk Arm (Actuator)", desc: "Mechanical arm that moves all R/W heads simultaneously across tracks. Controlled by a voice coil motor. Seek time = time to move arm to correct track.", color: "border-l-foreground" },
            { term: "Spindle Motor", desc: "Rotates all platters at constant speed (typically 5400-15000 RPM). Rotational latency = time for desired sector to rotate under the head.", color: "border-l-info" },
          ].map((item) => (
            <div key={item.term} className={`border-l-4 ${item.color} pl-3 py-1`}>
              <h4 className="font-bold text-sm">{item.term}</h4>
              <p className="text-xs text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Access Time Formula */}
      <div className="concept-card text-center space-y-2">
        <h3 className="font-bold text-sm">Disk Access Time Formula</h3>
        <p className="text-sm font-mono text-primary">
          Access Time = Seek Time + Rotational Latency + Transfer Time
        </p>
        <div className="flex flex-wrap justify-center gap-4 text-xs text-muted-foreground">
          <span><strong>Seek Time:</strong> Move head to track</span>
          <span><strong>Rotational Latency:</strong> Wait for sector (avg = ½ rotation)</span>
          <span><strong>Transfer Time:</strong> Read/write the data</span>
        </div>
      </div>
    </motion.div>
  );
}
