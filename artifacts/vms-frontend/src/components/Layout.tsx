import { Link, useLocation } from "wouter";
import { useRole, MOCK_USERS } from "../contexts/RoleContext";
import { Role } from "../constants";
import { LayoutDashboard, FileText, ShoppingCart, Users, CheckSquare, Bell, LogOut, User } from "lucide-react";
import { cn } from "../utils/cn";
import { motion } from "framer-motion";

const ALL_NAV_ITEMS = [
  { name: "Dashboard",     href: "/dashboard",      icon: LayoutDashboard, roles: null }, // null = all roles
  { name: "PR Management", href: "/pr",             icon: FileText,        roles: [Role.SUPER_ADMIN, Role.SCM, Role.VIEWER] },
  { name: "PO Management", href: "/po",             icon: ShoppingCart,    roles: null },
  { name: "Vendor Mapping",href: "/vendor-mapping", icon: Users,           roles: [Role.SUPER_ADMIN, Role.SCM] },
  { name: "Approvals",     href: "/approvals",      icon: CheckSquare,     roles: [Role.SUPER_ADMIN, Role.APPROVER_L1, Role.APPROVER_L2, Role.APPROVER_L3] },
  { name: "Notifications", href: "/notifications",  icon: Bell,            roles: null },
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

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { currentRole, currentUser, setCurrentUser } = useRole();

  const visibleNavItems = ALL_NAV_ITEMS.filter(
    item => item.roles === null || item.roles.includes(currentRole)
  );

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <div className="w-64 bg-sidebar text-sidebar-foreground flex flex-col shadow-xl z-10 shrink-0">
        {/* Logo */}
        <div className="p-5 flex items-center gap-3 border-b border-sidebar-border">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center font-bold text-white shadow-lg shadow-primary/30 text-sm">
            V
          </div>
          <div>
            <span className="font-bold text-base tracking-tight text-white">VMS Pro</span>
            <div className="text-[10px] text-sidebar-foreground/40 leading-tight">Vendor Management</div>
          </div>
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
          {/* Demo user switcher */}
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

          <Link href="/login" className="flex items-center gap-3 px-3 py-2 rounded-xl text-sidebar-foreground/50 hover:bg-rose-500/10 hover:text-rose-400 transition-colors text-sm">
            <LogOut className="w-4 h-4" />
            Sign Out
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-black/[0.015] to-transparent pointer-events-none" />
        <main className="flex-1 overflow-y-auto p-8 relative z-0">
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
