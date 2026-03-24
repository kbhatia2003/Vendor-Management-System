import { usePRs, useApprovePR } from "../hooks/use-pr";
import { DataTable } from "../components/DataTable";
import { StatusBadge } from "../components/StatusBadge";
import { Button } from "../components/ui/button";
import { useLocation } from "wouter";
import { useRole } from "../contexts/RoleContext";
import { PRStatus } from "../constants";

export default function PRList() {
  const { data: prs = [], isLoading } = usePRs();
  const approveMutation = useApprovePR();
  const [, setLocation] = useLocation();
  const { isSCM } = useRole();

  if (isLoading) return <div className="p-8 text-center text-muted-foreground animate-pulse">Loading PRs...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Purchase Requisitions</h1>
          <p className="text-muted-foreground mt-1">Manage incoming requests from warehouses.</p>
        </div>
        {isSCM && (
          <Button 
            onClick={() => alert("Bulk approve triggered")}
            className="shadow-md"
          >
            Bulk Approve Pending
          </Button>
        )}
      </div>

      <DataTable 
        data={prs}
        onRowClick={(row) => setLocation(`/pr/${row.id}`)}
        columns={[
          { header: "PR ID", accessor: (row) => <span className="font-medium text-primary hover:underline">{row.id}</span> },
          { header: "Warehouse", accessor: (row) => row.warehouse },
          { header: "Status", accessor: (row) => <StatusBadge status={row.status} /> },
          { header: "Created Date", accessor: (row) => new Date(row.createdDate).toLocaleDateString() },
          { 
            header: "Items", 
            accessor: (row) => (
              <span className="text-sm text-muted-foreground">{row.lineItems.length} items</span>
            ) 
          },
          {
            header: "Action",
            accessor: (row) => (
              isSCM && row.status === PRStatus.PENDING ? (
                <Button 
                  size="sm" 
                  variant="outline"
                  className="h-8"
                  onClick={(e) => {
                    e.stopPropagation();
                    approveMutation.mutate(row.id);
                  }}
                  disabled={approveMutation.isPending}
                >
                  Approve
                </Button>
              ) : null
            )
          }
        ]}
      />
    </div>
  );
}
