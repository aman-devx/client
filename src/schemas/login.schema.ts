export function validateLogin(email: string, password: string) {
  if (!email.trim()) return "Email is required";
  if (!password.trim()) return "Password is required";
  return "";
}
