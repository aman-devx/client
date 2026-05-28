import { Badge } from "@/components/ui/badge";
import { titleCase } from "@/lib/utils";

export function PriorityBadge({ priority }: { priority: string }) {
  return <Badge value={titleCase(priority)} />;
}
