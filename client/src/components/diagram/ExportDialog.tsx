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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Download, FileImage, FileCode, FileJson, FileText } from "lucide-react";

interface ExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onExport: (format: string) => void;
}

export default function ExportDialog({ open, onOpenChange, onExport }: ExportDialogProps) {
  const [format, setFormat] = useState("png");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="w-5 h-5 text-primary" />
            Export Diagram
          </DialogTitle>
          <DialogDescription>
            Choose an export format for your diagram.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <Label className="text-xs text-muted-foreground mb-1.5 block">Format</Label>
          <Select value={format} onValueChange={setFormat}>
            <SelectTrigger data-testid="select-export-format">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="png">
                <span className="flex items-center gap-2">
                  <FileImage className="w-3.5 h-3.5" />
                  PNG Image
                </span>
              </SelectItem>
              <SelectItem value="svg">
                <span className="flex items-center gap-2">
                  <FileCode className="w-3.5 h-3.5" />
                  SVG Vector
                </span>
              </SelectItem>
              <SelectItem value="json">
                <span className="flex items-center gap-2">
                  <FileJson className="w-3.5 h-3.5" />
                  JSON Data
                </span>
              </SelectItem>
              <SelectItem value="pdf">
                <span className="flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5" />
                  PDF Document
                </span>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} data-testid="button-cancel-export">
            Cancel
          </Button>
          <Button onClick={() => onExport(format)} className="gap-1.5" data-testid="button-export-confirm">
            <Download className="w-4 h-4" />
            Export
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
