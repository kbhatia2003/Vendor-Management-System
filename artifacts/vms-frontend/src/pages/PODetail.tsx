import { useState } from "react";
import { useRoute } from "wouter";
import { usePO, useUpdatePOStatus, useAddPOChatMessage } from "../hooks/use-po";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { StatusBadge } from "../components/StatusBadge";
import { Button } from "../components/ui/button";
import { useRole } from "../contexts/RoleContext";
import { POStatus, ApprovalTier, Role } from "../constants";
import { Send, CheckCircle2, XCircle, MessageSquare, ShoppingCart, ClipboardCheck, Lock } from "lucide-react";
import { cn } from "../utils/cn";

export default function PODetail() {
  const [, params] = useRoute("/po/:id");
  const { data: po, isLoading } = usePO(params?.id || "");
  const updateStatus = useUpdatePOStatus();
  const addMessage = useAddPOChatMessage();
  const { currentRole, isSCM, isVendor, isApprover, isSuperAdmin } = useRole();

  const [chatInput, setChatInput] = useState("");

  if (isLoading) return <div className="p-8 animate-pulse text-muted-foreground">Loading PO details...</div>;
  if (!po) return <div className="p-8 text-destructive">Purchase order not found.</div>;

  // Vendor should not see POs that haven't been sent to them yet
  if (isVendor && ![POStatus.SENT_TO_VENDOR, POStatus.VENDOR_ACCEPTED, POStatus.VENDOR_REJECTED, POStatus.TWEAKED, POStatus.CLOSED].includes(po.status as POStatus)) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center px-4">
        <Lock className="w-12 h-12 text-muted-foreground/30 mb-4" />
        <h2 className="text-lg font-semibold text-foreground mb-1">Order Not Available</h2>
        <p className="text-muted-foreground text-sm max-w-sm">This order is still being processed internally and hasn't been shared with you yet.</p>
      </div>
    );
  }

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    addMessage.mutate({
      id: po.id,
      content: chatInput,
      senderName: currentRole,
      role: currentRole
    }, { onSuccess: () => setChatInput("") });
  };

  const handleAction = (status: POStatus) => updateStatus.mutate({ id: po.id, status });

  // ── Approval Stepper ──
  // Full flow: internal approvals first, then vendor action last
  const isAuto = po.approvalTier === ApprovalTier.AUTO;
  const approvalSteps = isAuto
    ? [] // no internal steps for AUTO
    : po.approvalTier.split("_"); // ["L1"] or ["L1","L2"] or ["L1","L2","L3"]

  const allSteps = [...approvalSteps, "VENDOR"]; // vendor approval is always last

  function getStepState(step: string): "completed" | "current" | "pending" {
    if (step === "VENDOR") {
      if ([POStatus.VENDOR_ACCEPTED, POStatus.CLOSED].includes(po.status as POStatus)) return "completed";
      if ([POStatus.SENT_TO_VENDOR, POStatus.TWEAKED, POStatus.VENDOR_REJECTED].includes(po.status as POStatus)) return "current";
      return "pending";
    }
    // Internal approval step
    if ([POStatus.VENDOR_ACCEPTED, POStatus.APPROVED, POStatus.SENT_TO_VENDOR, POStatus.CLOSED, POStatus.TWEAKED].includes(po.status as POStatus)) return "completed";
    if (po.status === POStatus.UNDER_INTERNAL_APPROVAL) {
      const currentLevel = po.currentApprovalLevel;
      if (!currentLevel) return "pending";
      const stepNum = parseInt(step.replace("L", ""));
      const currentNum = parseInt(currentLevel.replace("L", ""));
      if (stepNum < currentNum) return "completed";
      if (stepNum === currentNum) return "current";
      return "pending";
    }
    return "pending";
  }

  return (
    <div className="space-y-4 md:space-y-6">

      {/* ── Header Card ── */}
      <div className="bg-card p-4 md:p-6 rounded-2xl border shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-3">
              <h1 className="text-xl md:text-2xl font-bold tracking-tight truncate">{po.id}</h1>
              <StatusBadge status={po.status} />
              {!isAuto && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-muted border text-muted-foreground font-medium">
                  {po.approvalTier.replace(/_/g, " + ")}
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-3 text-sm">
              <div>
                <span className="text-muted-foreground block text-[10px] uppercase tracking-wider mb-0.5">Vendor</span>
                <span className="font-medium">{po.vendorName}</span>
              </div>
              <div>
                <span className="text-muted-foreground block text-[10px] uppercase tracking-wider mb-0.5">Warehouse</span>
                <span className="font-medium">{po.warehouse}</span>
              </div>
              <div>
                <span className="text-muted-foreground block text-[10px] uppercase tracking-wider mb-0.5">Total Amount</span>
                <span className="font-bold text-primary text-base md:text-lg">₹{po.amount.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-muted-foreground block text-[10px] uppercase tracking-wider mb-0.5">Created</span>
                <span className="font-medium">{new Date(po.createdDate).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          {/* ── Role-based Action Buttons ── */}
          <div className="flex flex-wrap gap-2 shrink-0">

            {/* SCM: Draft + AUTO → direct send to vendor */}
            {(isSCM || isSuperAdmin) && po.status === POStatus.DRAFT && isAuto && (
              <Button onClick={() => handleAction(POStatus.SENT_TO_VENDOR)} className="gap-2 w-full sm:w-auto">
                <Send className="w-4 h-4" /> Send to Vendor
              </Button>
            )}

            {/* SCM: Draft + non-AUTO → submit for internal approval */}
            {(isSCM || isSuperAdmin) && po.status === POStatus.DRAFT && !isAuto && (
              <Button onClick={() => handleAction(POStatus.UNDER_INTERNAL_APPROVAL)} className="gap-2 w-full sm:w-auto">
                <ClipboardCheck className="w-4 h-4" /> Submit for Approval
              </Button>
            )}

            {/* SCM: After internal approval is done → send to vendor */}
            {(isSCM || isSuperAdmin) && po.status === POStatus.APPROVED && (
              <Button onClick={() => handleAction(POStatus.SENT_TO_VENDOR)} className="gap-2 w-full sm:w-auto">
                <Send className="w-4 h-4" /> Send to Vendor
              </Button>
            )}

            {/* SCM: Vendor accepted → close */}
            {(isSCM || isSuperAdmin) && po.status === POStatus.VENDOR_ACCEPTED && (
              <Button variant="outline" onClick={() => handleAction(POStatus.CLOSED)} className="w-full sm:w-auto">
                Mark as Closed
              </Button>
            )}

            {/* VENDOR: New order → Accept or Reject */}
            {isVendor && po.status === POStatus.SENT_TO_VENDOR && (
              <>
                <Button variant="outline" className="border-destructive text-destructive hover:bg-destructive hover:text-white w-full sm:w-auto" onClick={() => handleAction(POStatus.VENDOR_REJECTED)}>
                  <XCircle className="w-4 h-4 mr-1.5" /> Reject
                </Button>
                <Button onClick={() => handleAction(POStatus.VENDOR_ACCEPTED)} className="bg-emerald-600 hover:bg-emerald-700 w-full sm:w-auto">
                  <CheckCircle2 className="w-4 h-4 mr-1.5" /> Accept Order
                </Button>
              </>
            )}

            {/* APPROVER: Under approval at their level */}
            {(isApprover && !isSuperAdmin) && po.status === POStatus.UNDER_INTERNAL_APPROVAL && po.currentApprovalLevel === currentRole.split("_")[1] && (
              <>
                <Button variant="outline" className="border-destructive text-destructive w-full sm:w-auto" onClick={() => handleAction(POStatus.VENDOR_REJECTED)}>
                  Reject
                </Button>
                <Button onClick={() => handleAction(POStatus.APPROVED)} className="w-full sm:w-auto">
                  Approve
                </Button>
              </>
            )}

            {/* SUPER ADMIN: can approve anything under approval */}
            {isSuperAdmin && po.status === POStatus.UNDER_INTERNAL_APPROVAL && (
              <>
                <Button variant="outline" className="border-destructive text-destructive w-full sm:w-auto" onClick={() => handleAction(POStatus.VENDOR_REJECTED)}>
                  Reject
                </Button>
                <Button onClick={() => handleAction(POStatus.APPROVED)} className="w-full sm:w-auto">
                  Approve All
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── Approval Flow Stepper ── */}
      {!isVendor && allSteps.length > 0 && (
        <Card>
          <div className="bg-muted/30 px-4 md:px-6 py-3 border-b">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Approval Journey</h3>
          </div>
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center justify-between relative overflow-x-auto">
              <div className="absolute left-0 right-0 top-5 h-0.5 bg-muted z-0" />
              {allSteps.map((step) => {
                const state = getStepState(step);
                const label = step === "VENDOR" ? "Vendor" : `Approver ${step}`;
                return (
                  <div key={step} className="relative z-10 flex flex-col items-center gap-1.5 min-w-[70px]">
                    <div className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border-2 bg-card transition-all",
                      state === "completed" ? "border-emerald-500 text-emerald-500 bg-emerald-50" :
                      state === "current"   ? "border-primary text-primary bg-primary/10 ring-4 ring-primary/20" :
                                             "border-muted text-muted-foreground"
                    )}>
                      {state === "completed" ? <CheckCircle2 className="w-5 h-5" /> : step === "VENDOR" ? "V" : step}
                    </div>
                    <span className={cn("text-[11px] font-medium text-center", state === "current" ? "text-primary" : "text-muted-foreground")}>
                      {label}
                    </span>
                    {state === "current" && <span className="text-[9px] text-primary font-medium">← Now</span>}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── Line Items + Chat ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">

        {/* Line Items Table */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="border-b bg-muted/10 py-3 px-4 md:px-6">
              <CardTitle className="text-base flex items-center gap-2">
                <ShoppingCart className="w-4 h-4 text-muted-foreground" />
                Line Items
              </CardTitle>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left min-w-[400px]">
                <thead className="bg-muted/30 text-muted-foreground border-b">
                  <tr>
                    <th className="py-3 px-4 md:px-6 font-medium">SKU</th>
                    <th className="py-3 px-4 font-medium text-center">Qty</th>
                    <th className="py-3 px-4 font-medium text-right">Unit Price</th>
                    <th className="py-3 px-4 md:px-6 font-medium text-right text-primary">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {po.lineItems.map((item) => (
                    <tr key={item.id} className="hover:bg-muted/20">
                      <td className="py-3 px-4 md:px-6 font-medium">{item.skuCode}</td>
                      <td className="py-3 px-4 text-center">{item.quantity}</td>
                      <td className="py-3 px-4 text-right">₹{item.unitCost.toLocaleString()}</td>
                      <td className="py-3 px-4 md:px-6 text-right font-semibold text-primary/90">₹{item.total.toLocaleString()}</td>
                    </tr>
                  ))}
                  <tr className="bg-muted/20 font-bold">
                    <td colSpan={3} className="py-3 px-4 md:px-6 text-right text-sm text-muted-foreground">Total</td>
                    <td className="py-3 px-4 md:px-6 text-right text-primary">₹{po.amount.toLocaleString()}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Chat */}
        <Card className="flex flex-col h-[420px] lg:h-auto min-h-[320px]">
          <CardHeader className="border-b py-3 px-4">
            <CardTitle className="text-base flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-muted-foreground" />
              Communication
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-3 space-y-3 bg-muted/10">
            {po.chatHistory.length === 0 ? (
              <div className="h-full flex items-center justify-center text-muted-foreground text-sm text-center px-4">
                No messages yet. Start a conversation.
              </div>
            ) : (
              po.chatHistory.map(msg => {
                const isMe = msg.role === currentRole || (isSCM && msg.role === Role.SCM);
                return (
                  <div key={msg.id} className={cn("flex flex-col max-w-[88%]", isMe ? "ml-auto items-end" : "mr-auto items-start")}>
                    <span className="text-[10px] text-muted-foreground mb-1 px-1">
                      {isVendor ? (msg.role === Role.VENDOR ? "You" : "SCM Team") : msg.senderName} •{" "}
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                    <div className={cn(
                      "px-3 py-2 rounded-2xl text-sm leading-relaxed",
                      isMe ? "bg-primary text-primary-foreground rounded-tr-sm" : "bg-card border shadow-sm rounded-tl-sm"
                    )}>
                      {msg.content}
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
          <div className="p-3 border-t bg-card">
            <form onSubmit={handleSendChat} className="flex gap-2">
              <input
                type="text"
                placeholder="Type a message..."
                className="flex-1 px-3 py-2 rounded-xl border bg-muted/50 focus:bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm"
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
