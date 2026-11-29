export type TicketStatus = "Open" | "Assigned" | "In Progress" | "Resolved" | "Closed" | "Reopened";
export type TicketPriority = "Low" | "Medium" | "High" | "Critical";
export type SlaState = "ok" | "warn" | "breach" | "done";

export interface MockTicket {
  id: string;
  title: string;
  cat: string;
  catLabel: string;
  catIcon: string;
  loc: string;
  prio: TicketPriority;
  status: TicketStatus;
  statusGroup: "pending" | "progress" | "resolved" | "fixed" | "notfixed";
  name: string;
  role: string;
  staff: string;
  dept: string;
  sla: string;
  pct: number;
  state: SlaState;
  when: string;
  sub?: string;
  tags?: string[];
}

export interface AuditEvent {
  time: string;
  label: string;
  color: "indigo" | "sky" | "emerald";
  filled?: boolean;
}
