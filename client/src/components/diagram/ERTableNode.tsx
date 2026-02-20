import { memo, type CSSProperties } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";

interface ERField {
  name: string;
  type: string;
  isPrimary?: boolean;
  isForeign?: boolean;
}

interface ERTableNodeData {
  label: string;
  color?: string;
  fields?: ERField[];
  [key: string]: unknown;
}

function ERTableNode({ data, selected }: NodeProps) {
  const d = data as ERTableNodeData;
  const color = d.color || "#3b82f6";
  const fields = d.fields || [];

  const containerStyle: CSSProperties = {
    minWidth: "180px",
    borderRadius: "6px",
    overflow: "hidden",
    border: selected ? `2px solid ${color}` : `1.5px solid ${color}44`,
    boxShadow: selected ? `0 0 0 2px ${color}, 0 2px 12px ${color}50` : `0 2px 8px ${color}30`,
    background: "#1a1a2e",
    fontSize: "12px",
  };

  const headerStyle: CSSProperties = {
    background: color,
    color: "#fff",
    padding: "8px 12px",
    fontWeight: 700,
    fontSize: "12px",
    display: "flex",
    alignItems: "center",
    gap: "6px",
  };

  const fieldStyle: CSSProperties = {
    padding: "5px 12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    borderBottom: "1px solid rgba(255,255,255,0.06)",
    color: "rgba(255,255,255,0.85)",
    fontSize: "11px",
  };

  return (
    <div style={{ position: "relative" }} data-testid="er-table-node">
      <Handle type="target" position={Position.Top} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
      <Handle type="target" position={Position.Left} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
      <div style={containerStyle}>
        <div style={headerStyle}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <line x1="3" y1="9" x2="21" y2="9" />
            <line x1="3" y1="15" x2="21" y2="15" />
            <line x1="9" y1="3" x2="9" y2="21" />
          </svg>
          {d.label}
        </div>
        {fields.length > 0 ? (
          fields.map((field, i) => (
            <div key={i} style={fieldStyle}>
              <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                {field.isPrimary && <span style={{ color: "#f59e0b", fontSize: "10px", fontWeight: 700 }}>PK</span>}
                {field.isForeign && <span style={{ color: "#06b6d4", fontSize: "10px", fontWeight: 700 }}>FK</span>}
                <span>{field.name}</span>
              </span>
              <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "10px" }}>{field.type}</span>
            </div>
          ))
        ) : (
          <div style={{ ...fieldStyle, color: "rgba(255,255,255,0.3)" }}>No fields defined</div>
        )}
      </div>
      <Handle type="source" position={Position.Bottom} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
      <Handle type="source" position={Position.Right} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
    </div>
  );
}

export default memo(ERTableNode);
