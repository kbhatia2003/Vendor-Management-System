import { usePOs } from "../hooks/use-po";
import { DataTable } from "../components/DataTable";
import { StatusBadge } from "../components/StatusBadge";
import { Badge } from "../components/ui/badge";
import { useLocation } from "wouter";
import { useRole } from "../contexts/RoleContext";

export default function POList() {
  const { data: pos = [], isLoading } = usePOs();
  const [, setLocation] = useLocation();
  const { isVendor } = useRole();

  // If vendor, only show sent/active POs, not drafts
  const filteredPOs = isVendor ? pos.filter(po => po.status !== "DRAFT" && po.status !== "UNDER_INTERNAL_APPROVAL") : pos;

  if (isLoading) return <div className="p-8 text-center text-muted-foreground animate-pulse">Loading POs...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Purchase Orders</h1>
        <p className="text-muted-foreground mt-1">Manage orders and vendor communications.</p>
      </div>

      <DataTable 
        data={filteredPOs}
        onRowClick={(row) => setLocation(`/po/${row.id}`)}
        columns={[
          { header: "PO ID", accessor: (row) => <span className="font-medium text-primary hover:underline">{row.id}</span> },
          { header: "Vendor", accessor: (row) => row.vendorName },
          { header: "Amount", accessor: (row) => <span className="font-medium">${row.amount.toLocaleString()}</span>, className: "text-right" },
          { header: "Status", accessor: (row) => <StatusBadge status={row.status} /> },
          { 
            header: "Tier", 
            accessor: (row) => (
              <Badge variant="outline" className="text-[10px] bg-muted/50 tracking-wider">
                {row.approvalTier.replace(/_/g, " + ")}
              </Badge>
            ) 
          },
          { header: "Date", accessor: (row) => new Date(row.createdDate).toLocaleDateString() },
        ]}
      />
    </div>
  );
}
