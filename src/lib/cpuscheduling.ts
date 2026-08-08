export interface Process {
  id: string;
  arrival: number;
  burst: number;
  priority: number;
}

export interface Result {
  id: string;
  start: number;
  end: number;
  waiting: number;
  turnaround: number;
  completion: number;
}

export interface GanttBlock {
  id: string;
  start: number;
  end: number;
}

export interface ProcessStateSnapshot {
  time: number;
  states: Record<string, "New" | "Ready" | "Running" | "Waiting" | "Terminated">;
}

export interface SimResult {
  gantt: GanttBlock[];
  results: Result[];
  stateTimeline: ProcessStateSnapshot[];
}

function buildTimeline(procs: Process[], gantt: GanttBlock[], results: Result[]): ProcessStateSnapshot[] {
  if (gantt.length === 0) return [];
  const totalTime = Math.max(...gantt.map((g) => g.end));
  const timeline: ProcessStateSnapshot[] = [];

  // Sample at key time points only to keep table manageable
  const keyTimes = new Set<number>();
  gantt.forEach((b) => { keyTimes.add(b.start); keyTimes.add(b.end); });
  procs.forEach((p) => keyTimes.add(p.arrival));
  const times = [...keyTimes].sort((a, b) => a - b).filter((t) => t <= totalTime);

  for (const t of times) {
    const states: Record<string, "New" | "Ready" | "Running" | "Waiting" | "Terminated"> = {};
    for (const p of procs) {
      const res = results.find((r) => r.id === p.id);
      if (!res) { states[p.id] = "New"; continue; }
      if (t < p.arrival) { states[p.id] = "New"; continue; }
      if (t >= res.completion) { states[p.id] = "Terminated"; continue; }
      // Check if running at time t
      const running = gantt.some((b) => b.id === p.id && b.start <= t && b.end > t);
      if (running) { states[p.id] = "Running"; }
      else if (t >= p.arrival && t < res.completion) { states[p.id] = "Ready"; }
      else { states[p.id] = "Ready"; }
    }
    timeline.push({ time: t, states });
  }
  return timeline;
}

