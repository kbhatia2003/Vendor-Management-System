import { useRoute } from "wouter";
import { usePR, useApprovePR, useUpdatePRLineItem } from "../hooks/use-pr";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { StatusBadge } from "../components/StatusBadge";
import { Button } from "../components/ui/button";
import { useRole } from "../contexts/RoleContext";
import { PRStatus } from "../constants";
import { useState } from "react";
import * as Dialog from '@radix-ui/react-dialog';
import { X } from "lucide-react";

export default function PRDetail() {
  const [, params] = useRoute("/pr/:id");
  const { data: pr, isLoading } = usePR(params?.id || "");
  const { isSCM } = useRole();
  const approveMutation = useApprovePR();
  const updateMutation = useUpdatePRLineItem();

  const [editItem, setEditItem] = useState<{ id: string, qty: number, comment: string } | null>(null);

  if (isLoading) return <div className="p-8 animate-pulse text-muted-foreground">Loading details...</div>;
  if (!pr) return <div className="p-8 text-destructive">PR not found.</div>;

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editItem || !editItem.comment) return;
    
    updateMutation.mutate({
      prId: pr.id,
      itemId: editItem.id,
      qty: editItem.qty,
      comment: editItem.comment
    }, {
      onSuccess: () => setEditItem(null)
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-card p-6 rounded-2xl border shadow-sm">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl font-bold tracking-tight">{pr.id}</h1>
            <StatusBadge status={pr.status} />
          </div>
          <p className="text-muted-foreground">Warehouse: {pr.warehouse} • Created: {new Date(pr.createdDate).toLocaleDateString()}</p>
        </div>
        
        {isSCM && (pr.status === PRStatus.PENDING || pr.status === PRStatus.MODIFIED) && (
          <Button 
            size="lg" 
            className="rounded-xl px-8"
            onClick={() => approveMutation.mutate(pr.id)}
            disabled={approveMutation.isPending}
          >
            {approveMutation.isPending ? "Processing..." : "Approve PR & Generate PO"}
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Line Items</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 text-muted-foreground border-b">
                <tr>
                  <th className="py-3 px-4 font-medium">SKU</th>
                  <th className="py-3 px-4 font-medium">Part ID</th>
                  <th className="py-3 px-4 font-medium text-right">Unit Price</th>
                  <th className="py-3 px-4 font-medium text-center">Quantity</th>
                  <th className="py-3 px-4 font-medium">Comments</th>
                  {isSCM && pr.status !== PRStatus.APPROVED && <th className="py-3 px-4 font-medium text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y">
                {pr.lineItems.map((item) => (
                  <tr key={item.id} className="hover:bg-muted/30 transition-colors">
                    <td className="py-4 px-4 font-medium">{item.skuCode}</td>
                    <td className="py-4 px-4 text-muted-foreground">{item.partId}</td>
                    <td className="py-4 px-4 text-right">${item.mrp.toLocaleString()}</td>
                    <td className="py-4 px-4 text-center">
                      {item.modifiedQty !== undefined ? (
                        <div className="flex items-center justify-center gap-2">
                          <span className="line-through text-muted-foreground opacity-60 text-xs">{item.originalQty}</span>
                          <span className="font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">{item.modifiedQty}</span>
                        </div>
                      ) : (
                        <span>{item.originalQty}</span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-muted-foreground max-w-[200px] truncate" title={item.comment}>
                      {item.comment || "-"}
                    </td>
                    {isSCM && pr.status !== PRStatus.APPROVED && (
                      <td className="py-4 px-4 text-right">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => setEditItem({ id: item.id, qty: item.modifiedQty || item.originalQty, comment: "" })}
                        >
                          Modify
                        </Button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Edit Modal */}
      <Dialog.Root open={!!editItem} onOpenChange={(open) => !open && setEditItem(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 animate-in fade-in" />
          <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card border border-border p-6 rounded-2xl shadow-xl w-full max-w-md z-50 animate-in zoom-in-95">
            <div className="flex justify-between items-center mb-6">
              <Dialog.Title className="text-lg font-semibold">Modify Line Item</Dialog.Title>
              <Dialog.Close className="text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </Dialog.Close>
            </div>
            
            {editItem && (
              <form onSubmit={handleSaveEdit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">New Quantity</label>
                  <input 
                    type="number" 
                    min="1"
                    className="w-full px-4 py-2.5 border rounded-xl bg-background focus:ring-2 focus:ring-primary/20 focus:outline-none"
                    value={editItem.qty}
                    onChange={(e) => setEditItem({...editItem, qty: parseInt(e.target.value)})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Reason for change (Mandatory)</label>
                  <textarea 
                    required
                    className="w-full px-4 py-2.5 border rounded-xl bg-background focus:ring-2 focus:ring-primary/20 focus:outline-none min-h-[100px]"
                    placeholder="E.g., Budget constraints, out of stock..."
                    value={editItem.comment}
                    onChange={(e) => setEditItem({...editItem, comment: e.target.value})}
                  />
                </div>
                <div className="flex justify-end gap-3 mt-6">
                  <Button type="button" variant="outline" onClick={() => setEditItem(null)}>Cancel</Button>
                  <Button type="submit" disabled={!editItem.comment || updateMutation.isPending}>Save Changes</Button>
                </div>
              </form>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

    </div>
  );
}
