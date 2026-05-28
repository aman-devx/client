import type { Agent } from "./agent.types";
import type { Customer } from "./customer.types";

export type ApiList<T> = { data: T[] };
export type ApiItem<T> = { data: T };

export type Meta = {
  agents: Agent[];
  customers: Customer[];
  statuses: string[];
  priorities: string[];
  sentiments: string[];
};
