export type Agent = {
  id: string;
  name: string;
  email: string;
  role: "agent" | "admin" | string;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
};
