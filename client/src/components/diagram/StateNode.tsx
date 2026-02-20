import { memo, type CSSProperties } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";

interface StateNodeData {
  label: string;
  color?: string;
  stateType?: "initial" | "final" | "state" | "composite";
  actions?: string[];
  [key: string]: unknown;
}

function StateNode({ data, selected }: NodeProps) {
  const d = data as StateNodeData;
  const color = d.color || "#3b82f6";
  const stateType = d.stateType || "state";
  const actions = d.actions || [];

  if (stateType === "initial") {
    return (
      <div style={{ position: "relative" }} data-testid="state-node">
        <div style={{
          width: 28,
          height: 28,
          borderRadius: "50%",
          background: color,
          border: selected ? `2px solid ${color}` : `1.5px solid ${color}66`,
          boxShadow: selected ? `0 0 0 2px ${color}` : `0 2px 6px ${color}30`,
        }} />
        <Handle type="source" position={Position.Bottom} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
        <Handle type="source" position={Position.Right} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
      </div>
    );
  }

  if (stateType === "final") {
    return (
      <div style={{ position: "relative" }} data-testid="state-node">
        <Handle type="target" position={Position.Top} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
        <Handle type="target" position={Position.Left} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
        <div style={{
          width: 28,
          height: 28,
          borderRadius: "50%",
          border: `3px solid ${color}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: selected ? `0 0 0 2px ${color}` : "none",
        }}>
          <div style={{ width: 16, height: 16, borderRadius: "50%", background: color }} />
        </div>
      </div>
    );
  }

  const containerStyle: CSSProperties = {
    minWidth: "140px",
    borderRadius: "12px",
    overflow: "hidden",
    border: selected ? `2px solid ${color}` : `1.5px solid ${color}44`,
    boxShadow: selected ? `0 0 0 2px ${color}, 0 2px 12px ${color}50` : `0 2px 8px ${color}30`,
    background: "#1a1a2e",
    fontSize: "12px",
  };

  const headerStyle: CSSProperties = {
    background: color,
    color: "#fff",
    padding: "8px 14px",
    fontWeight: 600,
    fontSize: "12px",
    textAlign: "center",
  };

  const actionsStyle: CSSProperties = {
    padding: "6px 10px",
    fontSize: "10px",
    color: "rgba(255,255,255,0.7)",
    fontFamily: "monospace",
  };

  return (
    <div style={{ position: "relative" }} data-testid="state-node">
      <Handle type="target" position={Position.Top} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
      <Handle type="target" position={Position.Left} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
      <div style={containerStyle}>
        <div style={headerStyle}>{d.label}</div>
        {actions.length > 0 && (
          <div style={actionsStyle}>
            {actions.map((a, i) => (
              <div key={i}>• {a}</div>
            ))}
          </div>
        )}
      </div>
      <Handle type="source" position={Position.Bottom} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
      <Handle type="source" position={Position.Right} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
    </div>
  );
}

export default memo(StateNode);
