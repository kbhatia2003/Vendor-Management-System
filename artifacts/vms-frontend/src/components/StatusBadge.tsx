import { Badge } from "./ui/badge";
import { PRStatus, POStatus } from "../constants";
import { useRole } from "../contexts/RoleContext";

// Labels seen by internal users (SCM, Approver, Super Admin, Viewer)
const INTERNAL_LABELS: Record<string, string> = {
  [POStatus.DRAFT]:                   "Draft",
  [POStatus.UNDER_INTERNAL_APPROVAL]: "Under Approval",
  [POStatus.APPROVED]:                "Internally Approved",
  [POStatus.SENT_TO_VENDOR]:          "Sent to Vendor",
  [POStatus.VENDOR_ACCEPTED]:         "Vendor Accepted",
  [POStatus.VENDOR_REJECTED]:         "Vendor Rejected",
  [POStatus.TWEAKED]:                 "Tweaked",
  [POStatus.CLOSED]:                  "Closed",
  [POStatus.CANCELLED]:               "Cancelled",
  [PRStatus.PENDING]:                 "Pending",
  [PRStatus.APPROVED]:                "Approved",
  [PRStatus.REJECTED]:                "Rejected",
  [PRStatus.MODIFIED]:                "Modified",
};

// Labels seen by Vendor — no internal jargon
const VENDOR_LABELS: Record<string, string> = {
  [POStatus.SENT_TO_VENDOR]:  "New Order",
  [POStatus.VENDOR_ACCEPTED]: "Accepted",
  [POStatus.VENDOR_REJECTED]: "Rejected",
  [POStatus.TWEAKED]:         "Tweaked",
  [POStatus.APPROVED]:        "Confirmed",
  [POStatus.CLOSED]:          "Completed",
  [POStatus.CANCELLED]:       "Cancelled",
};

export function StatusBadge({ status }: { status: string }) {
  const { isVendor } = useRole();

  const label = isVendor
    ? (VENDOR_LABELS[status] ?? status.replace(/_/g, " "))
    : (INTERNAL_LABELS[status] ?? status.replace(/_/g, " "));

  let variant: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" | "info" = "default";

  switch (status) {
    case PRStatus.APPROVED:
    case POStatus.APPROVED:
    case POStatus.VENDOR_ACCEPTED:
    case POStatus.CLOSED:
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
      variant = "outline";
      break;
  }

  return <Badge variant={variant}>{label}</Badge>;
}
