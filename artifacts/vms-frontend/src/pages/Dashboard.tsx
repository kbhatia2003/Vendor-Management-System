import { usePRs } from "../hooks/use-pr";
import { usePOs, useUpdatePOStatus } from "../hooks/use-po";
import { useRole } from "../contexts/RoleContext";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { DataTable } from "../components/DataTable";
import { StatusBadge } from "../components/StatusBadge";
import { POStatus } from "../constants";
import { FileText, ShoppingCart, Clock, AlertCircle, CheckCircle, XCircle, Users, TrendingUp, Eye, Lock } from "lucide-react";
import { useLocation } from "wouter";
import { cn } from "../utils/cn";

function KPICard({ label, value, icon: Icon, color, bg }: { label: string; value: number | string; icon: React.ElementType; color: string; bg: string }) {
  return (
    <Card className="border-border/50 shadow-sm hover:shadow-md transition-all duration-200">
      <CardContent className="p-6 flex items-center gap-4">
        <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center shrink-0", bg, color)}>
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <h3 className="text-2xl font-bold text-foreground">{value}</h3>
        </div>
      </CardContent>
    </Card>
  );
}

function SectionHeader({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="mb-2">
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      <p className="text-muted-foreground mt-1 text-sm">{sub}</p>
    </div>
  );
}

/* ────────────────────────────────────────────────
   SUPER ADMIN DASHBOARD
──────────────────────────────────────────────── */
function SuperAdminDashboard() {
  const { data: prs = [] } = usePRs();
  const { data: pos = [] } = usePOs();
  const [, setLocation] = useLocation();

  const kpis = [
    { label: "Total PRs",      value: prs.length,  icon: FileText,    color: "text-purple-600", bg: "bg-purple-100" },
    { label: "Total POs",      value: pos.length,  icon: ShoppingCart,color: "text-indigo-600", bg: "bg-indigo-100" },
    { label: "Active Vendors", value: 5,            icon: Users,       color: "text-cyan-600",   bg: "bg-cyan-100"   },
    { label: "System Users",   value: 5,            icon: TrendingUp,  color: "text-emerald-600",bg: "bg-emerald-100"},
  ];

  return (
    <div className="space-y-8">
      <SectionHeader title="System Administration" sub="Full system access — all modules, all data." />

      <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl text-purple-700 text-sm font-medium flex items-center gap-2">
        <ShieldIcon /> You are logged in as Super Admin with unrestricted access to all modules.
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k, i) => <KPICard key={i} {...k} />)}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">All Purchase Requisitions</h2>
          <DataTable
            data={prs}
            onRowClick={(r) => setLocation(`/pr/${r.id}`)}
            columns={[
              { header: "PR ID",     accessor: (r) => <span className="font-medium text-primary">{r.id}</span> },
              { header: "Warehouse", accessor: (r) => r.warehouse },
              { header: "Status",    accessor: (r) => <StatusBadge status={r.status} /> },
            ]}
          />
        </div>
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">All Purchase Orders</h2>
          <DataTable
            data={pos}
            onRowClick={(r) => setLocation(`/po/${r.id}`)}
            columns={[
              { header: "PO ID",   accessor: (r) => <span className="font-medium text-primary">{r.id}</span> },
              { header: "Vendor",  accessor: (r) => r.vendorName },
              { header: "Amount",  accessor: (r) => `₹${r.amount.toLocaleString()}` },
              { header: "Status",  accessor: (r) => <StatusBadge status={r.status} /> },
            ]}
          />
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────
   SOURCING / SCM DASHBOARD
