import { memo, type CSSProperties } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";

interface SequenceNodeData {
  label: string;
  color?: string;
  isActor?: boolean;
  lifelineHeight?: number;
  [key: string]: unknown;
}

function SequenceNode({ data, selected }: NodeProps) {
  const d = data as SequenceNodeData;
  const color = d.color || "#3b82f6";
  const lifelineHeight = d.lifelineHeight || 400;
  const isActor = d.isActor;

  const boxStyle: CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    fontSize: "12px",
    fontWeight: 600,
    color: "#fff",
    padding: "8px 20px",
    background: color,
    borderRadius: "6px",
    border: selected ? `2px solid ${color}` : `1.5px solid ${color}44`,
    boxShadow: selected ? `0 0 0 2px ${color}, 0 2px 12px ${color}50` : `0 2px 8px ${color}30`,
    minWidth: "100px",
    position: "relative" as const,
    zIndex: 2,
    whiteSpace: "nowrap" as const,
  };

  const lifelineStyle: CSSProperties = {
    position: "absolute",
    top: "100%",
    left: "50%",
    transform: "translateX(-50%)",
    width: "2px",
    height: `${lifelineHeight}px`,
    borderLeft: `2px dashed ${color}55`,
    zIndex: 1,
  };

  return (
    <div style={{ position: "relative" }} data-testid="sequence-node">
      <Handle type="target" position={Position.Left} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
      <Handle type="target" position={Position.Top} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
      <div style={boxStyle}>
        {isActor && (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 6 }}>
            <circle cx="12" cy="7" r="4" />
            <path d="M5.5 21v-2a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v2" />
          </svg>
        )}
        {d.label}
      </div>
      <div style={lifelineStyle} />
      <Handle type="source" position={Position.Right} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
      <Handle type="source" position={Position.Bottom} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10, top: `${lifelineHeight + 30}px` }} />
    </div>
  );
}

export default memo(SequenceNode);
