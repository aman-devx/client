"use client";

import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export function AiRegenerateButton({ loading, onClick }: { loading?: boolean; onClick: () => void }) {
  return (
    <Button variant="secondary" size="sm" onClick={onClick} disabled={loading}>
      {loading ? <Spinner className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
      {loading ? "Generating..." : "Regenerate"}
    </Button>
  );
}
