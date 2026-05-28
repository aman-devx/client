export function validateComment(body: string) {
  if (!body.trim()) return "Comment is required";
  return "";
}
