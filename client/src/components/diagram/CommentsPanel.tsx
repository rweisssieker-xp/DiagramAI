import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { MessageCircle, Send, X, Trash2 } from "lucide-react";
import { v4 as uuidv4 } from "uuid";

interface Comment {
  id: string;
  text: string;
  author: string;
  nodeId?: string;
  createdAt: string;
}

interface CommentsPanelProps {
  comments: Comment[];
  onCommentsChange: (comments: Comment[]) => void;
  selectedNodeId?: string | null;
  onClose: () => void;
}

export default function CommentsPanel({ comments, onCommentsChange, selectedNodeId, onClose }: CommentsPanelProps) {
  const [text, setText] = useState("");

  const filtered = selectedNodeId
    ? comments.filter((c) => c.nodeId === selectedNodeId)
    : comments;

  const handleAdd = () => {
    if (!text.trim()) return;
    const newComment: Comment = {
      id: uuidv4(),
      text: text.trim(),
      author: "You",
      nodeId: selectedNodeId || undefined,
      createdAt: new Date().toISOString(),
    };
    onCommentsChange([...comments, newComment]);
    setText("");
  };

  const handleDelete = (id: string) => {
    onCommentsChange(comments.filter((c) => c.id !== id));
  };

  return (
    <div className="absolute right-3 top-16 z-40 w-72" data-testid="comments-panel">
      <Card className="p-3 bg-card/95 backdrop-blur-md border-card-border">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5">
            <MessageCircle className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-xs font-semibold">
              {selectedNodeId ? "Node Comments" : "All Comments"}
            </span>
          </div>
          <Button size="icon" variant="ghost" onClick={onClose} data-testid="button-close-comments">
            <X className="w-3.5 h-3.5" />
          </Button>
        </div>

        <Separator className="mb-2" />

        <ScrollArea className="max-h-52 mb-2">
          {filtered.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-4">No comments yet.</p>
          ) : (
            <div className="space-y-2">
              {filtered.map((c) => (
                <div key={c.id} className="group p-2 rounded-md bg-muted/50" data-testid={`comment-${c.id}`}>
                  <div className="flex items-start justify-between gap-1">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className="text-[10px] font-semibold">{c.author}</span>
                        <span className="text-[9px] text-muted-foreground">
                          {new Date(c.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs text-foreground/80">{c.text}</p>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="shrink-0 invisible group-hover:visible"
                      onClick={() => handleDelete(c.id)}
                      data-testid={`button-delete-comment-${c.id}`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        <div className="flex items-center gap-1.5">
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add a comment..."
            className="text-xs"
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            data-testid="input-comment"
          />
          <Button size="icon" variant="default" onClick={handleAdd} disabled={!text.trim()} data-testid="button-add-comment">
            <Send className="w-3.5 h-3.5" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