──────────────────────────────────────────────── */
function SCMDashboard() {
  const { data: prs = [] } = usePRs();
  const { data: pos = [] } = usePOs();
  const [, setLocation] = useLocation();

  const pendingPRs        = prs.filter(pr => pr.status === "PENDING");
  const activePOs         = pos.filter(po => !["CLOSED","CANCELLED","DRAFT"].includes(po.status));
  const pendingVendorActs = pos.filter(po => po.status === "SENT_TO_VENDOR");

  const kpis = [
    { label: "Total PRs",             value: prs.length,          icon: FileText,    color: "text-indigo-600", bg: "bg-indigo-100" },
    { label: "Pending Review",        value: pendingPRs.length,   icon: Clock,       color: "text-amber-600",  bg: "bg-amber-100"  },
    { label: "Active POs",            value: activePOs.length,    icon: ShoppingCart,color: "text-emerald-600",bg: "bg-emerald-100"},
    { label: "Awaiting Vendor Reply", value: pendingVendorActs.length, icon: AlertCircle, color: "text-rose-600", bg: "bg-rose-100"},
  ];

  return (
    <div className="space-y-8">
      <SectionHeader title="Supply Chain Overview" sub="Manage purchase requisitions, POs, and vendor coordination." />

      {pendingPRs.length > 0 && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-700 text-sm font-medium flex items-center gap-2">
          <Clock className="w-4 h-4" /> {pendingPRs.length} PR{pendingPRs.length > 1 ? "s" : ""} pending your review and approval.
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k, i) => <KPICard key={i} {...k} />)}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Recent Purchase Requisitions</h2>
            <Button variant="outline" size="sm" onClick={() => setLocation("/pr")}>View All</Button>
          </div>
          <DataTable
            data={prs.slice(0, 5)}
            onRowClick={(r) => setLocation(`/pr/${r.id}`)}
            columns={[
              { header: "PR ID",     accessor: (r) => <span className="font-medium text-primary">{r.id}</span> },
              { header: "Warehouse", accessor: (r) => r.warehouse },
              { header: "Status",    accessor: (r) => <StatusBadge status={r.status} /> },
              { header: "Date",      accessor: (r) => new Date(r.createdDate).toLocaleDateString() },
            ]}
          />
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Recent Purchase Orders</h2>
            <Button variant="outline" size="sm" onClick={() => setLocation("/po")}>View All</Button>
          </div>
          <DataTable
            data={pos.slice(0, 5)}
            onRowClick={(r) => setLocation(`/po/${r.id}`)}
            columns={[
              { header: "PO ID",   accessor: (r) => <span className="font-medium text-primary">{r.id}</span> },
              { header: "Vendor",  accessor: (r) => r.vendorName },
              { header: "Amount",  accessor: (r) => `₹${r.amount.toLocaleString()}` },
              { header: "Status",  accessor: (r) => <StatusBadge status={r.status} /> },
            ]}
          />
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────
   APPROVER DASHBOARD
──────────────────────────────────────────────── */
function ApproverDashboard() {
  const { data: pos = [] } = usePOs();
  const { currentRole } = useRole();
  const updateStatus = useUpdatePOStatus();
  const [, setLocation] = useLocation();

  const levelStr = currentRole.includes("_") ? currentRole.split("_")[1] : "L1";
  const pendingApprovals = pos.filter(po => po.status === POStatus.UNDER_INTERNAL_APPROVAL && po.currentApprovalLevel === levelStr);
  const approved = pos.filter(po => po.status === POStatus.APPROVED);
  const totalAmount = pendingApprovals.reduce((s, po) => s + po.amount, 0);

  const kpis = [
    { label: "Pending My Approval", value: pendingApprovals.length, icon: Clock,        color: "text-amber-600",  bg: "bg-amber-100"  },
    { label: "Approved This Week",  value: approved.length,          icon: CheckCircle, color: "text-emerald-600",bg: "bg-emerald-100"},
    { label: "Rejected",            value: 0,                        icon: XCircle,     color: "text-rose-600",   bg: "bg-rose-100"   },
    { label: "Total Value Pending", value: `₹${totalAmount.toLocaleString()}`, icon: TrendingUp, color: "text-indigo-600", bg: "bg-indigo-100" },
  ];

  return (
    <div className="space-y-8">
      <SectionHeader title="Approval Queue" sub={`Review and approve purchase orders assigned to you (${currentRole.replace(/_/g," ")}).`} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k, i) => <KPICard key={i} {...k} />)}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Orders Awaiting Your Approval</h2>
          <Button variant="outline" size="sm" onClick={() => setLocation("/approvals")}>Full Queue</Button>
        </div>

        {pendingApprovals.length === 0 ? (
          <div className="py-16 text-center bg-card border border-dashed rounded-xl text-muted-foreground">
            <CheckCircle className="w-10 h-10 mx-auto mb-3 text-emerald-500" />
            <p className="font-medium">All clear! No pending approvals.</p>
          </div>
        ) : (
          pendingApprovals.map(po => (
            <Card key={po.id} className="p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-primary/30 transition-colors shadow-sm">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-bold text-lg">{po.id}</span>
                  <StatusBadge status={po.status} />
                  <span className="text-xs px-2 py-0.5 rounded-full bg-muted border text-muted-foreground font-medium">{po.approvalTier.replace(/_/g," + ")}</span>
                </div>
                <p className="text-muted-foreground text-sm">Vendor: <span className="font-medium text-foreground">{po.vendorName}</span> • {po.warehouse}</p>
              </div>
              <div className="flex items-center gap-4 w-full md:w-auto">
                <div className="text-2xl font-bold text-primary">₹{po.amount.toLocaleString()}</div>
                <Button variant="outline" className="border-destructive text-destructive hover:bg-destructive/10" onClick={() => updateStatus.mutate({ id: po.id, status: POStatus.REJECTED })}>Reject</Button>
                <Button onClick={() => updateStatus.mutate({ id: po.id, status: POStatus.APPROVED })}>Approve</Button>
              </div>
            </Card>
          ))
        )}

        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Recent PO History</h2>
          <DataTable
            data={pos.slice(0, 5)}
            onRowClick={(r) => setLocation(`/po/${r.id}`)}
            columns={[
              { header: "PO ID",   accessor: (r) => <span className="font-medium text-primary">{r.id}</span> },
              { header: "Vendor",  accessor: (r) => r.vendorName },
              { header: "Amount",  accessor: (r) => `₹${r.amount.toLocaleString()}` },
              { header: "Tier",    accessor: (r) => <span className="text-xs font-medium bg-muted px-2 py-0.5 rounded-full">{r.approvalTier}</span> },
              { header: "Status",  accessor: (r) => <StatusBadge status={r.status} /> },
            ]}
          />
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────
   VENDOR DASHBOARD
