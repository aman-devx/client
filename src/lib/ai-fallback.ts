/** Client-side polish when Groq is unavailable */
export function improveTextLocally(field: "title" | "description", text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return trimmed;

  if (field === "title") {
    const sentence = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
    return sentence.endsWith(".") ? sentence.slice(0, -1) : sentence;
  }

  const sentences = trimmed
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1));

  const body = sentences.join(" ");
  if (!body.match(/[.!?]$/)) return `${body}.`;
  return body;
}
