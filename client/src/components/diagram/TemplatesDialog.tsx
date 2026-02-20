import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { LayoutTemplate, Loader2, ArrowRight } from "lucide-react";

interface TemplatesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApply: (template: { title: string; nodes: any[]; edges: any[]; diagramType: string }) => void;
}

export default function TemplatesDialog({ open, onOpenChange, onApply }: TemplatesDialogProps) {
  const { data: templates = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/templates"],
    enabled: open,
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <LayoutTemplate className="w-5 h-5 text-primary" />
            Process Templates
          </DialogTitle>
          <DialogDescription>
            Start with a proven process template and customize it to your needs.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] pr-2">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2">
              {templates.map((t: any) => (
                <Card
                  key={t.id}
                  className="p-4 hover-elevate cursor-pointer"
                  onClick={() => {
                    onApply({ title: t.title, nodes: t.nodes, edges: t.edges, diagramType: t.diagramType });
                    onOpenChange(false);
                  }}
                  data-testid={`template-${t.id}`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="text-sm font-semibold">{t.title}</h3>
                    <Badge variant="secondary" className="text-[10px] shrink-0">{t.category}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mb-3">{t.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-muted-foreground">
                      {t.nodes?.length || 0} steps
                    </span>
                    <Button size="sm" variant="ghost" className="gap-1 text-xs" data-testid={`button-apply-template-${t.id}`}>
                      Use Template <ArrowRight className="w-3 h-3" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
