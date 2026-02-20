import { memo, type CSSProperties } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";

interface UseCaseNodeData {
  label: string;
  color?: string;
  nodeRole?: "actor" | "usecase" | "system";
  [key: string]: unknown;
}

function UseCaseNode({ data, selected }: NodeProps) {
  const d = data as UseCaseNodeData;
  const color = d.color || "#3b82f6";
  const nodeRole = d.nodeRole || "usecase";

  if (nodeRole === "actor") {
    return (
      <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }} data-testid="usecase-node">
        <Handle type="target" position={Position.Left} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
        <svg width="40" height="56" viewBox="0 0 40 56" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="20" cy="10" r="8" />
          <line x1="20" y1="18" x2="20" y2="38" />
          <line x1="6" y1="26" x2="34" y2="26" />
          <line x1="20" y1="38" x2="8" y2="54" />
          <line x1="20" y1="38" x2="32" y2="54" />
        </svg>
        <span style={{
          fontSize: "11px",
          fontWeight: 600,
          color: "#fff",
          whiteSpace: "nowrap",
          textAlign: "center",
        }}>{d.label}</span>
        <Handle type="source" position={Position.Right} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
      </div>
    );
  }

  if (nodeRole === "system") {
    const containerStyle: CSSProperties = {
      minWidth: "300px",
      minHeight: "200px",
      borderRadius: "4px",
      border: selected ? `2px solid ${color}` : `1.5px dashed ${color}55`,
      background: `${color}08`,
      position: "relative",
      boxShadow: selected ? `0 0 0 2px ${color}33` : "none",
    };
    const labelStyle: CSSProperties = {
      position: "absolute",
      top: "8px",
      left: "12px",
      fontSize: "12px",
      fontWeight: 700,
      color: color,
      textTransform: "uppercase",
      letterSpacing: "0.5px",
    };
    return (
      <div style={{ position: "relative" }} data-testid="usecase-node">
        <div style={containerStyle}>
          <div style={labelStyle}>{d.label}</div>
        </div>
      </div>
    );
  }

  const ovalStyle: CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    fontSize: "11px",
    fontWeight: 600,
    color: "#fff",
    padding: "14px 28px",
    background: `${color}22`,
    borderRadius: "50%",
    border: selected ? `2px solid ${color}` : `1.5px solid ${color}44`,
    boxShadow: selected ? `0 0 0 2px ${color}, 0 2px 12px ${color}50` : `0 2px 8px ${color}30`,
    minWidth: "130px",
    minHeight: "70px",
    whiteSpace: "nowrap",
  };

  return (
    <div style={{ position: "relative" }} data-testid="usecase-node">
      <Handle type="target" position={Position.Left} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
      <Handle type="target" position={Position.Top} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
      <div style={ovalStyle}>{d.label}</div>
      <Handle type="source" position={Position.Right} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
      <Handle type="source" position={Position.Bottom} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
    </div>
  );
}

export default memo(UseCaseNode);
