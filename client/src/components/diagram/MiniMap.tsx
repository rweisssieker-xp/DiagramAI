import { MiniMap as RFMiniMap } from "@xyflow/react";

export default function DiagramMiniMap() {
  return (
    <RFMiniMap
      style={{
        bottom: 12,
        right: 12,
        width: 140,
        height: 100,
        borderRadius: 8,
        border: "1px solid hsl(var(--border))",
        backgroundColor: "hsl(var(--card))",
      }}
      maskColor="hsl(var(--muted) / 0.5)"
      nodeColor={(node) => {
        const data = node.data as Record<string, any>;
        return (data.color as string) || "#3b82f6";
      }}
      pannable
      zoomable
    />
  );
}
