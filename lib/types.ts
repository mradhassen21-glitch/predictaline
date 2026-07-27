export type MachineStatus = "running" | "warning" | "critical" | "stopped";

export type SensorType = "vibration" | "temperature" | "current" | "rpm";

export interface SensorReading {
  t: string; // timestamp label (e.g. "14:32")
  value: number;
}

export interface Machine {
  id: string;
  name: string;
  line: string;
  type: string;
  status: MachineStatus;
  healthScore: number; // 0-100
  rulDays: number; // remaining useful life, days
  lastUpdated: string;
  sensors: {
    vibration: SensorReading[];
    temperature: SensorReading[];
    current: SensorReading[];
    rpm: SensorReading[];
  };
}

export type TicketSeverity = "low" | "medium" | "high" | "critical";
export type TicketStatus = "open" | "in_progress" | "resolved";

export interface Ticket {
  id: string;
  machineId: string;
  machineName: string;
  title: string;
  severity: TicketSeverity;
  status: TicketStatus;
  createdAt: string;
  assignedTo: string | null;
}
