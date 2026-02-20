import { memo, type CSSProperties } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";

interface OrgChartNodeData {
  label: string;
  color?: string;
  role?: string;
  department?: string;
  avatar?: string;
  [key: string]: unknown;
}

function OrgChartNode({ data, selected }: NodeProps) {
  const d = data as OrgChartNodeData;
  const color = d.color || "#3b82f6";

  const containerStyle: CSSProperties = {
    minWidth: "160px",
    borderRadius: "8px",
    overflow: "hidden",
    border: selected ? `2px solid ${color}` : `1.5px solid ${color}44`,
    boxShadow: selected ? `0 0 0 2px ${color}, 0 2px 12px ${color}50` : `0 2px 8px ${color}30`,
    background: "#1a1a2e",
    fontSize: "12px",
    textAlign: "center",
  };

  const avatarStyle: CSSProperties = {
    width: 36,
    height: 36,
    borderRadius: "50%",
    background: `${color}33`,
    border: `2px solid ${color}`,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 6px",
  };

  return (
    <div style={{ position: "relative" }} data-testid="orgchart-node">
      <Handle type="target" position={Position.Top} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
      <div style={containerStyle}>
        <div style={{ background: color, padding: "3px 0", fontSize: "9px", fontWeight: 600, color: "#fff", textTransform: "uppercase", letterSpacing: "0.5px" }}>
          {d.department || ""}
        </div>
        <div style={{ padding: "10px 12px 8px" }}>
          <div style={avatarStyle}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="7" r="4" />
              <path d="M5.5 21v-2a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v2" />
            </svg>
          </div>
          <div style={{ fontWeight: 700, color: "#fff", fontSize: "12px", marginBottom: 2 }}>{d.label}</div>
          {d.role && (
            <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.5)", fontStyle: "italic" }}>{d.role}</div>
          )}
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
      <Handle type="source" position={Position.Left} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
      <Handle type="source" position={Position.Right} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
    </div>
  );
}

export default memo(OrgChartNode);
