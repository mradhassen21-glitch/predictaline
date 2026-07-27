import { Machine, MachineStatus, SensorReading, Ticket } from "./types";

function genSeries(base: number, spread: number, points = 24, drift = 0): SensorReading[] {
  const out: SensorReading[] = [];
  let val = base;
  for (let i = 0; i < points; i++) {
    val += (Math.random() - 0.5) * spread + drift;
    const hour = String(6 + Math.floor(i / 2)).padStart(2, "0");
    const min = i % 2 === 0 ? "00" : "30";
    out.push({ t: `${hour}:${min}`, value: Math.round(val * 100) / 100 });
  }
  return out;
}

function machine(
  id: string,
  name: string,
  line: string,
  type: string,
  status: MachineStatus,
  healthScore: number,
  rulDays: number
): Machine {
  const stress = status === "critical" ? 3 : status === "warning" ? 1.6 : 1;
  return {
    id,
    name,
    line,
    type,
    status,
    healthScore,
    rulDays,
    lastUpdated: "il y a 12s",
    sensors: {
      vibration: genSeries(2.2 * stress, 0.6 * stress),
      temperature: genSeries(48 * stress, 3 * stress, 24, status === "critical" ? 0.3 : 0),
      current: genSeries(6.5 * stress, 0.8),
      rpm: genSeries(1450, 20),
    },
  };
}

export const MOCK_MACHINES: Machine[] = [
  machine("M-101", "Presse hydraulique A", "Ligne 1", "Presse", "running", 92, 118),
  machine("M-102", "Convoyeur B2", "Ligne 1", "Convoyeur", "running", 88, 96),
  machine("M-103", "Compresseur C1", "Ligne 2", "Compresseur", "warning", 61, 14),
  machine("M-104", "Moteur asynchrone D4", "Ligne 2", "Moteur", "critical", 27, 3),
  machine("M-105", "Robot soudure E1", "Ligne 3", "Robot", "running", 95, 210),
  machine("M-106", "Pompe hydraulique F2", "Ligne 3", "Pompe", "stopped", 0, 0),
  machine("M-107", "Tour CNC G1", "Ligne 1", "CNC", "warning", 58, 21),
  machine("M-108", "Ventilateur industriel H3", "Ligne 4", "Ventilation", "running", 90, 140),
];

export const MOCK_TICKETS: Ticket[] = [
  {
    id: "T-2041",
    machineId: "M-104",
    machineName: "Moteur asynchrone D4",
    title: "Vibration anormale détectée — dépassement seuil critique",
    severity: "critical",
    status: "open",
    createdAt: "il y a 8 min",
    assignedTo: null,
  },
  {
    id: "T-2040",
    machineId: "M-103",
    machineName: "Compresseur C1",
    title: "Température en hausse constante depuis 3h",
    severity: "high",
    status: "in_progress",
    createdAt: "il y a 1h",
    assignedTo: "K. Bensalem",
  },
  {
    id: "T-2039",
    machineId: "M-107",
    machineName: "Tour CNC G1",
    title: "RUL estimée sous 30 jours",
    severity: "medium",
    status: "in_progress",
    createdAt: "il y a 4h",
    assignedTo: "K. Bensalem",
  },
  {
    id: "T-2035",
    machineId: "M-106",
    machineName: "Pompe hydraulique F2",
    title: "Arrêt planifié — maintenance préventive",
    severity: "low",
    status: "resolved",
    createdAt: "hier",
    assignedTo: "A. Trabelsi",
  },
];

export function getMachineById(id: string): Machine | undefined {
  return MOCK_MACHINES.find((m) => m.id === id);
}
