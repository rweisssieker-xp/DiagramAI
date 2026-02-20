import { memo, type CSSProperties } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";

interface C4NodeData {
  label: string;
  color?: string;
  c4Type?: "person" | "system" | "container" | "component" | "boundary";
  technology?: string;
  description?: string;
  external?: boolean;
  [key: string]: unknown;
}

function C4Node({ data, selected }: NodeProps) {
  const d = data as C4NodeData;
  const color = d.color || "#3b82f6";
  const c4Type = d.c4Type || "system";
  const isExternal = d.external;

  const handleStyle = { background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 };

  if (c4Type === "person") {
    return (
      <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }} data-testid="c4-node">
        <Handle type="target" position={Position.Top} style={handleStyle} />
        <Handle type="target" position={Position.Left} style={handleStyle} />
        <div style={{
          width: 44, height: 44, borderRadius: "50%",
          background: isExternal ? `${color}33` : color,
          border: `2px solid ${color}`,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="7" r="4" /><path d="M5.5 21v-2a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v2" />
          </svg>
        </div>
        <div style={{
          background: isExternal ? `${color}22` : `${color}33`,
          border: `1px solid ${color}55`,
          borderRadius: "6px", padding: "6px 14px", textAlign: "center", minWidth: "100px",
        }}>
          <div style={{ fontSize: "12px", fontWeight: 700, color: "#fff" }}>{d.label}</div>
          {d.description && <div style={{ fontSize: "9px", color: "rgba(255,255,255,0.6)", marginTop: 2 }}>{d.description}</div>}
          {isExternal && <div style={{ fontSize: "8px", color: "rgba(255,255,255,0.4)", marginTop: 2 }}>[External]</div>}
        </div>
        <Handle type="source" position={Position.Bottom} style={handleStyle} />
        <Handle type="source" position={Position.Right} style={handleStyle} />
      </div>
    );
  }

  if (c4Type === "boundary") {
    return (
      <div style={{ position: "relative" }} data-testid="c4-node">
        <div style={{
          width: "400px", height: "250px",
          borderRadius: "8px",
          border: selected ? `2px dashed ${color}` : `1.5px dashed ${color}55`,
          background: `${color}06`,
          position: "relative",
        }}>
          <div style={{
            position: "absolute", top: "-10px", left: "12px",
            fontSize: "11px", fontWeight: 700, color,
            background: "#1a1a2e", padding: "2px 8px", borderRadius: "4px",
            border: `1px solid ${color}33`,
          }}>
            {d.label}
          </div>
          {d.technology && (
            <div style={{
              position: "absolute", top: "10px", left: "12px",
              fontSize: "9px", color: "rgba(255,255,255,0.4)",
            }}>
              [{d.technology}]
            </div>
          )}
        </div>
      </div>
    );
  }

  const containerStyle: CSSProperties = {
    minWidth: "160px",
    maxWidth: "220px",
    borderRadius: "8px",
    overflow: "hidden",
    border: selected ? `2px solid ${color}` : isExternal ? `1.5px dashed ${color}55` : `1.5px solid ${color}44`,
    boxShadow: selected ? `0 0 0 2px ${color}, 0 2px 12px ${color}50` : `0 2px 8px ${color}30`,
    background: isExternal ? `${color}11` : `${color}22`,
    fontSize: "12px",
    textAlign: "center",
    padding: "12px 14px",
  };

  const typeLabels: Record<string, string> = {
    system: "System",
    container: "Container",
    component: "Component",
  };

  return (
    <div style={{ position: "relative" }} data-testid="c4-node">
      <Handle type="target" position={Position.Top} style={handleStyle} />
      <Handle type="target" position={Position.Left} style={handleStyle} />
      <div style={containerStyle}>
        <div style={{ fontSize: "12px", fontWeight: 700, color: "#fff", marginBottom: 4 }}>{d.label}</div>
        {d.technology && <div style={{ fontSize: "9px", color: "rgba(255,255,255,0.5)", marginBottom: 4 }}>[{d.technology}]</div>}
        {d.description && <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.6)", lineHeight: 1.3 }}>{d.description}</div>}
        <div style={{ fontSize: "8px", color: "rgba(255,255,255,0.3)", marginTop: 6, textTransform: "uppercase" }}>
          {isExternal ? `External ${typeLabels[c4Type] || c4Type}` : typeLabels[c4Type] || c4Type}
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} style={handleStyle} />
      <Handle type="source" position={Position.Right} style={handleStyle} />
    </div>
  );
}

export default memo(C4Node);
