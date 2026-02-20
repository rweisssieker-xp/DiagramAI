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
import { Input } from "@/components/ui/input";
import { Share2, Copy, Check, Link2Off, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface ShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  diagramId: number;
  existingToken: string | null;
  onTokenChange: (token: string | null) => void;
}

export default function ShareDialog({ open, onOpenChange, diagramId, existingToken, onTokenChange }: ShareDialogProps) {
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const shareUrl = existingToken ? `${window.location.origin}/shared/${existingToken}` : "";

  const handleShare = async () => {
    setLoading(true);
    try {
      const res = await apiRequest("POST", `/api/diagrams/${diagramId}/share`);
      const data = await res.json();
      onTokenChange(data.shareToken);
      toast({ title: "Share link created" });
    } catch {
      toast({ title: "Failed to create share link", variant: "destructive" });
    }
    setLoading(false);
  };

  const handleUnshare = async () => {
    setLoading(true);
    try {
      await apiRequest("DELETE", `/api/diagrams/${diagramId}/share`);
      onTokenChange(null);
      toast({ title: "Share link removed" });
    } catch {
      toast({ title: "Failed to remove share link", variant: "destructive" });
    }
    setLoading(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({ title: "Link copied to clipboard" });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-primary" />
            Share Diagram
          </DialogTitle>
          <DialogDescription>
            Create a public link anyone can view (read-only).
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-4">
          {existingToken ? (
            <>
              <div className="flex items-center gap-2">
                <Input
                  value={shareUrl}
                  readOnly
                  className="text-xs"
                  data-testid="input-share-url"
                />
                <Button size="icon" variant="outline" onClick={handleCopy} data-testid="button-copy-share">
                  {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">Anyone with this link can view the diagram.</p>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">No share link created yet. Click below to generate one.</p>
          )}
        </div>

        <DialogFooter className="gap-2">
          {existingToken ? (
            <Button variant="destructive" size="sm" onClick={handleUnshare} disabled={loading} className="gap-1.5" data-testid="button-unshare">
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Link2Off className="w-3.5 h-3.5" />}
              Remove Link
            </Button>
          ) : (
            <Button onClick={handleShare} disabled={loading} className="gap-1.5" data-testid="button-create-share">
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Share2 className="w-3.5 h-3.5" />}
              Create Share Link
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
