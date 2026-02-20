import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FileText, Download, Loader2, Copy, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface SOPGeneratorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  diagramType: string;
  nodes: any[];
  edges: any[];
}

export default function SOPGeneratorDialog({ open, onOpenChange, title, diagramType, nodes, edges }: SOPGeneratorDialogProps) {
  const [sop, setSop] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const handleGenerate = async () => {
    setLoading(true);
    setSop("");
    try {
      const res = await apiRequest("POST", "/api/diagrams/generate-sop", { title, diagramType, nodes, edges });
      const data = await res.json();
      setSop(data.sop);
    } catch {
      toast({ title: "Failed to generate SOP", variant: "destructive" });
    }
    setLoading(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(sop);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({ title: "SOP copied to clipboard" });
  };

  const handleDownload = () => {
    const blob = new Blob([sop], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title || "SOP"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            SOP Generator
          </DialogTitle>
          <DialogDescription>
            Generate a Standard Operating Procedure document from your diagram.
          </DialogDescription>
        </DialogHeader>

        {!sop && !loading && (
          <div className="py-8 text-center">
            <FileText className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground mb-4">
              AI will analyze your diagram and create a professional SOP document with step-by-step procedures, roles, and KPIs.
            </p>
            <Button onClick={handleGenerate} className="gap-1.5" data-testid="button-generate-sop">
              <FileText className="w-4 h-4" />
              Generate SOP
            </Button>
          </div>
        )}

        {loading && (
          <div className="py-12 text-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">Generating SOP from your diagram...</p>
          </div>
        )}

        {sop && (
          <ScrollArea className="max-h-[50vh] border border-border rounded-md p-4">
            <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap text-xs leading-relaxed" data-testid="sop-content">
              {sop}
            </div>
          </ScrollArea>
        )}

        {sop && (
          <DialogFooter className="gap-2">
            <Button variant="outline" size="sm" onClick={handleGenerate} disabled={loading} className="gap-1.5" data-testid="button-regenerate-sop">
              Regenerate
            </Button>
            <Button variant="outline" size="sm" onClick={handleCopy} className="gap-1.5" data-testid="button-copy-sop">
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              Copy
            </Button>
            <Button size="sm" onClick={handleDownload} className="gap-1.5" data-testid="button-download-sop">
              <Download className="w-3.5 h-3.5" />
              Download .md
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
