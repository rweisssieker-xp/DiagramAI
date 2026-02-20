import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import {
  Sparkles,
  Send,
  Loader2,
  Zap,
  X,
  MessageSquare,
  Lightbulb,
  ArrowRight,
  RotateCcw,
} from "lucide-react";
import type { Node, Edge } from "@xyflow/react";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface AiChatPanelProps {
  open: boolean;
  onClose: () => void;
  nodes: Node[];
  edges: Edge[];
  diagramType: string;
  onApplyChanges: (nodes: Node[], edges: Edge[]) => void;
  onOptimize: () => void;
  isOptimizing: boolean;
}

const QUICK_PROMPTS = [
  { label: "Approval Process", prompt: "Create an approval process with request submission, manager review, approval/rejection paths, and notification steps", icon: ArrowRight },
  { label: "Onboarding Flow", prompt: "Create an employee onboarding process: HR setup, IT account creation, equipment provisioning, training schedule, first-day checklist, buddy assignment", icon: ArrowRight },
  { label: "Change Request", prompt: "Create an IT change management process: change request, impact assessment, CAB review, approval, implementation, testing, rollback plan, closure", icon: ArrowRight },
  { label: "Incident Management", prompt: "Create an incident management process: detection, classification (P1-P4), assignment, investigation, resolution, root cause analysis, post-mortem", icon: ArrowRight },
  { label: "Purchase Order", prompt: "Create a purchase order process: requisition, budget check, vendor selection, PO creation, approval chain, goods receipt, invoice matching, payment", icon: ArrowRight },
  { label: "Customer Journey", prompt: "Create a customer journey: awareness, consideration, trial/demo, purchase decision, onboarding, adoption, renewal/expansion, advocacy", icon: ArrowRight },
];

const MODIFICATION_PROMPTS = [
  { label: "Add error handling", prompt: "Add error handling and failure paths to each major step in the diagram" },
  { label: "Add notifications", prompt: "Add notification/email steps after key decision points" },
  { label: "Add approval gate", prompt: "Add a manager approval gate before the main action step" },
  { label: "Add parallel paths", prompt: "Identify steps that can run in parallel and restructure them accordingly" },
  { label: "Add SLA timers", prompt: "Add timeout and escalation paths for steps that need SLA compliance" },
  { label: "Simplify", prompt: "Simplify this process by merging redundant steps and removing unnecessary complexity" },
];

