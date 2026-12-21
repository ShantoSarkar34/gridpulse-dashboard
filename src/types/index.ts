export type Severity = "critical" | "high" | "medium" | "low";
export type Urgency = "critical" | "warning" | "watch" | "healthy";
export type TicketStatus = "open" | "in_progress" | "closed";

export interface Station {
  station_id: string;
  name: string;
  area: string;
  lat: number;
  lng: number;
  opened_on: string;
  price_per_kwh_bdt: number;
}
export interface Charger {
  charger_id: string;
  station_id: string;
  type: string;
}
export interface RawSession {
  session_id: string;
  charger_id: string;
  station_id: string;
  start: string;
  end: string;
  energy_kwh: number;
  revenue_bdt: number | null;
  payment: string;
}
export interface Session extends RawSession {
  revenue_bdt: number;
  flags: string[];
}
export interface Fault {
  fault_id: string;
  charger_id: string;
  station_id: string;
  code: string;
  severity: Severity;
  reported_at: string;
  resolved_at: string | null;
}
export interface Ticket {
  ticket_id: string;
  fault_id: string;
  technician: string;
  status: TicketStatus;
  created_at: string;
}
export interface RawData {
  stations: Station[];
  chargers: Charger[];
  sessions: RawSession[];
  faults: Fault[];
  tickets: Ticket[];
}
export interface Dataset extends Omit<RawData, "sessions"> {
  sessions: Session[];
}
export interface Filters {
  from: string;
  to: string;
  area: string;
}
