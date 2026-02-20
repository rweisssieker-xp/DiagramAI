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
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Sparkles, Loader2, Wand2 } from "lucide-react";
import { DIAGRAM_TYPES } from "@/lib/diagramTypes";

interface AiGenerateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onGenerate: (prompt: string, diagramType: string) => void;
  isGenerating: boolean;
}

const EXAMPLE_PROMPTS = [
  "Approval process: request submission, manager review, approval or rejection decision, notification to requester, documentation",
  "Employee onboarding: HR setup, IT account creation, equipment provisioning, training schedule, buddy assignment, 30-day review",
  "Incident management: detection, severity classification (P1-P4), team assignment, investigation, resolution, post-mortem review",
  "Change request process: submit change, impact assessment, CAB review, approval gate, implementation, testing, rollback plan, closure",
  "Purchase order: requisition, budget check, vendor selection, PO creation, multi-level approval, goods receipt, invoice matching, payment",
  "Customer complaint handling: intake, categorization, investigation, resolution proposal, customer approval, implementation, follow-up",
];

export default function AiGenerateDialog({
  open,
  onOpenChange,
  onGenerate,
  isGenerating,
}: AiGenerateDialogProps) {
  const [prompt, setPrompt] = useState("");
  const [diagramType, setDiagramType] = useState("flowchart");

  const handleGenerate = () => {
    if (!prompt.trim()) return;
    onGenerate(prompt.trim(), diagramType);
  };

  const handleExampleClick = (example: string) => {
    setPrompt(example);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            AI Diagram Generator
          </DialogTitle>
          <DialogDescription>
            Describe your diagram in plain text and AI will create it for you.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">Diagram Type</Label>
            <Select value={diagramType} onValueChange={setDiagramType}>
              <SelectTrigger data-testid="select-diagram-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DIAGRAM_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">Description</Label>
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the diagram you want to create..."
              className="min-h-[120px] resize-none text-sm"
              data-testid="input-ai-prompt"
            />
          </div>

          <div>
            <Label className="text-xs text-muted-foreground mb-1.5 block">Examples</Label>
            <div className="space-y-1.5">
              {EXAMPLE_PROMPTS.map((example, idx) => (
                <button
                  key={idx}
                  onClick={() => handleExampleClick(example)}
                  className="w-full text-left text-xs text-muted-foreground rounded-md p-2 bg-muted/50 hover-elevate transition-colors"
                  data-testid={`example-prompt-${idx}`}
                >
                  <Wand2 className="w-3 h-3 inline-block mr-1.5 opacity-60" />
                  {example.length > 100 ? example.slice(0, 100) + "..." : example}
                </button>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isGenerating}
            data-testid="button-cancel-ai"
          >
            Cancel
          </Button>
          <Button
            onClick={handleGenerate}
            disabled={!prompt.trim() || isGenerating}
            className="gap-1.5"
            data-testid="button-generate-ai"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
