import { Badge } from "./ui/badge";
import { PRStatus, POStatus } from "../constants";

export function StatusBadge({ status }: { status: string }) {
  let variant: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" | "info" = "default";
  let label = status.replace(/_/g, " ");

  switch (status) {
    case PRStatus.APPROVED:
    case POStatus.APPROVED:
    case POStatus.VENDOR_ACCEPTED:
      variant = "success";
      break;
    case PRStatus.REJECTED:
    case POStatus.VENDOR_REJECTED:
    case POStatus.CANCELLED:
      variant = "destructive";
      break;
    case PRStatus.PENDING:
    case POStatus.UNDER_INTERNAL_APPROVAL:
      variant = "warning";
      break;
    case POStatus.SENT_TO_VENDOR:
    case PRStatus.MODIFIED:
      variant = "info";
      break;
    case POStatus.TWEAKED:
      variant = "secondary";
      break;
    case POStatus.DRAFT:
    case POStatus.CLOSED:
      variant = "outline";
      break;
  }

  return <Badge variant={variant}>{label}</Badge>;
}
