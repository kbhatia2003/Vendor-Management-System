import { usePOs, useUpdatePOStatus } from "../hooks/use-po";
import { useRole } from "../contexts/RoleContext";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { POStatus } from "../constants";
import * as Tabs from '@radix-ui/react-tabs';

export default function Approvals() {
  const { data: pos = [], isLoading } = usePOs();
  const updateStatus = useUpdatePOStatus();
  const { currentRole, isApprover } = useRole();

  if (!isApprover) return <div className="p-8">Access denied. Approvers only.</div>;

  const levelStr = currentRole.split("_")[1]; // "L1", "L2", etc.
  
  const pending = pos.filter(po => po.status === POStatus.UNDER_INTERNAL_APPROVAL && po.currentApprovalLevel === levelStr);
  const history = pos.filter(po => 
    po.status === POStatus.APPROVED || 
    (po.status === POStatus.UNDER_INTERNAL_APPROVAL && po.currentApprovalLevel !== levelStr)
  ); // Simplified history for demo

  if (isLoading) return <div className="animate-pulse p-8">Loading queue...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Approval Queue</h1>
        <p className="text-muted-foreground mt-1">Review items awaiting your approval ({currentRole.replace("_"," ")}).</p>
      </div>

      <Tabs.Root defaultValue="pending" className="w-full">
        <Tabs.List className="flex border-b border-border mb-6">
          <Tabs.Trigger value="pending" className="px-6 py-3 font-medium text-muted-foreground data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary transition-colors">
            Pending Action ({pending.length})
          </Tabs.Trigger>
          <Tabs.Trigger value="history" className="px-6 py-3 font-medium text-muted-foreground data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary transition-colors">
            Approval History
          </Tabs.Trigger>
        </Tabs.List>

        <Tabs.Content value="pending" className="space-y-4 outline-none">
          {pending.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground bg-card rounded-xl border border-dashed">
              You're all caught up! No items pending your approval.
            </div>
          ) : (
            pending.map(po => (
              <Card key={po.id} className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-primary/30 transition-colors shadow-sm">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-bold text-lg">{po.id}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-muted border font-medium uppercase tracking-wider">{po.approvalTier.replace(/_/g, " + ")}</span>
                  </div>
                  <p className="text-muted-foreground text-sm mb-3">Vendor: <span className="font-medium text-foreground">{po.vendorName}</span> • Warehouse: {po.warehouse}</p>
                  <div className="text-2xl font-bold text-primary">${po.amount.toLocaleString()}</div>
                </div>
                <div className="flex gap-3 w-full md:w-auto">
                  <Button variant="outline" className="flex-1 md:flex-none border-destructive text-destructive hover:bg-destructive/10" onClick={() => updateStatus.mutate({id: po.id, status: POStatus.REJECTED})}>
                    Reject
                  </Button>
                  <Button className="flex-1 md:flex-none shadow-md" onClick={() => updateStatus.mutate({id: po.id, status: POStatus.APPROVED})}>
                    Approve Order
                  </Button>
                </div>
              </Card>
            ))
          )}
        </Tabs.Content>
        
        <Tabs.Content value="history" className="outline-none">
           <div className="py-12 text-center text-muted-foreground bg-card rounded-xl border">
              History view simulated.
           </div>
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
}
