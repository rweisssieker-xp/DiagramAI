import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { History, RotateCcw, Save, X, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface VersionHistoryPanelProps {
  diagramId: number;
  onRestore: (data: { nodes: any[]; edges: any[] }) => void;
  onClose: () => void;
}

export default function VersionHistoryPanel({ diagramId, onRestore, onClose }: VersionHistoryPanelProps) {
  const { toast } = useToast();

  const { data: versions = [], isLoading } = useQuery({
    queryKey: ["/api/diagrams", diagramId, "versions"],
    queryFn: async () => {
      const res = await fetch(`/api/diagrams/${diagramId}/versions`);
      return res.json();
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/diagrams/${diagramId}/versions`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/diagrams", diagramId, "versions"] });
      toast({ title: "Version saved" });
    },
    onError: () => {
      toast({ title: "Failed to save version", variant: "destructive" });
    },
  });

  const restoreMutation = useMutation({
    mutationFn: async (versionId: number) => {
      const res = await apiRequest("POST", `/api/diagrams/${diagramId}/versions/${versionId}/restore`);
      return res.json();
    },
    onSuccess: (data) => {
      onRestore({ nodes: data.nodes, edges: data.edges });
      queryClient.invalidateQueries({ queryKey: ["/api/diagrams", diagramId] });
      toast({ title: "Version restored" });
    },
    onError: () => {
      toast({ title: "Failed to restore version", variant: "destructive" });
    },
  });

  return (
    <div className="absolute right-3 top-16 z-40 w-72" data-testid="version-history-panel">
      <Card className="p-3 bg-card/95 backdrop-blur-md border-card-border">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5">
            <History className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-xs font-semibold">Version History</span>
          </div>
          <div className="flex items-center gap-1">
            <Button
              size="sm"
              variant="outline"
              className="gap-1 text-xs"
              onClick={() => saveMutation.mutate()}
              disabled={saveMutation.isPending}
              data-testid="button-save-version"
            >
              {saveMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
              Save
            </Button>
            <Button size="icon" variant="ghost" onClick={onClose} data-testid="button-close-versions">
              <X className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        <Separator className="mb-2" />

        <ScrollArea className="max-h-72">
          {isLoading ? (
            <div className="flex items-center justify-center py-6">
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            </div>
          ) : versions.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-6">
              No versions saved yet. Click Save to create a snapshot.
            </p>
          ) : (
            <div className="space-y-1.5">
              {versions.map((v: any) => (
                <div key={v.id} className="flex items-center justify-between p-2 rounded-md hover-elevate" data-testid={`version-item-${v.id}`}>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium truncate">v{v.versionNumber}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {new Date(v.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="gap-1 text-xs shrink-0"
                    onClick={() => restoreMutation.mutate(v.id)}
                    disabled={restoreMutation.isPending}
                    data-testid={`button-restore-version-${v.id}`}
                  >
                    <RotateCcw className="w-3 h-3" />
                    Restore
                  </Button>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </Card>
    </div>
  );
}