export default function AiChatPanel({
  open,
  onClose,
  nodes,
  edges,
  diagramType,
  onApplyChanges,
  onOptimize,
  isOptimizing,
}: AiChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (open && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: text.trim(),
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await apiRequest("POST", "/api/diagrams/chat", {
        message: text.trim(),
        diagramType,
        currentNodes: nodes,
        currentEdges: edges,
        action: nodes.length > 0 ? "modify" : "create",
      });
      const result = await res.json();

      if (result.nodes && result.edges) {
        onApplyChanges(result.nodes, result.edges);

        const aiMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: result.message || "Done! The diagram has been updated.",
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, aiMsg]);
      }
    } catch (err) {
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Sorry, I couldn't process that request. Please try again.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, diagramType, nodes, edges, onApplyChanges]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const hasNodes = nodes.length > 0;

  if (!open) return null;

  return (
    <div
      className="absolute top-0 right-0 bottom-0 z-40 w-80 flex flex-col bg-card border-l border-card-border"
      data-testid="ai-chat-panel"
    >
      <div className="flex items-center justify-between gap-2 p-3 border-b border-card-border shrink-0">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="text-sm font-semibold">AI Assistant</span>
        </div>
        <Button size="icon" variant="ghost" onClick={onClose} data-testid="button-close-ai-chat">
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto" ref={scrollRef}>
        {messages.length === 0 ? (
          <div className="p-3 space-y-4">
            {!hasNodes && (
              <div>
                <div className="flex items-center gap-1.5 mb-2">
                  <Lightbulb className="w-3.5 h-3.5 text-primary" />
                  <span className="text-xs font-medium">Quick Start</span>
                </div>
                <p className="text-[11px] text-muted-foreground mb-2">
                  Create a process diagram with one click:
                </p>
                <div className="space-y-1">
                  {QUICK_PROMPTS.map((qp, idx) => (
                    <button
                      key={idx}
                      onClick={() => sendMessage(qp.prompt)}
                      disabled={isLoading}
                      className="w-full text-left text-xs rounded-md p-2 bg-muted/50 hover-elevate transition-colors flex items-center gap-2"
                      data-testid={`quick-prompt-${idx}`}
                    >
                      <qp.icon className="w-3 h-3 text-primary shrink-0" />
                      <span>{qp.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {hasNodes && (
              <div>
                <div className="flex items-center gap-1.5 mb-2">
                  <Zap className="w-3.5 h-3.5 text-primary" />
                  <span className="text-xs font-medium">Modify Diagram</span>
                </div>
                <p className="text-[11px] text-muted-foreground mb-2">
                  Improve your diagram with AI:
                </p>
                <div className="space-y-1">
                  {MODIFICATION_PROMPTS.map((mp, idx) => (
                    <button
                      key={idx}
                      onClick={() => sendMessage(mp.prompt)}
                      disabled={isLoading}
                      className="w-full text-left text-xs rounded-md p-2 bg-muted/50 hover-elevate transition-colors"
                      data-testid={`modify-prompt-${idx}`}
                    >
                      {mp.label}
                    </button>
                  ))}
                </div>

                <div className="mt-3">
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full gap-1.5"
                    onClick={onOptimize}
                    disabled={isOptimizing || !hasNodes}
                    data-testid="button-optimize-diagram"
                  >
                    {isOptimizing ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Optimizing...
                      </>
                    ) : (
                      <>
                        <Zap className="w-3.5 h-3.5" />
                        Optimize Process
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}

            <div className="border-t border-card-border pt-3">
              <p className="text-[11px] text-muted-foreground">
                <MessageSquare className="w-3 h-3 inline-block mr-1" />
                Type any request below, e.g. "Add a review step after the submission"
              </p>
            </div>
          </div>
        ) : (
          <div className="p-3 space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-md px-3 py-2 text-xs ${
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                  }`}
                  data-testid={`chat-message-${msg.role}`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-muted rounded-md px-3 py-2 flex items-center gap-2">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span className="text-xs text-muted-foreground">Processing...</span>
                </div>
              </div>
            )}

            {messages.length > 0 && !isLoading && (
              <div className="pt-1">
                <p className="text-[10px] text-muted-foreground mb-1.5">Quick actions:</p>
                <div className="flex flex-wrap gap-1">
                  {(hasNodes ? MODIFICATION_PROMPTS.slice(0, 3) : QUICK_PROMPTS.slice(0, 3)).map((p, idx) => (
                    <Badge
                      key={idx}
                      variant="outline"
                      className="text-[10px] cursor-pointer"
                      onClick={() => sendMessage(p.prompt)}
                    >
                      {p.label}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="p-3 border-t border-card-border shrink-0 space-y-2">
        {messages.length > 0 && (
          <Button
            size="sm"
            variant="ghost"
            className="w-full gap-1.5 text-xs"
            onClick={() => setMessages([])}
            data-testid="button-clear-chat"
          >
            <RotateCcw className="w-3 h-3" />
            New conversation
          </Button>
        )}
        <div className="flex gap-1.5">
          <Textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={hasNodes ? "Describe changes..." : "Describe your diagram..."}
            className="min-h-[60px] max-h-[100px] resize-none text-xs flex-1"
            disabled={isLoading}
            data-testid="input-ai-chat"
          />
          <Button
            size="icon"
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || isLoading}
            data-testid="button-send-ai-chat"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
