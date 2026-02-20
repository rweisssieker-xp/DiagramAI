import { Link, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Plus,
  FileEdit,
  Trash2,
  GitBranch,
  Clock,
  LayoutDashboard,
  ArrowDownUp,
  Database,
  Network,
  Brain,
  Boxes,
  ClipboardList,
} from "lucide-react";
import type { Diagram } from "@shared/schema";

interface DiagramSidebarProps {
  currentDiagramId?: number;
}

export default function DiagramSidebar({ currentDiagramId }: DiagramSidebarProps) {
  const [, navigate] = useLocation();

  const { data: diagrams, isLoading } = useQuery<Diagram[]>({
    queryKey: ["/api/diagrams"],
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/diagrams", {
        title: "Untitled Diagram",
        diagramType: "flowchart",
        nodes: [],
        edges: [],
      });
      return res.json();
    },
    onSuccess: (newDiagram: Diagram) => {
      queryClient.invalidateQueries({ queryKey: ["/api/diagrams"] });
      navigate(`/diagram/${newDiagram.id}`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/diagrams/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/diagrams"] });
      if (diagrams && diagrams.length > 1) {
        const remaining = diagrams.filter((d) => d.id !== currentDiagramId);
        if (remaining.length > 0) {
          navigate(`/diagram/${remaining[0].id}`);
        } else {
          navigate("/");
        }
      } else {
        navigate("/");
      }
    },
  });

  const formatDate = (date: string | Date) => {
    const d = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString();
  };

  const getDiagramIcon = (type: string) => {
    switch (type) {
      case "flowchart": return GitBranch;
      case "architecture": return LayoutDashboard;
      case "sequence": return ArrowDownUp;
      case "er": return Database;
      case "network": return Network;
      case "mindmap": return Brain;
      default: return GitBranch;
    }
  };

  return (
    <Sidebar>
      <SidebarHeader className="p-3">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary">
            <GitBranch className="w-4 h-4 text-primary-foreground" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-sidebar-foreground">DiagramAI</h2>
            <p className="text-[10px] text-muted-foreground">Visual Diagramming</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <div className="flex items-center justify-between px-2 mb-1">
            <SidebarGroupLabel className="mb-0 p-0">Diagrams</SidebarGroupLabel>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => createMutation.mutate()}
              disabled={createMutation.isPending}
              data-testid="button-new-diagram"
            >
              <Plus className="w-3.5 h-3.5" />
            </Button>
          </div>
          <SidebarGroupContent>
            {isLoading ? (
              <div className="space-y-2 px-2">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full rounded-md" />
                ))}
              </div>
            ) : diagrams && diagrams.length > 0 ? (
              <SidebarMenu>
                {diagrams.map((diagram) => {
                  const Icon = getDiagramIcon(diagram.diagramType);
                  const isActive = currentDiagramId === diagram.id;
                  return (
                    <SidebarMenuItem key={diagram.id}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        className="group"
                      >
                        <Link href={`/diagram/${diagram.id}`}>
                          <div className="flex items-center gap-2 w-full">
                            <Icon className="w-3.5 h-3.5 shrink-0" />
                            <div className="flex-1 min-w-0">
                              <span className="text-xs font-medium truncate block" data-testid={`text-diagram-title-${diagram.id}`}>
                                {diagram.title}
                              </span>
                              <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                                <Clock className="w-2.5 h-2.5" />
                                {formatDate(diagram.updatedAt)}
                              </span>
                            </div>
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                if (confirm("Delete this diagram?")) {
                                  deleteMutation.mutate(diagram.id);
                                }
                              }}
                              className="invisible group-hover:visible p-1 rounded-md"
                              data-testid={`button-delete-diagram-${diagram.id}`}
                            >
                              <Trash2 className="w-3 h-3 text-muted-foreground" />
                            </button>
                          </div>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            ) : (
              <div className="px-3 py-6 text-center">
                <FileEdit className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-xs text-muted-foreground mb-3">No diagrams yet</p>
                <Button
                  size="sm"
                  onClick={() => createMutation.mutate()}
                  disabled={createMutation.isPending}
                  className="gap-1.5"
                  data-testid="button-create-first-diagram"
                >
                  <Plus className="w-3 h-3" />
                  Create Diagram
                </Button>
              </div>
            )}
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Tools</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link href="/aufgabenkritik">
                    <div className="flex items-center gap-2 w-full">
                      <ClipboardList className="w-3.5 h-3.5 shrink-0" />
                      <span className="text-xs font-medium">Aufgabenkritik</span>
                    </div>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3">
        <p className="text-[10px] text-muted-foreground text-center">
          Powered by AI
        </p>
      </SidebarFooter>
    </Sidebar>
  );
}
