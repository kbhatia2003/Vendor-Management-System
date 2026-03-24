import { usePRs } from "../hooks/use-pr";
import { usePOs } from "../hooks/use-po";
import { useRole } from "../contexts/RoleContext";
import { Card, CardContent } from "../components/ui/card";
import { DataTable } from "../components/DataTable";
import { StatusBadge } from "../components/StatusBadge";
import { FileText, ShoppingCart, Clock, AlertCircle } from "lucide-react";
import { useLocation } from "wouter";

export default function Dashboard() {
  const { data: prs = [] } = usePRs();
  const { data: pos = [] } = usePOs();
  const { isVendor } = useRole();
  const [, setLocation] = useLocation();

  const activePOs = pos.filter(po => !["CLOSED", "CANCELLED", "DRAFT"].includes(po.status));
  const pendingPRs = prs.filter(pr => pr.status === "PENDING");
  
  // Vendor sees different metrics
  const vendorActionsPending = pos.filter(po => po.status === "SENT_TO_VENDOR").length;

  const kpis = isVendor ? [
    { label: "Active Orders", value: activePOs.length, icon: ShoppingCart, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Action Required", value: vendorActionsPending, icon: AlertCircle, color: "text-amber-500", bg: "bg-amber-500/10" },
  ] : [
    { label: "Total PRs", value: prs.length, icon: FileText, color: "text-indigo-500", bg: "bg-indigo-500/10" },
    { label: "Pending PRs", value: pendingPRs.length, icon: Clock, color: "text-amber-500", bg: "bg-amber-500/10" },
    { label: "Active POs", value: activePOs.length, icon: ShoppingCart, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { label: "Pending Vendor Actions", value: vendorActionsPending, icon: AlertCircle, color: "text-rose-500", bg: "bg-rose-500/10" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of your supply chain activities.</p>
      </div>

      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-${isVendor ? '2' : '4'} gap-6`}>
        {kpis.map((kpi, i) => (
          <Card key={i} className="border-border/50 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6 flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${kpi.bg} ${kpi.color}`}>
                <kpi.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">{kpi.label}</p>
                <h3 className="text-2xl font-bold text-foreground">{kpi.value}</h3>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {!isVendor && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Recent Purchase Requisitions</h2>
            </div>
            <DataTable 
              data={prs.slice(0, 5)}
              onRowClick={(row) => setLocation(`/pr/${row.id}`)}
              columns={[
                { header: "PR ID", accessor: (row) => <span className="font-medium text-primary">{row.id}</span> },
                { header: "Status", accessor: (row) => <StatusBadge status={row.status} /> },
                { header: "Date", accessor: (row) => new Date(row.createdDate).toLocaleDateString() },
              ]}
            />
          </div>
        )}

        <div className="space-y-4 xl:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Recent Purchase Orders</h2>
          </div>
          <DataTable 
            data={pos.slice(0, 5)}
            onRowClick={(row) => setLocation(`/po/${row.id}`)}
            columns={[
              { header: "PO ID", accessor: (row) => <span className="font-medium text-primary">{row.id}</span> },
              { header: "Vendor", accessor: (row) => row.vendorName },
              { header: "Amount", accessor: (row) => `$${row.amount.toLocaleString()}` },
              { header: "Status", accessor: (row) => <StatusBadge status={row.status} /> },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
