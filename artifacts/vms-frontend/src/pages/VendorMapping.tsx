import { useState } from "react";
import { useVendorMappings, useToggleMapping, useCreateMapping } from "../hooks/use-vendor";
import { DataTable } from "../components/DataTable";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { useRole } from "../contexts/RoleContext";
import * as Dialog from '@radix-ui/react-dialog';
import { X, Upload, Plus, AlertTriangle } from "lucide-react";

export default function VendorMapping() {
  const { data: mappings = [], isLoading } = useVendorMappings();
  const toggleMutation = useToggleMapping();
  const createMutation = useCreateMapping();
  const { isSCM } = useRole();

  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({ skuCode: "", vendorName: "", warehouse: "", unitCost: "", priority: "1" });

  if (!isSCM) return <div className="p-8">Access denied. SCM only.</div>;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      skuCode: formData.skuCode,
      vendorName: formData.vendorName,
      warehouse: formData.warehouse,
      unitCost: parseFloat(formData.unitCost),
      priority: parseInt(formData.priority),
      isActive: true
    }, {
      onSuccess: () => {
        setIsOpen(false);
        setFormData({ skuCode: "", vendorName: "", warehouse: "", unitCost: "", priority: "1" });
      }
    });
  };

  const unmappedCount = 2; // Mock calculation for demo

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Vendor-SKU Mapping</h1>
          <p className="text-muted-foreground mt-1">Manage vendor assignments and priorities.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="gap-2 bg-background shadow-sm" onClick={() => alert("CSV Upload simulated")}>
            <Upload className="w-4 h-4" /> Upload CSV
          </Button>
          <Button onClick={() => setIsOpen(true)} className="gap-2 shadow-md">
            <Plus className="w-4 h-4" /> Add Mapping
          </Button>
        </div>
      </div>

      {unmappedCount > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 flex items-center gap-3 text-amber-800 dark:text-amber-400">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <p className="text-sm font-medium">Warning: You have {unmappedCount} SKUs currently unmapped to any active vendor. PRs containing these SKUs will require manual intervention.</p>
        </div>
      )}

      {isLoading ? (
        <div className="h-32 flex items-center justify-center animate-pulse">Loading mappings...</div>
      ) : (
        <DataTable 
          data={mappings}
          columns={[
            { header: "SKU Code", accessor: (row) => <span className="font-medium">{row.skuCode}</span> },
            { header: "Warehouse", accessor: (row) => row.warehouse },
            { header: "Vendor", accessor: (row) => row.vendorName },
            { header: "Priority", accessor: (row) => `P${row.priority}` },
            { header: "Unit Cost", accessor: (row) => `$${row.unitCost}` },
            { 
              header: "Status", 
              accessor: (row) => (
                <Badge variant={row.isActive ? "success" : "outline"} className={!row.isActive ? "opacity-50" : ""}>
                  {row.isActive ? "Active" : "Inactive"}
                </Badge>
              ) 
            },
            {
              header: "Actions",
              accessor: (row) => (
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => toggleMutation.mutate(row.id)}
                  className={row.isActive ? "text-destructive hover:text-destructive hover:bg-destructive/10" : "text-emerald-600 hover:text-emerald-700"}
                >
                  {row.isActive ? "Deactivate" : "Activate"}
                </Button>
              )
            }
          ]}
        />
      )}

      <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
          <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card border border-border p-6 rounded-2xl shadow-xl w-full max-w-md z-50">
            <div className="flex justify-between items-center mb-6">
              <Dialog.Title className="text-xl font-semibold tracking-tight">Add New Mapping</Dialog.Title>
              <Dialog.Close className="text-muted-foreground hover:bg-muted p-1 rounded-md transition-colors"><X className="w-5 h-5" /></Dialog.Close>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">SKU Code</label>
                  <input required className="w-full px-3 py-2 border rounded-lg bg-muted/30 focus:bg-background focus:ring-2 focus:ring-primary/20 outline-none" value={formData.skuCode} onChange={e => setFormData({...formData, skuCode: e.target.value})} placeholder="e.g. LAP-001" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Warehouse</label>
                  <input required className="w-full px-3 py-2 border rounded-lg bg-muted/30 focus:bg-background focus:ring-2 focus:ring-primary/20 outline-none" value={formData.warehouse} onChange={e => setFormData({...formData, warehouse: e.target.value})} placeholder="WH-001" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Vendor Name</label>
                <input required className="w-full px-3 py-2 border rounded-lg bg-muted/30 focus:bg-background focus:ring-2 focus:ring-primary/20 outline-none" value={formData.vendorName} onChange={e => setFormData({...formData, vendorName: e.target.value})} placeholder="e.g. TechSupplies Ltd" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Unit Cost ($)</label>
                  <input required type="number" min="0" step="0.01" className="w-full px-3 py-2 border rounded-lg bg-muted/30 focus:bg-background focus:ring-2 focus:ring-primary/20 outline-none" value={formData.unitCost} onChange={e => setFormData({...formData, unitCost: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Priority</label>
                  <select required className="w-full px-3 py-2 border rounded-lg bg-muted/30 focus:bg-background focus:ring-2 focus:ring-primary/20 outline-none" value={formData.priority} onChange={e => setFormData({...formData, priority: e.target.value})}>
                    <option value="1">Primary (1)</option>
                    <option value="2">Secondary (2)</option>
                    <option value="3">Backup (3)</option>
                  </select>
                </div>
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t mt-6">
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={createMutation.isPending}>Add Mapping</Button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
