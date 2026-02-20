import { useState, useCallback, useRef, useEffect, useMemo } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  ReactFlow,
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  addEdge,
  useReactFlow,
  ReactFlowProvider,
  MarkerType,
  type Connection,
  type Node,
  type Edge,
  BackgroundVariant,
  Panel,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { v4 as uuidv4 } from "uuid";
import { toPng, toSvg } from "html-to-image";
import { jsPDF } from "jspdf";
import { useToast } from "@/hooks/use-toast";
import CustomNode from "@/components/diagram/CustomNode";
import SequenceNode from "@/components/diagram/SequenceNode";
import ERTableNode from "@/components/diagram/ERTableNode";
import NetworkNode from "@/components/diagram/NetworkNode";
import MindMapNode from "@/components/diagram/MindMapNode";
import GroupNode from "@/components/diagram/GroupNode";
import ClassNode from "@/components/diagram/ClassNode";
import StateNode from "@/components/diagram/StateNode";
import OrgChartNode from "@/components/diagram/OrgChartNode";
import UseCaseNode from "@/components/diagram/UseCaseNode";
import BPMNNode from "@/components/diagram/BPMNNode";
import DataFlowNode from "@/components/diagram/DataFlowNode";
import C4Node from "@/components/diagram/C4Node";
import GanttNode from "@/components/diagram/GanttNode";
import Toolbar from "@/components/diagram/Toolbar";
import PropertiesPanel from "@/components/diagram/PropertiesPanel";
import AiGenerateDialog from "@/components/diagram/AiGenerateDialog";
import AiChatPanel from "@/components/diagram/AiChatPanel";
import ExportDialog from "@/components/diagram/ExportDialog";
import DiagramMiniMap from "@/components/diagram/MiniMap";
import ShareDialog from "@/components/diagram/ShareDialog";
import VersionHistoryPanel from "@/components/diagram/VersionHistoryPanel";
import TemplatesDialog from "@/components/diagram/TemplatesDialog";
import SOPGeneratorDialog from "@/components/diagram/SOPGeneratorDialog";
import CommentsPanel from "@/components/diagram/CommentsPanel";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, Check, Save } from "lucide-react";
import type { Diagram } from "@shared/schema";
import type { ShapeType } from "@/lib/diagramTypes";
import { Button } from "@/components/ui/button";

const nodeTypes = {
  custom: CustomNode,
  sequence: SequenceNode,
  erTable: ERTableNode,
  network: NetworkNode,
  mindmap: MindMapNode,
  group: GroupNode,
  classNode: ClassNode,
  stateNode: StateNode,
  orgchart: OrgChartNode,
  usecase: UseCaseNode,
  bpmn: BPMNNode,
  dataflow: DataFlowNode,
  c4: C4Node,
  gantt: GanttNode,
};

const defaultEdgeOptions = {
  type: "smoothstep",
  markerEnd: { type: MarkerType.ArrowClosed, width: 16, height: 16 },
  style: { strokeWidth: 2, stroke: "hsl(var(--muted-foreground))" },
};

