import { create } from "zustand";
import { Ticket, TicketStatus } from "./types";
import { MOCK_TICKETS } from "./mockData";

interface TicketStore {
  tickets: Ticket[];
  updateStatus: (id: string, status: TicketStatus) => void;
  assignTo: (id: string, name: string) => void;
}

export const useTicketStore = create<TicketStore>((set) => ({
  tickets: MOCK_TICKETS,
  updateStatus: (id, status) =>
    set((state) => ({
      tickets: state.tickets.map((t) => (t.id === id ? { ...t, status } : t)),
    })),
  assignTo: (id, name) =>
    set((state) => ({
      tickets: state.tickets.map((t) => (t.id === id ? { ...t, assignedTo: name } : t)),
    })),
}));