export function simulate(procs: Process[], algo: string, quantum: number): SimResult {
  if (procs.length === 0) return { gantt: [], results: [], stateTimeline: [] };

  const ps = procs.map((p) => ({ ...p, remaining: p.burst, completed: false, startTime: -1, endTime: -1 }));
  const gantt: GanttBlock[] = [];
  let time = 0;
  const maxTime = ps.reduce((s, p) => s + p.burst + p.arrival, 0) + 10;

  if (algo === "FCFS") {
    const sorted = [...ps].sort((a, b) => a.arrival - b.arrival);
    for (const p of sorted) {
      if (time < p.arrival) time = p.arrival;
      gantt.push({ id: p.id, start: time, end: time + p.burst });
      p.startTime = time;
      p.endTime = time + p.burst;
      time += p.burst;
    }
  } else if (algo === "SJF") {
    const done: typeof ps = [];
    while (done.length < ps.length && time < maxTime) {
      const available = ps.filter((p) => !p.completed && p.arrival <= time);
      if (available.length === 0) { time++; continue; }
      available.sort((a, b) => a.burst - b.burst);
      const p = available[0];
      gantt.push({ id: p.id, start: time, end: time + p.burst });
      p.startTime = time; p.endTime = time + p.burst; p.completed = true; time += p.burst; done.push(p);
    }
  } else if (algo === "LJF") {
    const done: typeof ps = [];
    while (done.length < ps.length && time < maxTime) {
      const available = ps.filter((p) => !p.completed && p.arrival <= time);
      if (available.length === 0) { time++; continue; }
      available.sort((a, b) => b.burst - a.burst);
      const p = available[0];
      gantt.push({ id: p.id, start: time, end: time + p.burst });
      p.startTime = time; p.endTime = time + p.burst; p.completed = true; time += p.burst; done.push(p);
    }
  } else if (algo === "SRTF") {
    while (ps.some((p) => !p.completed) && time < maxTime) {
      const available = ps.filter((p) => !p.completed && p.arrival <= time);
      if (available.length === 0) { time++; continue; }
      available.sort((a, b) => a.remaining - b.remaining);
      const p = available[0];
      if (p.startTime === -1) p.startTime = time;
      const last = gantt[gantt.length - 1];
      if (last && last.id === p.id && last.end === time) { last.end = time + 1; } else { gantt.push({ id: p.id, start: time, end: time + 1 }); }
      p.remaining--; time++;
      if (p.remaining === 0) { p.completed = true; p.endTime = time; }
    }
  } else if (algo === "LRTF") {
    while (ps.some((p) => !p.completed) && time < maxTime) {
      const available = ps.filter((p) => !p.completed && p.arrival <= time);
      if (available.length === 0) { time++; continue; }
      available.sort((a, b) => b.remaining - a.remaining);
      const p = available[0];
      if (p.startTime === -1) p.startTime = time;
      const last = gantt[gantt.length - 1];
      if (last && last.id === p.id && last.end === time) { last.end = time + 1; } else { gantt.push({ id: p.id, start: time, end: time + 1 }); }
      p.remaining--; time++;
      if (p.remaining === 0) { p.completed = true; p.endTime = time; }
    }
  } else if (algo === "Round Robin") {
    const q = quantum || 2;
    const queue: typeof ps[0][] = [];
    const sorted = [...ps].sort((a, b) => a.arrival - b.arrival);
    let idx = 0;
    while (idx < sorted.length && sorted[idx].arrival <= time) { queue.push(sorted[idx]); idx++; }
    while (queue.length > 0 || idx < sorted.length) {
      if (queue.length === 0 && idx < sorted.length) { time = sorted[idx].arrival; while (idx < sorted.length && sorted[idx].arrival <= time) { queue.push(sorted[idx]); idx++; } }
      if (queue.length === 0) break;
      const p = queue.shift()!;
      if (p.startTime === -1) p.startTime = time;
      const execTime = Math.min(q, p.remaining);
      gantt.push({ id: p.id, start: time, end: time + execTime });
      p.remaining -= execTime; time += execTime;
      while (idx < sorted.length && sorted[idx].arrival <= time) { queue.push(sorted[idx]); idx++; }
      if (p.remaining > 0) { queue.push(p); } else { p.completed = true; p.endTime = time; }
    }
  } else if (algo === "Priority") {
    while (ps.some((p) => !p.completed) && time < maxTime) {
      const available = ps.filter((p) => !p.completed && p.arrival <= time);
      if (available.length === 0) { time++; continue; }
      available.sort((a, b) => a.priority - b.priority);
      const p = available[0];
      gantt.push({ id: p.id, start: time, end: time + p.burst });
      p.startTime = time; p.endTime = time + p.burst; p.completed = true; time += p.burst;
    }
  } else if (algo === "HRRN") {
    while (ps.some((p) => !p.completed) && time < maxTime) {
      const available = ps.filter((p) => !p.completed && p.arrival <= time);
      if (available.length === 0) { time++; continue; }
      available.sort((a, b) => {
        const rrA = ((time - a.arrival) + a.burst) / a.burst;
        const rrB = ((time - b.arrival) + b.burst) / b.burst;
        return rrB - rrA;
      });
      const p = available[0];
      gantt.push({ id: p.id, start: time, end: time + p.burst });
      p.startTime = time; p.endTime = time + p.burst; p.completed = true; time += p.burst;
    }
  }

  const results: Result[] = ps.map((p) => {
    const original = procs.find((o) => o.id === p.id)!;
    const completion = p.endTime;
    const turnaround = completion - original.arrival;
    const waiting = turnaround - original.burst;
    return { id: p.id, start: p.startTime, end: p.endTime, waiting, turnaround, completion };
  });

  const stateTimeline = buildTimeline(procs, gantt, results);
  return { gantt, results, stateTimeline };
}

export const ALL_ALGORITHMS = ["FCFS", "SJF", "LJF", "SRTF", "LRTF", "Round Robin", "Priority", "HRRN"];

export const colors = [
  "bg-primary/70", "bg-accent/70", "bg-success/70", "bg-warning/70",
  "bg-info/70", "bg-destructive/70", "bg-primary/50", "bg-accent/50",
  "bg-success/50", "bg-warning/50",
];
