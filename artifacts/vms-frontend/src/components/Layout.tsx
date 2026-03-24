import { Link, useLocation } from "wouter";
import { useRole } from "../contexts/RoleContext";
import { Role } from "../constants";
import { LayoutDashboard, FileText, ShoppingCart, Users, CheckSquare, Bell, LogOut, Settings } from "lucide-react";
import { cn } from "../utils/cn";
import { motion } from "framer-motion";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { currentRole, setRole } = useRole();

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "PR Management", href: "/pr", icon: FileText },
    { name: "PO Management", href: "/po", icon: ShoppingCart },
    { name: "Vendor Mapping", href: "/vendor-mapping", icon: Users },
    { name: "Approvals", href: "/approvals", icon: CheckSquare },
    { name: "Notifications", href: "/notifications", icon: Bell },
  ];

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <div className="w-64 bg-sidebar text-sidebar-foreground flex flex-col shadow-xl z-10">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center font-bold text-white shadow-lg shadow-primary/30">
            V
          </div>
          <span className="font-bold text-xl tracking-tight">VMS Pro</span>
        </div>
        
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto mt-4">
          {navItems.map((item) => {
            const isActive = location.startsWith(item.href);
            return (
              <Link key={item.name} href={item.href} className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative",
                isActive ? "bg-sidebar-active text-white font-medium shadow-inner" : "text-sidebar-foreground/70 hover:bg-sidebar-active/50 hover:text-white"
              )}>
                {isActive && (
                  <motion.div layoutId="sidebar-active" className="absolute left-0 w-1 h-6 bg-primary rounded-r-full" />
                )}
                <item.icon className={cn("w-5 h-5", isActive ? "text-primary" : "group-hover:text-primary/80")} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-sidebar-border mt-auto">
          {/* Demo Role Switcher */}
          <div className="mb-4 p-3 rounded-xl bg-sidebar-active/30 border border-sidebar-border/50">
            <div className="flex items-center gap-2 mb-2 text-xs text-sidebar-foreground/60 font-medium uppercase tracking-wider">
              <Settings className="w-3 h-3" />
              Demo Context
            </div>
            <select 
              className="w-full bg-sidebar-active border-none text-sm rounded-lg px-2 py-1.5 outline-none focus:ring-2 focus:ring-primary/50 text-sidebar-foreground"
              value={currentRole}
              onChange={(e) => setRole(e.target.value as Role)}
            >
              {Object.values(Role).map(r => (
                <option key={r} value={r}>{r.replace("_", " ")}</option>
              ))}
            </select>
          </div>

          <Link href="/login" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sidebar-foreground/70 hover:bg-red-500/10 hover:text-red-400 transition-colors">
            <LogOut className="w-5 h-5" />
            Sign Out
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Subtle top gradient for depth */}
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-black/[0.02] to-transparent pointer-events-none" />
        
        <main className="flex-1 overflow-y-auto p-8 relative z-0">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="max-w-7xl mx-auto"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
