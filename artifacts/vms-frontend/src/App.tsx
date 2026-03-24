import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { RoleProvider, useRole } from "./contexts/RoleContext";
import { Layout } from "./components/Layout";

// Pages
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import PRList from "./pages/PRList";
import PRDetail from "./pages/PRDetail";
import POList from "./pages/POList";
import PODetail from "./pages/PODetail";
import VendorMapping from "./pages/VendorMapping";
import Approvals from "./pages/Approvals";
import Notifications from "./pages/Notifications";
import NotFound from "./pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
    },
  },
});

// Mock Auth Guard
function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  // In a real app, check actual auth token
  const isAuthenticated = true; // Hardcoded bypass for demo
  if (!isAuthenticated) return <Redirect to="/login" />;
  return (
    <Layout>
      <Component />
    </Layout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={() => <Redirect to="/login" />} />
      <Route path="/login" component={Login} />
      
      {/* Protected Routes inside Layout */}
      <Route path="/dashboard" component={() => <ProtectedRoute component={Dashboard} />} />
      <Route path="/pr" component={() => <ProtectedRoute component={PRList} />} />
      <Route path="/pr/:id" component={() => <ProtectedRoute component={PRDetail} />} />
      <Route path="/po" component={() => <ProtectedRoute component={POList} />} />
      <Route path="/po/:id" component={() => <ProtectedRoute component={PODetail} />} />
      <Route path="/vendor-mapping" component={() => <ProtectedRoute component={VendorMapping} />} />
      <Route path="/approvals" component={() => <ProtectedRoute component={Approvals} />} />
      <Route path="/notifications" component={() => <ProtectedRoute component={Notifications} />} />
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RoleProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </RoleProvider>
    </QueryClientProvider>
  );
}

export default App;
