import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  ReactFlow,
  Background,
  Controls,
  BackgroundVariant,
  ReactFlowProvider,
  MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import CustomNode from "@/components/diagram/CustomNode";
import SequenceNode from "@/components/diagram/SequenceNode";
import ERTableNode from "@/components/diagram/ERTableNode";
import NetworkNode from "@/components/diagram/NetworkNode";
import MindMapNode from "@/components/diagram/MindMapNode";
import GroupNode from "@/components/diagram/GroupNode";
import { Loader2, GitBranch } from "lucide-react";

const nodeTypes = {
  custom: CustomNode,
  sequence: SequenceNode,
  erTable: ERTableNode,
  network: NetworkNode,
  mindmap: MindMapNode,
  group: GroupNode,
};

const defaultEdgeOptions = {
  type: "smoothstep",
  markerEnd: { type: MarkerType.ArrowClosed, width: 16, height: 16 },
  style: { strokeWidth: 2, stroke: "hsl(var(--muted-foreground))" },
};

function SharedViewInner() {
  const params = useParams<{ token: string }>();

  const { data, isLoading, error } = useQuery({
    queryKey: ["/api/shared", params.token],
    queryFn: async () => {
      const res = await fetch(`/api/shared/${params.token}`);
      if (!res.ok) throw new Error("Not found");
      return res.json();
    },
    enabled: !!params.token,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
          <p className="text-sm text-muted-foreground">Loading shared diagram...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="text-center space-y-3">
          <GitBranch className="w-10 h-10 text-muted-foreground/30 mx-auto" />
          <h2 className="text-lg font-semibold text-foreground">Diagram not found</h2>
          <p className="text-sm text-muted-foreground">This shared link may have expired or been removed.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-background">
      <header className="flex items-center gap-2 p-3 border-b border-border bg-background/95 backdrop-blur-md shrink-0">
        <div className="flex items-center justify-center w-7 h-7 rounded-md bg-primary">
          <GitBranch className="w-3.5 h-3.5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-sm font-semibold">{data.title}</h1>
          <p className="text-[10px] text-muted-foreground capitalize">Shared {data.diagramType} diagram</p>
        </div>
      </header>
      <div className="flex-1">
        <ReactFlow
          nodes={data.nodes || []}
          edges={data.edges || []}
          nodeTypes={nodeTypes}
          defaultEdgeOptions={defaultEdgeOptions}
          fitView
          className="bg-background"
          proOptions={{ hideAttribution: true }}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={false}
          panOnDrag
          zoomOnScroll
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1}
            color="hsl(var(--muted-foreground) / 0.15)"
          />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
    </div>
  );
}

export default function SharedView() {
  return (
    <ReactFlowProvider>
      <SharedViewInner />
    </ReactFlowProvider>
  );
}
