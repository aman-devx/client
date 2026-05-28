"use client";

import { useState } from "react";
import { aiService } from "@/services/ai.service";

export function useAI() {
  const [loading, setLoading] = useState(false);

  async function regenerate(ticketId: string, generatedBy?: string | null) {
    setLoading(true);
    try {
      return await aiService.regenerateSummary(ticketId, generatedBy);
    } finally {
      setLoading(false);
    }
  }

  return { loading, regenerate };
}
