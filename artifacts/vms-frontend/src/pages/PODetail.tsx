import { useState } from "react";
import { useRoute } from "wouter";
import { usePO, useUpdatePOStatus, useAddPOChatMessage } from "../hooks/use-po";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { StatusBadge } from "../components/StatusBadge";
import { Button } from "../components/ui/button";
import { useRole } from "../contexts/RoleContext";
import { POStatus, Role } from "../constants";
import { Send, CheckCircle2, XCircle, Edit3, MessageSquare, ShoppingCart } from "lucide-react";
import { cn } from "../utils/cn";

export default function PODetail() {
  const [, params] = useRoute("/po/:id");
  const { data: po, isLoading } = usePO(params?.id || "");
  const updateStatus = useUpdatePOStatus();
  const addMessage = useAddPOChatMessage();
  const { currentRole, isSCM, isVendor, isApprover } = useRole();

  const [chatInput, setChatInput] = useState("");

  if (isLoading) return <div className="p-8 animate-pulse text-muted-foreground">Loading details...</div>;
  if (!po) return <div className="p-8 text-destructive">PO not found.</div>;

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    addMessage.mutate({ 
      id: po.id, 
      content: chatInput, 
      senderName: currentRole, 
      role: currentRole 
    }, {
      onSuccess: () => setChatInput("")
    });
  };

  const handleAction = (status: POStatus) => {
    updateStatus.mutate({ id: po.id, status });
  };

  // Approval Stepper Logic
  const tiers = po.approvalTier.split("_");
  const steps = tiers[0] === "AUTO" ? ["AUTO"] : tiers;
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-card p-6 rounded-2xl border shadow-sm flex flex-col lg:flex-row justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl font-bold tracking-tight">{po.id}</h1>
            <StatusBadge status={po.status} />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-2 mt-4 text-sm">
            <div><span className="text-muted-foreground block text-xs uppercase tracking-wider mb-1">Vendor</span><span className="font-medium">{po.vendorName}</span></div>
            <div><span className="text-muted-foreground block text-xs uppercase tracking-wider mb-1">Warehouse</span><span className="font-medium">{po.warehouse}</span></div>
            <div><span className="text-muted-foreground block text-xs uppercase tracking-wider mb-1">Total Amount</span><span className="font-bold text-primary text-lg">${po.amount.toLocaleString()}</span></div>
            <div><span className="text-muted-foreground block text-xs uppercase tracking-wider mb-1">Created</span><span className="font-medium">{new Date(po.createdDate).toLocaleDateString()}</span></div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3 items-end">
          {isSCM && po.status === POStatus.DRAFT && (
            <Button onClick={() => handleAction(POStatus.SENT_TO_VENDOR)} className="gap-2">
              <Send className="w-4 h-4" /> Send to Vendor
            </Button>
          )}
          {isVendor && po.status === POStatus.SENT_TO_VENDOR && (
            <>
              <Button variant="outline" className="border-destructive text-destructive hover:bg-destructive hover:text-white" onClick={() => handleAction(POStatus.VENDOR_REJECTED)}>
                <XCircle className="w-4 h-4 mr-2" /> Reject
              </Button>
              <Button onClick={() => handleAction(POStatus.VENDOR_ACCEPTED)} className="bg-emerald-600 hover:bg-emerald-700">
                <CheckCircle2 className="w-4 h-4 mr-2" /> Accept Order
              </Button>
            </>
          )}
          {isApprover && po.status === POStatus.UNDER_INTERNAL_APPROVAL && po.currentApprovalLevel === currentRole.split("_")[1] && (
             <>
               <Button variant="outline" className="border-destructive text-destructive" onClick={() => handleAction(POStatus.REJECTED)}>Reject</Button>
               <Button onClick={() => handleAction(POStatus.APPROVED)}>Approve</Button>
             </>
          )}
          {po.status === POStatus.APPROVED && isSCM && (
            <Button onClick={() => handleAction(POStatus.CLOSED)}>Mark as Closed</Button>
          )}
        </div>
      </div>

      {/* Approval Stepper (Internal) */}
      {!isVendor && steps.length > 0 && steps[0] !== "AUTO" && (
        <Card className="overflow-hidden">
          <div className="bg-muted/30 px-6 py-4 border-b">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Approval Workflow</h3>
          </div>
          <CardContent className="p-6">
            <div className="flex items-center justify-between relative">
              <div className="absolute left-0 right-0 top-1/2 h-1 bg-muted -translate-y-1/2 z-0" />
              {steps.map((step, idx) => {
                const isCompleted = po.status === POStatus.APPROVED || (po.currentApprovalLevel && parseInt(po.currentApprovalLevel.replace("L","")) > parseInt(step.replace("L","")));
                const isCurrent = po.status === POStatus.UNDER_INTERNAL_APPROVAL && po.currentApprovalLevel === step;
                return (
                  <div key={step} className="relative z-10 flex flex-col items-center gap-2">
                    <div className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border-4 transition-colors bg-card",
                      isCompleted ? "border-emerald-500 text-emerald-500" : isCurrent ? "border-primary text-primary" : "border-muted text-muted-foreground"
                    )}>
                      {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : step}
                    </div>
                    <span className={cn("text-xs font-medium", isCurrent ? "text-primary" : "text-muted-foreground")}>Approver {step}</span>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Line Items */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="border-b bg-muted/10 pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-muted-foreground" />
                Line Items
              </CardTitle>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-muted/30 text-muted-foreground border-b">
                  <tr>
                    <th className="py-3 px-6 font-medium">SKU</th>
                    <th className="py-3 px-6 font-medium text-center">Qty</th>
                    <th className="py-3 px-6 font-medium text-right">Unit Price</th>
                    <th className="py-3 px-6 font-medium text-right text-primary">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {po.lineItems.map((item) => (
                    <tr key={item.id} className="hover:bg-muted/20">
                      <td className="py-4 px-6 font-medium">{item.skuCode}</td>
                      <td className="py-4 px-6 text-center">{item.quantity}</td>
                      <td className="py-4 px-6 text-right">${item.unitCost.toLocaleString()}</td>
                      <td className="py-4 px-6 text-right font-semibold text-primary/90">${item.total.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Chat UI */}
        <Card className="flex flex-col h-[500px]">
          <CardHeader className="border-b py-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-muted-foreground" />
              Communication
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/10">
            {po.chatHistory.length === 0 ? (
              <div className="h-full flex items-center justify-center text-muted-foreground text-sm text-center px-4">
                No messages yet. Start a conversation with the {isVendor ? "SCM team" : "Vendor"}.
              </div>
            ) : (
              po.chatHistory.map(msg => {
                const isMe = msg.role === currentRole || (isSCM && msg.role === Role.SCM);
                return (
                  <div key={msg.id} className={cn("flex flex-col w-full max-w-[85%]", isMe ? "ml-auto items-end" : "mr-auto items-start")}>
                    <span className="text-[10px] text-muted-foreground mb-1 px-1">{msg.senderName} • {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    <div className={cn(
                      "px-4 py-2.5 rounded-2xl text-sm",
                      isMe ? "bg-primary text-primary-foreground rounded-tr-sm" : "bg-card border shadow-sm rounded-tl-sm text-foreground"
                    )}>
                      {msg.content}
                    </div>
                  </div>
                )
              })
            )}
          </CardContent>
          <div className="p-4 border-t bg-card">
            <form onSubmit={handleSendChat} className="flex gap-2">
              <input 
                type="text" 
                placeholder="Type a message..." 
                className="flex-1 px-4 py-2 rounded-xl border bg-muted/50 focus:bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
              />
              <Button type="submit" size="icon" className="rounded-xl shrink-0" disabled={addMessage.isPending || !chatInput.trim()}>
                <Send className="w-4 h-4" />
              </Button>
            </form>
          </div>
        </Card>
      </div>
    </div>
  );
}
