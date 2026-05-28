import { Badge } from "@/components/ui/badge";
import { titleCase } from "@/lib/utils";

export function SentimentBadge({ sentiment }: { sentiment: string }) {
  return <Badge value={titleCase(sentiment)} />;
}