function DiagramEditorInner() {
  const params = useParams<{ id: string }>();
  const diagramId = params.id ? parseInt(params.id) : undefined;
  const { toast } = useToast();
  const reactFlowInstance = useReactFlow();
  const reactFlowWrapper = useRef<HTMLDivElement>(null);

  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [activeTool, setActiveTool] = useState("select");
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<Edge | null>(null);
  const [showAiDialog, setShowAiDialog] = useState(false);
  const [showAiChat, setShowAiChat] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [showVersions, setShowVersions] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showSOP, setShowSOP] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [title, setTitle] = useState("Untitled Diagram");
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [history, setHistory] = useState<{ nodes: Node[]; edges: Edge[] }[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isLoaded, setIsLoaded] = useState(false);
  const [shareToken, setShareToken] = useState<string | null>(null);
  const [comments, setComments] = useState<any[]>([]);

  const { data: diagram, isLoading } = useQuery<Diagram>({
    queryKey: ["/api/diagrams", diagramId],
    enabled: !!diagramId,
  });

  useEffect(() => {
    if (diagram && !isLoaded) {
      const diagramNodes = (diagram.nodes as any[]) || [];
      const diagramEdges = (diagram.edges as any[]) || [];
      setNodes(diagramNodes);
      setEdges(diagramEdges);
      setTitle(diagram.title);
      setShareToken((diagram as any).shareToken || null);
      setComments(((diagram as any).comments as any[]) || []);
      setHistory([{ nodes: diagramNodes, edges: diagramEdges }]);
      setHistoryIndex(0);
      setIsLoaded(true);
      if (diagram.viewport) {
        const vp = diagram.viewport as { x: number; y: number; zoom: number };
        setTimeout(() => {
          reactFlowInstance.setViewport(vp);
        }, 100);
      } else {
        setTimeout(() => {
          reactFlowInstance.fitView({ padding: 0.2 });
        }, 100);
      }
    }
  }, [diagram, isLoaded]);

  useEffect(() => {
    if (diagramId) {
      setIsLoaded(false);
    }
  }, [diagramId]);

  const pushHistory = useCallback((newNodes: Node[], newEdges: Edge[]) => {
    setHistory((prev) => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push({ nodes: [...newNodes], edges: [...newEdges] });
      return newHistory;
    });
    setHistoryIndex((prev) => prev + 1);
  }, [historyIndex]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!diagramId) return;
      setSaveStatus("saving");
      const viewport = reactFlowInstance.getViewport();
      await apiRequest("PATCH", `/api/diagrams/${diagramId}`, {
        title,
        nodes,
        edges,
        viewport,
      });
    },
    onSuccess: () => {
      setSaveStatus("saved");
      queryClient.invalidateQueries({ queryKey: ["/api/diagrams"] });
      setTimeout(() => setSaveStatus("idle"), 2000);
    },
    onError: () => {
      setSaveStatus("idle");
      toast({ title: "Failed to save", description: "Could not save your diagram.", variant: "destructive" });
    },
  });

  useEffect(() => {
    if (!isLoaded || !diagramId) return;
    const timer = setTimeout(() => {
      saveMutation.mutate();
    }, 2000);
    return () => clearTimeout(timer);
  }, [nodes, edges, title, isLoaded]);

  const onConnect = useCallback((params: Connection) => {
    setEdges((eds) => {
      const newEdges = addEdge({
        ...params,
        type: "smoothstep",
        markerEnd: { type: MarkerType.ArrowClosed, width: 16, height: 16 },
      }, eds);
      return newEdges;
    });
  }, [setEdges]);

  const handleAddNode = useCallback((shape: ShapeType) => {
    const viewport = reactFlowInstance.getViewport();
    const position = reactFlowInstance.screenToFlowPosition({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    });

    const newNode: Node = {
      id: uuidv4(),
      type: "custom",
      position,
      data: {
        label: shape === "cylinder" ? "Database" : "New Node",
        shape,
        color: "#3b82f6",
        width: shape === "circle" || shape === "diamond" ? 80 : 140,
        height: shape === "circle" || shape === "diamond" ? 80 : 50,
      },
    };

    setNodes((nds) => {
      const updated = [...nds, newNode];
      pushHistory(updated, edges);
      return updated;
    });
    setActiveTool("select");
  }, [reactFlowInstance, setNodes, edges, pushHistory]);

  const handleNodeClick = useCallback((_: any, node: Node) => {
    setSelectedNode(node);
    setSelectedEdge(null);
  }, []);

  const handleEdgeClick = useCallback((_: any, edge: Edge) => {
    setSelectedEdge(edge);
    setSelectedNode(null);
  }, []);

  const handlePaneClick = useCallback(() => {
    setSelectedNode(null);
    setSelectedEdge(null);
  }, []);

  const handleNodeChange = useCallback((id: string, data: Record<string, any>) => {
    setNodes((nds) =>
      nds.map((n) => (n.id === id ? { ...n, data } : n))
    );
    setSelectedNode((prev) => prev ? { ...prev, data } : null);
  }, [setNodes]);

  const handleEdgeChange = useCallback((id: string, data: Record<string, any>) => {
    setEdges((eds) =>
      eds.map((e) => (e.id === id ? { ...e, ...data } : e))
    );
    setSelectedEdge((prev) => prev ? { ...prev, ...data } : null);
  }, [setEdges]);

  const handleDelete = useCallback(() => {
    if (selectedNode) {
      setNodes((nds) => {
        const updated = nds.filter((n) => n.id !== selectedNode.id);
        pushHistory(updated, edges);
        return updated;
      });
      setEdges((eds) => eds.filter((e) => e.source !== selectedNode.id && e.target !== selectedNode.id));
      setSelectedNode(null);
    }
    if (selectedEdge) {
      setEdges((eds) => {
        const updated = eds.filter((e) => e.id !== selectedEdge.id);
        pushHistory(nodes, updated);
        return updated;
      });
      setSelectedEdge(null);
    }
  }, [selectedNode, selectedEdge, setNodes, setEdges, nodes, edges, pushHistory]);

  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      const state = history[newIndex];
      setNodes(state.nodes);
      setEdges(state.edges);
      setHistoryIndex(newIndex);
    }
  }, [history, historyIndex, setNodes, setEdges]);

  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      const state = history[newIndex];
      setNodes(state.nodes);
      setEdges(state.edges);
      setHistoryIndex(newIndex);
    }
  }, [history, historyIndex, setNodes, setEdges]);

  const handleExport = useCallback(async (format: string) => {
    const element = document.querySelector(".react-flow") as HTMLElement;
    if (!element) return;

    try {
      if (format === "json") {
        const data = JSON.stringify({ nodes, edges, title }, null, 2);
        const blob = new Blob([data], { type: "application/json" });
        downloadBlob(blob, `${title}.json`);
      } else if (format === "png") {
        const dataUrl = await toPng(element, {
          backgroundColor: "#1a1a2e",
          quality: 1,
          pixelRatio: 2,
        });
        const link = document.createElement("a");
        link.download = `${title}.png`;
        link.href = dataUrl;
        link.click();
      } else if (format === "svg") {
        const dataUrl = await toSvg(element, {
          backgroundColor: "#1a1a2e",
        });
        const link = document.createElement("a");
        link.download = `${title}.svg`;
        link.href = dataUrl;
        link.click();
      } else if (format === "pdf") {
        const dataUrl = await toPng(element, {
          backgroundColor: "#1a1a2e",
          quality: 1,
          pixelRatio: 2,
        });
        const img = new Image();
        img.src = dataUrl;
        await new Promise((resolve) => { img.onload = resolve; });
        const isLandscape = img.width > img.height;
        const pdf = new jsPDF({
          orientation: isLandscape ? "landscape" : "portrait",
          unit: "pt",
        });
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const margin = 20;
        const maxW = pageWidth - margin * 2;
        const maxH = pageHeight - margin * 2;
        const scale = Math.min(maxW / img.width, maxH / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        const x = (pageWidth - w) / 2;
        const y = (pageHeight - h) / 2;
        pdf.addImage(dataUrl, "PNG", x, y, w, h);
        pdf.save(`${title}.pdf`);
      }
      setShowExportDialog(false);
      toast({ title: "Exported!", description: `Diagram exported as ${format.toUpperCase()}.` });
    } catch (err) {
      toast({ title: "Export failed", description: "Could not export the diagram.", variant: "destructive" });
    }
  }, [nodes, edges, title, toast]);

  const handleCommentsChange = useCallback((newComments: any[]) => {
    setComments(newComments);
    if (diagramId) {
      apiRequest("PATCH", `/api/diagrams/${diagramId}/comments`, { comments: newComments }).catch(() => {});
    }
  }, [diagramId]);

  const handleTemplateApply = useCallback((template: { title: string; nodes: any[]; edges: any[]; diagramType: string }) => {
    setNodes(template.nodes);
    setEdges(template.edges);
    setTitle(template.title);
    pushHistory(template.nodes, template.edges);
    if (diagramId) {
      apiRequest("PATCH", `/api/diagrams/${diagramId}`, {
        title: template.title,
        nodes: template.nodes,
        edges: template.edges,
        diagramType: template.diagramType,
      }).catch(() => {});
    }
    setTimeout(() => {
      reactFlowInstance.fitView({ padding: 0.2 });
    }, 200);
    toast({ title: "Template applied!" });
  }, [setNodes, setEdges, pushHistory, reactFlowInstance, diagramId, toast]);

  const handleVersionRestore = useCallback((data: { nodes: any[]; edges: any[] }) => {
    setNodes(data.nodes);
    setEdges(data.edges);
    pushHistory(data.nodes, data.edges);
    setTimeout(() => {
      reactFlowInstance.fitView({ padding: 0.2 });
    }, 200);
  }, [setNodes, setEdges, pushHistory, reactFlowInstance]);

  const handleAiChatApply = useCallback((newNodes: Node[], newEdges: Edge[]) => {
    setNodes(newNodes);
    setEdges(newEdges);
    pushHistory(newNodes, newEdges);
    setTimeout(() => {
      reactFlowInstance.fitView({ padding: 0.2 });
    }, 200);
  }, [setNodes, setEdges, pushHistory, reactFlowInstance]);

  const handleOptimize = useCallback(async () => {
    if (nodes.length === 0) return;
    setIsOptimizing(true);
    try {
      const res = await apiRequest("POST", "/api/diagrams/optimize", {
        diagramType: (diagram as any)?.diagramType || "flowchart",
        currentNodes: nodes,
        currentEdges: edges,
      });
      const result = await res.json();
      if (result.nodes && result.edges) {
        setNodes(result.nodes);
        setEdges(result.edges);
        pushHistory(result.nodes, result.edges);
        setTimeout(() => {
          reactFlowInstance.fitView({ padding: 0.2 });
        }, 200);
        const suggestions = result.suggestions?.length
          ? "\n\n" + result.suggestions.map((s: string, i: number) => `${i + 1}. ${s}`).join("\n")
          : "";
        toast({ title: "Diagram optimized!", description: (result.message || "Process has been optimized.") + suggestions });
      }
    } catch (err) {
      toast({ title: "Optimization failed", description: "Could not optimize the diagram.", variant: "destructive" });
    } finally {
      setIsOptimizing(false);
    }
  }, [nodes, edges, diagram, setNodes, setEdges, pushHistory, reactFlowInstance, toast]);

  const handleAiGenerate = useCallback(async (prompt: string, diagramType: string) => {
    setIsGenerating(true);
    try {
      const res = await apiRequest("POST", "/api/diagrams/generate", { prompt, diagramType });
      const result = await res.json();

      if (result.nodes && result.edges) {
        setNodes(result.nodes);
        setEdges(result.edges);
        pushHistory(result.nodes, result.edges);
        setShowAiDialog(false);
        setTimeout(() => {
          reactFlowInstance.fitView({ padding: 0.2 });
        }, 200);
        toast({ title: "Diagram generated!", description: "AI has created your diagram." });
      }
    } catch (err) {
      toast({ title: "Generation failed", description: "Could not generate the diagram.", variant: "destructive" });
    } finally {
      setIsGenerating(false);
    }
  }, [setNodes, setEdges, pushHistory, reactFlowInstance, toast]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Delete" || e.key === "Backspace") {
        if (document.activeElement?.tagName === "INPUT" || document.activeElement?.tagName === "TEXTAREA") return;
        handleDelete();
      }
      if (e.ctrlKey || e.metaKey) {
        if (e.key === "z") { e.preventDefault(); handleUndo(); }
        if (e.key === "y") { e.preventDefault(); handleRedo(); }
        if (e.key === "s") { e.preventDefault(); saveMutation.mutate(); }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleDelete, handleUndo, handleRedo, saveMutation]);

  const enrichedNodes = useMemo(() => {
    const commentCounts: Record<string, number> = {};
    comments.forEach((c: any) => {
      if (c.nodeId) {
        commentCounts[c.nodeId] = (commentCounts[c.nodeId] || 0) + 1;
      }
    });
    return nodes.map((n) => ({
      ...n,
      data: {
        ...n.data,
        commentCount: commentCounts[n.id] || 0,
      },
    }));
  }, [nodes, comments]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full bg-background">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
          <p className="text-sm text-muted-foreground">Loading diagram...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full relative" ref={reactFlowWrapper}>
      <Toolbar
        activeTool={activeTool}
        onToolChange={setActiveTool}
        onAddNode={handleAddNode}
        onZoomIn={() => reactFlowInstance.zoomIn()}
        onZoomOut={() => reactFlowInstance.zoomOut()}
        onFitView={() => reactFlowInstance.fitView({ padding: 0.2 })}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onDelete={handleDelete}
        onExport={() => setShowExportDialog(true)}
        onAiGenerate={() => setShowAiDialog(true)}
        onAiChat={() => setShowAiChat(!showAiChat)}
        onOptimize={handleOptimize}
        onShare={() => setShowShareDialog(true)}
        onVersions={() => setShowVersions(!showVersions)}
        onTemplates={() => setShowTemplates(true)}
        onSOP={() => setShowSOP(true)}
        onComments={() => setShowComments(!showComments)}
        canUndo={historyIndex > 0}
        canRedo={historyIndex < history.length - 1}
        isOptimizing={isOptimizing}
        hasNodes={nodes.length > 0}
      />

      <div className="absolute top-3 left-3 z-50 flex items-center gap-2">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-48 text-xs font-medium bg-card/95 backdrop-blur-md border-card-border"
          data-testid="input-diagram-title"
        />
        <Button
          size="icon"
          variant="ghost"
          className="bg-card/95 backdrop-blur-md border border-card-border"
          onClick={() => saveMutation.mutate()}
          disabled={saveMutation.isPending}
          data-testid="button-save-diagram"
        >
          {saveStatus === "saving" ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : saveStatus === "saved" ? (
            <Check className="w-3.5 h-3.5 text-green-500" />
          ) : (
            <Save className="w-3.5 h-3.5" />
          )}
        </Button>
      </div>

      <PropertiesPanel
        selectedNode={selectedNode}
        selectedEdge={selectedEdge}
        onNodeChange={handleNodeChange}
        onEdgeChange={handleEdgeChange}
        onDelete={handleDelete}
        onClose={() => { setSelectedNode(null); setSelectedEdge(null); }}
      />

      <ReactFlow
        nodes={enrichedNodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={handleNodeClick}
        onEdgeClick={handleEdgeClick}
        onPaneClick={handlePaneClick}
        nodeTypes={nodeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        fitView
        snapToGrid
        snapGrid={[16, 16]}
        className="bg-background"
        proOptions={{ hideAttribution: true }}
        deleteKeyCode={null}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="hsl(var(--muted-foreground) / 0.15)"
        />
        <DiagramMiniMap />
      </ReactFlow>

      <AiGenerateDialog
        open={showAiDialog}
        onOpenChange={setShowAiDialog}
        onGenerate={handleAiGenerate}
        isGenerating={isGenerating}
      />

      <ExportDialog
        open={showExportDialog}
        onOpenChange={setShowExportDialog}
        onExport={handleExport}
      />

      <AiChatPanel
        open={showAiChat}
        onClose={() => setShowAiChat(false)}
        nodes={nodes}
        edges={edges}
        diagramType={(diagram as any)?.diagramType || "flowchart"}
        onApplyChanges={handleAiChatApply}
        onOptimize={handleOptimize}
        isOptimizing={isOptimizing}
      />

      {diagramId && (
        <ShareDialog
          open={showShareDialog}
          onOpenChange={setShowShareDialog}
          diagramId={diagramId}
          existingToken={shareToken}
          onTokenChange={setShareToken}
        />
      )}

      {diagramId && showVersions && (
        <VersionHistoryPanel
          diagramId={diagramId}
          onRestore={handleVersionRestore}
          onClose={() => setShowVersions(false)}
        />
      )}

      <TemplatesDialog
        open={showTemplates}
        onOpenChange={setShowTemplates}
        onApply={handleTemplateApply}
      />

      <SOPGeneratorDialog
        open={showSOP}
        onOpenChange={setShowSOP}
        title={title}
        diagramType={(diagram as any)?.diagramType || "flowchart"}
        nodes={nodes}
        edges={edges}
      />

      {showComments && (
        <CommentsPanel
          comments={comments}
          onCommentsChange={handleCommentsChange}
          selectedNodeId={selectedNode?.id}
          onClose={() => setShowComments(false)}
        />
      )}
    </div>
  );
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function DiagramEditor() {
  return (
    <ReactFlowProvider>
      <DiagramEditorInner />
    </ReactFlowProvider>
  );
}
