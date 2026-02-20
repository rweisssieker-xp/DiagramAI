import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  ClipboardList,
  Clock,
  ArrowRight,
  Trash2,
  CheckCircle2,
  Circle,
  ArrowRightCircle,
} from "lucide-react";
import type { AufgabenkritikProject } from "@shared/schema";

const STATUS_LABELS: Record<string, { label: string; color: string; icon: any }> = {
  bestandsaufnahme: { label: "Bestandsaufnahme", color: "bg-blue-500/10 text-blue-500", icon: Circle },
  notwendigkeit: { label: "Notwendigkeit", color: "bg-amber-500/10 text-amber-500", icon: ArrowRightCircle },
  leistungsumfang: { label: "Leistungsumfang", color: "bg-purple-500/10 text-purple-500", icon: ArrowRightCircle },
  funktionszuordnung: { label: "Funktionszuordnung", color: "bg-teal-500/10 text-teal-500", icon: ArrowRightCircle },
  abgeschlossen: { label: "Abgeschlossen", color: "bg-green-500/10 text-green-500", icon: CheckCircle2 },
};

export default function AufgabenkritikList() {
  const [, navigate] = useLocation();

  const { data: projects, isLoading } = useQuery<AufgabenkritikProject[]>({
    queryKey: ["/api/aufgabenkritik"],
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/aufgabenkritik", {
        title: "Neue Funktionsanalyse",
        department: "",
        status: "bestandsaufnahme",
      });
      return res.json();
    },
    onSuccess: (project: AufgabenkritikProject) => {
      queryClient.invalidateQueries({ queryKey: ["/api/aufgabenkritik"] });
      navigate(`/aufgabenkritik/${project.id}`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/aufgabenkritik/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/aufgabenkritik"] });
    },
  });

  const formatDate = (date: string | Date) => {
    const d = new Date(date);
    return d.toLocaleDateString("de-DE", { day: "numeric", month: "short", year: "numeric" });
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground mb-1" data-testid="text-aufgabenkritik-title">
            Aufgabenkritik / Funktionsanalyse
          </h1>
          <p className="text-sm text-muted-foreground">
            Systematische Analyse und Optimierung von Aufgabenkatalogen
          </p>
        </div>

        <div className="flex items-center gap-3 mb-6">
          <Button
            onClick={() => createMutation.mutate()}
            disabled={createMutation.isPending}
            className="gap-1.5"
            data-testid="button-new-analysis"
          >
            <Plus className="w-4 h-4" />
            Neue Analyse
          </Button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-40 rounded-md" />
            ))}
          </div>
        ) : projects && projects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((project) => {
              const statusInfo = STATUS_LABELS[project.status] || STATUS_LABELS.bestandsaufnahme;
              const StatusIcon = statusInfo.icon;
              return (
                <Card
                  key={project.id}
                  className="group cursor-pointer hover-elevate p-4 relative"
                  onClick={() => navigate(`/aufgabenkritik/${project.id}`)}
                  data-testid={`card-analysis-${project.id}`}
                >
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center">
                        <ClipboardList className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-card-foreground truncate max-w-[180px]" data-testid={`text-analysis-title-${project.id}`}>
                          {project.title}
                        </h3>
                        {project.department && (
                          <span className="text-[10px] text-muted-foreground">
                            {project.department}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm("Diese Analyse löschen?")) {
                          deleteMutation.mutate(project.id);
                        }
                      }}
                      className="invisible group-hover:visible p-1.5 rounded-md"
                      data-testid={`button-delete-analysis-${project.id}`}
                    >
                      <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                    </button>
                  </div>

                  <div className="mb-3">
                    <Badge variant="secondary" className={`text-[10px] ${statusInfo.color}`}>
                      <StatusIcon className="w-3 h-3 mr-1" />
                      {statusInfo.label}
                    </Badge>
                  </div>

                  {project.description && (
                    <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{project.description}</p>
                  )}

                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5" />
                      {formatDate(project.updatedAt)}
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
              <ClipboardList className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-lg font-semibold text-foreground mb-2">Starten Sie Ihre erste Aufgabenkritik</h2>
            <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
              Analysieren Sie die Aufgaben einer Funktion systematisch und identifizieren Sie Optimierungspotential.
            </p>
            <Button
              onClick={() => createMutation.mutate()}
              disabled={createMutation.isPending}
              className="gap-1.5"
              data-testid="button-create-first-analysis"
            >
              <Plus className="w-4 h-4" />
              Erste Analyse erstellen
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