──────────────────────────────────────────────── */
function VendorDashboard() {
  const { data: pos = [] } = usePOs();
  const updateStatus = useUpdatePOStatus();
  const [, setLocation] = useLocation();

  // Vendor ONLY sees POs that have been sent to them (after internal approvals)
  const VENDOR_VISIBLE_STATUSES = [POStatus.SENT_TO_VENDOR, POStatus.VENDOR_ACCEPTED, POStatus.VENDOR_REJECTED, POStatus.TWEAKED, POStatus.CLOSED, POStatus.CANCELLED];
  const myPOs          = pos.filter(po => po.vendorId === "v1" && VENDOR_VISIBLE_STATUSES.includes(po.status as POStatus));
  const actionRequired = myPOs.filter(po => po.status === POStatus.SENT_TO_VENDOR);
  const accepted         = myPOs.filter(po => po.status === POStatus.VENDOR_ACCEPTED || po.status === POStatus.APPROVED || po.status === POStatus.CLOSED);
  const rejected         = myPOs.filter(po => po.status === POStatus.VENDOR_REJECTED);

  const kpis = [
    { label: "My Orders",       value: myPOs.length,          icon: ShoppingCart, color: "text-indigo-600", bg: "bg-indigo-100" },
    { label: "Action Required", value: actionRequired.length, icon: AlertCircle,  color: "text-amber-600",  bg: "bg-amber-100"  },
    { label: "Accepted",        value: accepted.length,        icon: CheckCircle, color: "text-emerald-600",bg: "bg-emerald-100"},
    { label: "Rejected",        value: rejected.length,        icon: XCircle,     color: "text-rose-600",   bg: "bg-rose-100"   },
  ];

  return (
    <div className="space-y-8">
      <SectionHeader title="My Purchase Orders" sub="Review incoming orders and respond to your supply chain partner." />

      {actionRequired.length > 0 && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-sm font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {actionRequired.length} order{actionRequired.length > 1 ? "s" : ""} require{actionRequired.length === 1 ? "s" : ""} your response. Please review and accept or reject.
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k, i) => <KPICard key={i} {...k} />)}
      </div>

      {/* Action Required First */}
      {actionRequired.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-amber-700 flex items-center gap-2">
            <AlertCircle className="w-5 h-5" /> Awaiting Your Response
          </h2>
          {actionRequired.map(po => (
            <Card key={po.id} className="p-5 border-amber-200 bg-amber-50/30 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-bold text-lg">{po.id}</span>
                  <StatusBadge status={po.status} />
                </div>
                <p className="text-sm text-muted-foreground">Warehouse: {po.warehouse} • Created: {new Date(po.createdDate).toLocaleDateString()}</p>
                <p className="text-xl font-bold text-primary mt-1">₹{po.amount.toLocaleString()}</p>
              </div>
              <div className="flex gap-3 w-full md:w-auto">
                <Button variant="outline" className="flex-1 md:flex-none border-rose-400 text-rose-600 hover:bg-rose-50" onClick={() => updateStatus.mutate({ id: po.id, status: POStatus.VENDOR_REJECTED })}>
                  <XCircle className="w-4 h-4 mr-1" /> Reject
                </Button>
                <Button className="flex-1 md:flex-none bg-emerald-600 hover:bg-emerald-700" onClick={() => updateStatus.mutate({ id: po.id, status: POStatus.VENDOR_ACCEPTED })}>
                  <CheckCircle className="w-4 h-4 mr-1" /> Accept
                </Button>
                <Button variant="outline" onClick={() => setLocation(`/po/${po.id}`)}>View Details</Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className="space-y-3">
        <h2 className="text-lg font-semibold">All My Orders</h2>
        <DataTable
          data={myPOs}
          onRowClick={(r) => setLocation(`/po/${r.id}`)}
          columns={[
            { header: "PO ID",   accessor: (r) => <span className="font-medium text-primary">{r.id}</span> },
            { header: "Warehouse",accessor: (r) => r.warehouse },
            { header: "Amount",  accessor: (r) => `₹${r.amount.toLocaleString()}` },
            { header: "Status",  accessor: (r) => <StatusBadge status={r.status} /> },
            { header: "Date",    accessor: (r) => new Date(r.createdDate).toLocaleDateString() },
          ]}
        />
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────
   VIEWER DASHBOARD
──────────────────────────────────────────────── */
function ViewerDashboard() {
  const { data: prs = [] } = usePRs();
  const { data: pos = [] } = usePOs();
  const [, setLocation] = useLocation();

  const kpis = [
    { label: "Total PRs",    value: prs.length,  icon: FileText,    color: "text-slate-600", bg: "bg-slate-100" },
    { label: "Total POs",    value: pos.length,  icon: ShoppingCart,color: "text-slate-600", bg: "bg-slate-100" },
    { label: "Vendors",      value: 5,            icon: Users,       color: "text-slate-600", bg: "bg-slate-100" },
    { label: "Approved POs", value: pos.filter(p => p.status === POStatus.APPROVED).length, icon: CheckCircle, color: "text-slate-600", bg: "bg-slate-100" },
  ];

  return (
    <div className="space-y-8">
      <SectionHeader title="System Overview" sub="Read-only access to all system records." />

      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-600 text-sm font-medium flex items-center gap-2">
        <Lock className="w-4 h-4 shrink-0" /> You have read-only access. No actions can be performed from this account.
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k, i) => <KPICard key={i} {...k} />)}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold">Purchase Requisitions</h2>
            <span className="text-xs bg-slate-100 border text-slate-500 px-2 py-0.5 rounded-full flex items-center gap-1"><Eye className="w-3 h-3" /> Read-only</span>
          </div>
          <DataTable
            data={prs}
            onRowClick={(r) => setLocation(`/pr/${r.id}`)}
            columns={[
              { header: "PR ID",     accessor: (r) => <span className="font-medium text-primary">{r.id}</span> },
              { header: "Warehouse", accessor: (r) => r.warehouse },
              { header: "Status",    accessor: (r) => <StatusBadge status={r.status} /> },
              { header: "Date",      accessor: (r) => new Date(r.createdDate).toLocaleDateString() },
            ]}
          />
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold">Purchase Orders</h2>
            <span className="text-xs bg-slate-100 border text-slate-500 px-2 py-0.5 rounded-full flex items-center gap-1"><Eye className="w-3 h-3" /> Read-only</span>
          </div>
          <DataTable
            data={pos}
            onRowClick={(r) => setLocation(`/po/${r.id}`)}
            columns={[
              { header: "PO ID",  accessor: (r) => <span className="font-medium text-primary">{r.id}</span> },
              { header: "Vendor", accessor: (r) => r.vendorName },
              { header: "Amount", accessor: (r) => `₹${r.amount.toLocaleString()}` },
              { header: "Status", accessor: (r) => <StatusBadge status={r.status} /> },
            ]}
          />
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────
   SHIELD ICON INLINE
──────────────────────────────────────────────── */
function ShieldIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

/* ────────────────────────────────────────────────
   MAIN DASHBOARD — role router
──────────────────────────────────────────────── */
export default function Dashboard() {
  const { currentRole, isSuperAdmin, isSCM, isApprover, isVendor, isViewer } = useRole();

  if (isSuperAdmin)                    return <SuperAdminDashboard />;
  if (currentRole === "SCM")           return <SCMDashboard />;
  if (isApprover && !isSuperAdmin)     return <ApproverDashboard />;
  if (isVendor)                        return <VendorDashboard />;
  if (isViewer)                        return <ViewerDashboard />;

  return <SCMDashboard />;
}
