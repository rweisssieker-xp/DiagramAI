import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Plus,
  Sparkles,
  GitBranch,
  LayoutDashboard,
  Clock,
  ArrowRight,
  Trash2,
  ArrowDownUp,
  Database,
  Network,
  Brain,
} from "lucide-react";
import type { Diagram } from "@shared/schema";

export default function Home() {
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
    },
  });

  const formatDate = (date: string | Date) => {
    const d = new Date(date);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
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

  const getNodeCount = (nodes: any) => {
    if (Array.isArray(nodes)) return nodes.length;
    return 0;
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground mb-1" data-testid="text-welcome-title">
            Your Diagrams
          </h1>
          <p className="text-sm text-muted-foreground">
            Create, edit, and manage your visual diagrams
          </p>
        </div>

        <div className="flex items-center gap-3 mb-6">
          <Button
            onClick={() => createMutation.mutate()}
            disabled={createMutation.isPending}
            className="gap-1.5"
            data-testid="button-new-diagram-home"
          >
            <Plus className="w-4 h-4" />
            New Diagram
          </Button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-40 rounded-md" />
            ))}
          </div>
        ) : diagrams && diagrams.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {diagrams.map((diagram) => {
              const Icon = getDiagramIcon(diagram.diagramType);
              return (
                <Card
                  key={diagram.id}
                  className="group cursor-pointer hover-elevate p-4 relative"
                  onClick={() => navigate(`/diagram/${diagram.id}`)}
                  data-testid={`card-diagram-${diagram.id}`}
                >
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center">
                        <Icon className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-card-foreground truncate max-w-[180px]" data-testid={`text-home-diagram-title-${diagram.id}`}>
                          {diagram.title}
                        </h3>
                        <span className="text-[10px] text-muted-foreground capitalize">
                          {diagram.diagramType}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm("Delete this diagram?")) {
                          deleteMutation.mutate(diagram.id);
                        }
                      }}
                      className="invisible group-hover:visible p-1.5 rounded-md"
                      data-testid={`button-home-delete-${diagram.id}`}
                    >
                      <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                    </button>
                  </div>

                  <div className="h-16 rounded-md bg-muted/30 flex items-center justify-center mb-3">
                    <div className="flex items-center gap-2 text-muted-foreground/40">
                      <Icon className="w-6 h-6" />
                      <span className="text-xs">{getNodeCount(diagram.nodes)} nodes</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5" />
                      {formatDate(diagram.updatedAt)}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-lg font-semibold text-foreground mb-2">Get started with DiagramAI</h2>
            <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
              Create beautiful diagrams with drag-and-drop or let AI generate them from your descriptions.
            </p>
            <Button
              onClick={() => createMutation.mutate()}
              disabled={createMutation.isPending}
              className="gap-1.5"
              data-testid="button-create-first"
            >
              <Plus className="w-4 h-4" />
              Create Your First Diagram
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
