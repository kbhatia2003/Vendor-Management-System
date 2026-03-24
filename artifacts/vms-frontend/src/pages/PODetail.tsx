import { useState } from "react";
import { useRoute } from "wouter";
import { usePO, useUpdatePOStatus, useAddPOChatMessage } from "../hooks/use-po";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { StatusBadge } from "../components/StatusBadge";
import { Button } from "../components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "../components/ui/dialog";
import { useRole } from "../contexts/RoleContext";
import { POStatus, ApprovalTier, Role } from "../constants";
import {
  Send, CheckCircle2, XCircle, MessageSquare, ShoppingCart,
  ClipboardCheck, Lock, AlertTriangle,
} from "lucide-react";
import { cn } from "../utils/cn";

export default function PODetail() {
  const [, params] = useRoute("/po/:id");
  const { data: po, isLoading } = usePO(params?.id || "");
  const updateStatus   = useUpdatePOStatus();
  const addMessage     = useAddPOChatMessage();
  const { currentRole, currentUser, isSCM, isVendor, isApprover, isSuperAdmin, isViewer } = useRole();

  const [chatInput,       setChatInput]       = useState("");
  const [rejectOpen,      setRejectOpen]      = useState(false);
  const [rejectReason,    setRejectReason]    = useState("");
  const [rejectSubmitted, setRejectSubmitted] = useState(false);

  if (isLoading) return <div className="p-8 animate-pulse text-muted-foreground">Loading PO details...</div>;
  if (!po)       return <div className="p-8 text-destructive">Purchase order not found.</div>;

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

  // ── Chat visibility rules ──
  // • Vendor: ONLY when status is TWEAKED (negotiation phase)
  // • Approver & Viewer: NEVER
  // • SCM / Super Admin: ALWAYS
  const canSeeChat =
    (isSCM || isSuperAdmin) ||
    (isVendor && po.status === POStatus.TWEAKED);

  // ── Reject handler (vendor must supply reason) ──
  const handleVendorReject = () => {
    if (!rejectReason.trim()) return;
    setRejectSubmitted(true);
    const senderName = currentUser?.name ?? "Vendor";
    // First post the rejection reason as a chat message
    addMessage.mutate(
      { id: po.id, content: `Rejection reason: ${rejectReason.trim()}`, senderName, role: currentRole },
      {
        onSuccess: () => {
          // Then update status
          updateStatus.mutate(
            { id: po.id, status: POStatus.VENDOR_REJECTED },
            {
              onSuccess: () => {
                setRejectOpen(false);
                setRejectReason("");
                setRejectSubmitted(false);
              },
            }
          );
        },
      }
    );
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const senderName = currentUser?.name ?? currentRole;
    addMessage.mutate(
      { id: po.id, content: chatInput, senderName, role: currentRole },
      { onSuccess: () => setChatInput("") }
    );
  };

  const handleAction = (status: POStatus) => updateStatus.mutate({ id: po.id, status });

  // ── Approval Stepper ──
  const isAuto        = po.approvalTier === ApprovalTier.AUTO;
  const approvalSteps = isAuto ? [] : po.approvalTier.split("_");
  const allSteps      = [...approvalSteps, "VENDOR"];

  function getStepState(step: string): "completed" | "current" | "pending" {
    if (step === "VENDOR") {
      if ([POStatus.VENDOR_ACCEPTED, POStatus.CLOSED].includes(po.status as POStatus))                              return "completed";
      if ([POStatus.SENT_TO_VENDOR, POStatus.TWEAKED, POStatus.VENDOR_REJECTED].includes(po.status as POStatus)) return "current";
      return "pending";
    }
    if ([POStatus.VENDOR_ACCEPTED, POStatus.APPROVED, POStatus.SENT_TO_VENDOR, POStatus.CLOSED, POStatus.TWEAKED].includes(po.status as POStatus)) return "completed";
    if (po.status === POStatus.UNDER_INTERNAL_APPROVAL) {
      const currentLevel = po.currentApprovalLevel;
      if (!currentLevel) return "pending";
      const stepNum    = parseInt(step.replace("L", ""));
      const currentNum = parseInt(currentLevel.replace("L", ""));
      if (stepNum < currentNum)  return "completed";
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
              {!isAuto && !isVendor && (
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

          {/* ── Action Buttons ── */}
          <div className="flex flex-wrap gap-2 shrink-0">

            {/* SCM: Draft + AUTO → send directly */}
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

            {/* SCM: Internally approved → send to vendor */}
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

            {/* VENDOR: New order → Accept or Reject (reject opens dialog) */}
            {isVendor && po.status === POStatus.SENT_TO_VENDOR && (
              <>
                <Button
                  variant="outline"
                  className="border-destructive text-destructive hover:bg-destructive hover:text-white w-full sm:w-auto"
                  onClick={() => { setRejectReason(""); setRejectOpen(true); }}
                >
                  <XCircle className="w-4 h-4 mr-1.5" /> Reject
                </Button>
                <Button onClick={() => handleAction(POStatus.VENDOR_ACCEPTED)} className="bg-emerald-600 hover:bg-emerald-700 w-full sm:w-auto">
                  <CheckCircle2 className="w-4 h-4 mr-1.5" /> Accept Order
                </Button>
              </>
            )}

            {/* APPROVER: Approve or reject at their level */}
            {(isApprover && !isSuperAdmin) && po.status === POStatus.UNDER_INTERNAL_APPROVAL && po.currentApprovalLevel === currentRole.split("_")[1] && (
              <>
                <Button variant="outline" className="border-destructive text-destructive w-full sm:w-auto" onClick={() => handleAction(POStatus.VENDOR_REJECTED)}>Reject</Button>
                <Button onClick={() => handleAction(POStatus.APPROVED)} className="w-full sm:w-auto">Approve</Button>
              </>
            )}

            {/* SUPER ADMIN: approve anything under review */}
            {isSuperAdmin && po.status === POStatus.UNDER_INTERNAL_APPROVAL && (
              <>
                <Button variant="outline" className="border-destructive text-destructive w-full sm:w-auto" onClick={() => handleAction(POStatus.VENDOR_REJECTED)}>Reject</Button>
                <Button onClick={() => handleAction(POStatus.APPROVED)} className="w-full sm:w-auto">Approve All</Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── Vendor Rejection Reason Dialog ── */}
      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-5 h-5" /> Reject Purchase Order
            </DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting <strong>{po.id}</strong>. This will be shared with the SCM team.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <label className="text-sm font-medium text-foreground">
              Rejection Reason <span className="text-destructive">*</span>
            </label>
            <textarea
              autoFocus
              rows={4}
              placeholder="e.g. Unable to fulfil due to supply shortage. Delivery timelines cannot be met..."
              className={cn(
                "w-full px-3 py-2.5 rounded-xl border bg-muted/50 focus:bg-background focus:outline-none focus:ring-2 focus:ring-destructive/30 text-sm resize-none transition-all",
                !rejectReason.trim() && rejectSubmitted ? "border-destructive" : "border-border"
              )}
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
            />
            {!rejectReason.trim() && rejectSubmitted && (
              <p className="text-xs text-destructive">A rejection reason is required.</p>
            )}
          </div>

          <DialogFooter className="gap-2 flex-col sm:flex-row">
            <Button variant="outline" onClick={() => setRejectOpen(false)} className="w-full sm:w-auto">
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="w-full sm:w-auto"
              disabled={updateStatus.isPending || addMessage.isPending}
              onClick={handleVendorReject}
            >
              {updateStatus.isPending ? "Submitting..." : "Confirm Rejection"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Approval Journey Stepper ── */}
      {!isVendor && allSteps.length > 0 && (
        <Card>
          <div className="bg-muted/30 px-4 md:px-6 py-3 border-b">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Approval Journey</h3>
          </div>
          <CardContent className="p-4 md:p-6">
            <div className="flex items-start justify-between relative overflow-x-auto gap-2">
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

      {/* ── Vendor TWEAKED context banner ── */}
      {isVendor && po.status === POStatus.TWEAKED && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-sm flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>You have proposed tweaks to this order. Use the chat below to communicate details with the SCM team and await their response.</span>
        </div>
      )}

      {/* ── Line Items + (conditional) Chat ── */}
      <div className={cn("grid grid-cols-1 gap-4 md:gap-6", canSeeChat ? "lg:grid-cols-3" : "")}>

        {/* Line Items Table */}
        <div className={canSeeChat ? "lg:col-span-2" : ""}>
          <Card>
            <CardHeader className="border-b bg-muted/10 py-3 px-4 md:px-6">
              <CardTitle className="text-base flex items-center gap-2">
                <ShoppingCart className="w-4 h-4 text-muted-foreground" />
                Line Items
              </CardTitle>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left min-w-[380px]">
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

        {/* Chat — only shown to SCM/SuperAdmin, or to vendor ONLY when TWEAKED */}
        {canSeeChat && (
          <Card className="flex flex-col h-[400px] lg:h-auto min-h-[320px]">
            <CardHeader className="border-b py-3 px-4">
              <CardTitle className="text-base flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-muted-foreground" />
                Communication
                {isVendor && (
                  <span className="ml-auto text-[10px] font-medium bg-amber-100 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full">
                    Tweak Discussion
                  </span>
                )}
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
                        {isVendor ? (msg.role === Role.VENDOR ? "You" : "SCM Team") : msg.senderName}
                        {" • "}{new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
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
                  placeholder={isVendor ? "Discuss tweak details..." : "Type a message..."}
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
        )}
      </div>

      {/* ── Rejection reason display (if rejected) ── */}
      {po.status === POStatus.VENDOR_REJECTED && po.chatHistory.some(m => m.content.startsWith("Rejection reason:")) && (
        <Card className="border-destructive/30 bg-destructive/5">
          <CardContent className="p-4 flex items-start gap-3">
            <XCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-destructive mb-1">Rejection Reason</p>
              <p className="text-sm text-foreground">
                {po.chatHistory.find(m => m.content.startsWith("Rejection reason:"))?.content.replace("Rejection reason: ", "")}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
