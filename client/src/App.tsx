import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import ThemeToggle from "@/components/ThemeToggle";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import DiagramSidebar from "@/components/diagram/DiagramSidebar";
import Home from "@/pages/Home";
import DiagramEditor from "@/pages/DiagramEditor";
import SharedView from "@/pages/SharedView";
import AufgabenkritikList from "@/pages/AufgabenkritikList";
import AufgabenkritikDetail from "@/pages/AufgabenkritikDetail";
import NotFound from "@/pages/not-found";

function AppContent() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/diagram/:id" component={DiagramEditor} />
      <Route path="/aufgabenkritik" component={AufgabenkritikList} />
      <Route path="/aufgabenkritik/:id" component={AufgabenkritikDetail} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppLayout() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <DiagramSidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between p-2 border-b border-border bg-background/95 backdrop-blur-md z-50">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-hidden">
            <AppContent />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Switch>
            <Route path="/shared/:token" component={SharedView} />
            <Route>{() => <AppLayout />}</Route>
          </Switch>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
