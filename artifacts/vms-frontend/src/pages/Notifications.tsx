import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { mockNotifications } from "../utils/mock-data";
import { Bell, FileText, AlertCircle, ShoppingCart } from "lucide-react";
import { cn } from "../utils/cn";
import { Button } from "../components/ui/button";

export default function Notifications() {
  const queryClient = useQueryClient();
  
  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => {
      await new Promise(r => setTimeout(r, 300));
      return [...mockNotifications];
    }
  });

  const markRead = useMutation({
    mutationFn: async (id: string) => {
      const idx = mockNotifications.findIndex(n => n.id === id);
      if (idx > -1) mockNotifications[idx].read = true;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] })
  });

  const markAllRead = useMutation({
    mutationFn: async () => {
      mockNotifications.forEach(n => n.read = true);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] })
  });

  if (isLoading) return <div className="p-8">Loading...</div>;

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
          <p className="text-muted-foreground mt-1">You have {unreadCount} unread messages.</p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={() => markAllRead.mutate()}>
            Mark all as read
          </Button>
        )}
      </div>

      <div className="bg-card rounded-2xl border shadow-sm divide-y">
        {notifications.length === 0 ? (
           <div className="p-8 text-center text-muted-foreground">All caught up!</div>
        ) : (
          notifications.map(n => {
            const Icon = n.type === "NEW_PO" ? ShoppingCart : n.type === "REJECTION" ? AlertCircle : FileText;
            
            return (
              <div key={n.id} className={cn("p-4 flex gap-4 transition-colors hover:bg-muted/30", !n.read && "bg-primary/5")}>
                <div className={cn("w-10 h-10 rounded-full flex items-center justify-center shrink-0", !n.read ? "bg-primary text-white" : "bg-muted text-muted-foreground")}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className={cn("text-sm", !n.read ? "font-semibold text-foreground" : "text-muted-foreground")}>{n.message}</p>
                  <p className="text-xs text-muted-foreground mt-1">{new Date(n.timestamp).toLocaleString()}</p>
                </div>
                {!n.read && (
                  <Button variant="ghost" size="sm" onClick={() => markRead.mutate(n.id)} className="shrink-0 text-xs">
                    Mark read
                  </Button>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  );
}
