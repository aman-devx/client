export const STATUS_OPTIONS = ["open", "pending", "resolved", "closed"];
export const PRIORITY_OPTIONS = ["low", "medium", "high", "urgent"];

export const CATEGORIES = [
  { id: "account-access", name: "Account & Access", department: "Help Desk" },
  { id: "software-apps", name: "Software & Applications", department: "IT Support" },
  { id: "billing", name: "Billing & Subscriptions", department: "Finance Ops" },
  { id: "network", name: "Network & Connectivity", department: "IT Support" },
  { id: "email", name: "Email & Communication", department: "Help Desk" },
  { id: "hardware", name: "Hardware & Devices", department: "IT Support" },
  { id: "security", name: "Security & Compliance", department: "Security Ops" },
];

export function categoryLabel(tag: string) {
  if (!tag || tag === "general") return "General";
  return CATEGORIES.find((c) => c.id === tag)?.name || tag.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
}
