import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useRole, MOCK_USERS } from "../contexts/RoleContext";
import { Role } from "../constants";
import { LayoutDashboard, FileText, ShoppingCart, Users, CheckSquare, Bell, LogOut, User, Menu, X } from "lucide-react";
import { cn } from "../utils/cn";
import { motion, AnimatePresence } from "framer-motion";

const ALL_NAV_ITEMS = [
  { name: "Dashboard",      href: "/dashboard",      icon: LayoutDashboard, roles: null },
  { name: "PR Management",  href: "/pr",              icon: FileText,        roles: [Role.SUPER_ADMIN, Role.SCM, Role.VIEWER] },
  { name: "PO Management",  href: "/po",              icon: ShoppingCart,    roles: null },
  { name: "Vendor Mapping", href: "/vendor-mapping",  icon: Users,           roles: [Role.SCM] }, // only SCM, NOT Super Admin or Approvers
  { name: "Approvals",      href: "/approvals",       icon: CheckSquare,     roles: [Role.SUPER_ADMIN, Role.APPROVER_L1, Role.APPROVER_L2, Role.APPROVER_L3] },
  { name: "Notifications",  href: "/notifications",   icon: Bell,            roles: null },
];

const ROLE_LABELS: Record<Role, string> = {
  [Role.SUPER_ADMIN]: "Super Admin",
  [Role.SCM]:         "Sourcing Manager",
  [Role.APPROVER_L1]: "Approver L1",
  [Role.APPROVER_L2]: "Approver L2",
  [Role.APPROVER_L3]: "Approver L3",
  [Role.VENDOR]:      "Vendor Partner",
  [Role.VIEWER]:      "Audit Viewer",
};

const ROLE_BADGE_COLORS: Record<Role, string> = {
  [Role.SUPER_ADMIN]: "bg-purple-500/20 text-purple-300",
  [Role.SCM]:         "bg-indigo-500/20 text-indigo-300",
  [Role.APPROVER_L1]: "bg-cyan-500/20 text-cyan-300",
  [Role.APPROVER_L2]: "bg-cyan-500/20 text-cyan-300",
  [Role.APPROVER_L3]: "bg-cyan-500/20 text-cyan-300",
  [Role.VENDOR]:      "bg-amber-500/20 text-amber-300",
  [Role.VIEWER]:      "bg-rose-500/20 text-rose-300",
};

function SidebarContent({ onClose }: { onClose?: () => void }) {
  const [location] = useLocation();
  const { currentRole, currentUser, setCurrentUser } = useRole();

  const visibleNavItems = ALL_NAV_ITEMS.filter(
    item => item.roles === null || item.roles.includes(currentRole)
  );

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-5 flex items-center justify-between border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center font-bold text-white shadow-lg shadow-primary/30 text-sm shrink-0">
            V
          </div>
          <div>
            <span className="font-bold text-base tracking-tight text-white">VMS Pro</span>
            <div className="text-[10px] text-sidebar-foreground/40 leading-tight">Vendor Management</div>
          </div>
        </div>
        {/* Close button — mobile only */}
        {onClose && (
          <button onClick={onClose} className="md:hidden text-sidebar-foreground/60 hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Current User Info */}
      {currentUser && (
        <div className="mx-3 mt-3 p-3 rounded-xl bg-sidebar-active/50 border border-sidebar-border/40">
          <div className="flex items-center gap-2.5">
            <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-xs shrink-0", currentUser.avatarColor)}>
              {currentUser.initials}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-white truncate">{currentUser.name}</div>
              <span className={cn("text-[10px] font-medium px-1.5 py-0.5 rounded-full", ROLE_BADGE_COLORS[currentRole])}>
                {ROLE_LABELS[currentRole]}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto mt-4">
        {visibleNavItems.map((item) => {
          const isActive = location.startsWith(item.href);
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 group relative",
                isActive
                  ? "bg-primary/20 text-white font-medium"
                  : "text-sidebar-foreground/60 hover:bg-sidebar-active/50 hover:text-white"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute left-0 w-1 h-5 bg-primary rounded-r-full"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <item.icon className={cn("w-4 h-4 shrink-0", isActive ? "text-primary" : "group-hover:text-primary/80")} />
              <span className="text-sm">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom — Demo Switch & Logout */}
      <div className="p-3 border-t border-sidebar-border space-y-1 mt-auto">
        <div className="p-2.5 rounded-xl bg-sidebar-active/30 border border-sidebar-border/40 mb-2">
          <div className="flex items-center gap-1.5 mb-1.5 text-[10px] text-sidebar-foreground/40 font-medium uppercase tracking-wider">
            <User className="w-3 h-3" /> Demo: Switch User
          </div>
          <select
            className="w-full bg-sidebar-active/60 border border-sidebar-border/60 text-xs rounded-lg px-2 py-1.5 outline-none focus:ring-1 focus:ring-primary/50 text-sidebar-foreground"
            value={currentUser?.id || ""}
            onChange={(e) => {
              const user = MOCK_USERS.find(u => u.id === e.target.value);
              if (user) setCurrentUser(user);
            }}
          >
            {MOCK_USERS.map(u => (
              <option key={u.id} value={u.id}>{u.name} ({u.title})</option>
            ))}
          </select>
        </div>

        <Link
          href="/login"
          className="flex items-center gap-3 px-3 py-2 rounded-xl text-sidebar-foreground/50 hover:bg-rose-500/10 hover:text-rose-400 transition-colors text-sm"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </Link>
      </div>
    </div>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-background overflow-hidden">

      {/* ── MOBILE BACKDROP ── */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-20 bg-black/60 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* ── DESKTOP SIDEBAR (always visible, part of flex) ── */}
      <div className="hidden md:flex w-64 shrink-0 bg-sidebar text-sidebar-foreground flex-col shadow-xl z-10">
        <SidebarContent />
      </div>

      {/* ── MOBILE SIDEBAR DRAWER ── */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            key="drawer"
            initial={{ x: -260 }}
            animate={{ x: 0 }}
            exit={{ x: -260 }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed inset-y-0 left-0 z-30 w-64 bg-sidebar text-sidebar-foreground flex flex-col shadow-2xl md:hidden"
          >
            <SidebarContent onClose={() => setSidebarOpen(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── MAIN CONTENT ── */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">

        {/* Mobile top bar */}
        <div className="md:hidden flex items-center h-14 px-4 bg-sidebar border-b border-sidebar-border shrink-0 z-10">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-sidebar-foreground/70 hover:text-white p-1.5 rounded-lg hover:bg-sidebar-active/50 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 ml-3">
            <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center font-bold text-white text-xs">V</div>
            <span className="font-bold text-white text-sm">VMS Pro</span>
          </div>
        </div>

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <motion.div
            key={location}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="max-w-7xl mx-auto"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
