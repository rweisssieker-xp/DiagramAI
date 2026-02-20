import { memo, type CSSProperties } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";

interface MindMapNodeData {
  label: string;
  color?: string;
  level?: number;
  [key: string]: unknown;
}

function MindMapNode({ data, selected }: NodeProps) {
  const d = data as MindMapNodeData;
  const color = d.color || "#3b82f6";
  const level = d.level || 0;

  const sizes = [
    { fontSize: "15px", padding: "12px 24px", fontWeight: 700, minWidth: "120px" },
    { fontSize: "13px", padding: "8px 18px", fontWeight: 600, minWidth: "100px" },
    { fontSize: "11px", padding: "6px 14px", fontWeight: 500, minWidth: "80px" },
    { fontSize: "10px", padding: "4px 10px", fontWeight: 500, minWidth: "60px" },
  ];

  const sizeConfig = sizes[Math.min(level, sizes.length - 1)];

  const style: CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    color: "#fff",
    borderRadius: level === 0 ? "12px" : "999px",
    background: level === 0 ? color : `${color}${level === 1 ? "cc" : level === 2 ? "88" : "55"}`,
    border: selected ? `2px solid ${color}` : `1.5px solid ${color}33`,
    boxShadow: selected ? `0 0 0 2px ${color}, 0 2px 12px ${color}50` : level === 0 ? `0 4px 16px ${color}40` : `0 2px 6px ${color}20`,
    whiteSpace: "nowrap",
    ...sizeConfig,
  };

  return (
    <div style={{ position: "relative" }} data-testid="mindmap-node">
      <Handle type="target" position={Position.Left} style={{ background: color, border: "2px solid #fff", width: 7, height: 7, zIndex: 10 }} />
      <Handle type="target" position={Position.Top} style={{ background: color, border: "2px solid #fff", width: 7, height: 7, zIndex: 10 }} />
      <div style={style}>
        {d.label}
      </div>
      <Handle type="source" position={Position.Right} style={{ background: color, border: "2px solid #fff", width: 7, height: 7, zIndex: 10 }} />
      <Handle type="source" position={Position.Bottom} style={{ background: color, border: "2px solid #fff", width: 7, height: 7, zIndex: 10 }} />
    </div>
  );
}

export default memo(MindMapNode);
