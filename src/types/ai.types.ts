export type Sentiment = "positive" | "neutral" | "frustrated" | "angry";

export type AiInsight = {
  id: string;
  ticketId?: string;
  summary: string;
  suggestedPriority: string;
  sentiment: Sentiment | string;
  nextAction: string;
  confidence: number;
  model: string;
  createdAt: string;
  editedAt?: string | null;
};
