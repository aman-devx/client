import { toast as sonner } from "sonner";

export const toast = {
  success: (message: string) => sonner.success(message, { duration: 4000 }),
  error: (message: string) => sonner.error(message, { duration: 5000 }),
  info: (message: string) => sonner.info(message, { duration: 4000 }),
  loading: (message: string) => sonner.loading(message),
  dismiss: (id?: string | number) => sonner.dismiss(id),
};
