import { memo, type CSSProperties } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";

interface GroupNodeData {
  label: string;
  color?: string;
  width?: number;
  height?: number;
  [key: string]: unknown;
}

function GroupNode({ data, selected }: NodeProps) {
  const d = data as GroupNodeData;
  const color = d.color || "#3b82f6";
  const w = d.width || 400;
  const h = d.height || 250;

  const containerStyle: CSSProperties = {
    width: `${w}px`,
    height: `${h}px`,
    borderRadius: "8px",
    border: selected ? `2px dashed ${color}` : `1.5px dashed ${color}55`,
    background: `${color}08`,
    position: "relative",
    boxShadow: selected ? `0 0 0 2px ${color}33` : "none",
  };

  const labelStyle: CSSProperties = {
    position: "absolute",
    top: "-10px",
    left: "12px",
    fontSize: "11px",
    fontWeight: 700,
    color: color,
    background: "#1a1a2e",
    padding: "2px 8px",
    borderRadius: "4px",
    border: `1px solid ${color}33`,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  };

  return (
    <div style={{ position: "relative" }} data-testid="group-node">
      <Handle type="target" position={Position.Top} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
      <Handle type="target" position={Position.Left} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
      <div style={containerStyle}>
        <div style={labelStyle}>{d.label}</div>
      </div>
      <Handle type="source" position={Position.Bottom} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
      <Handle type="source" position={Position.Right} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
    </div>
  );
}

export default memo(GroupNode);
