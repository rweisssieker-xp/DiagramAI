import { memo, type CSSProperties } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";

interface DataFlowNodeData {
  label: string;
  color?: string;
  dfdType?: "process" | "datastore" | "external" | "dataflow";
  processId?: string;
  [key: string]: unknown;
}

function DataFlowNode({ data, selected }: NodeProps) {
  const d = data as DataFlowNodeData;
  const color = d.color || "#3b82f6";
  const dfdType = d.dfdType || "process";

  const handleStyle = { background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 };

  if (dfdType === "process") {
    return (
      <div style={{ position: "relative" }} data-testid="dataflow-node">
        <Handle type="target" position={Position.Left} style={handleStyle} />
        <Handle type="target" position={Position.Top} style={handleStyle} />
        <div style={{
          width: 80, height: 80, borderRadius: "50%",
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          background: `${color}22`,
          border: selected ? `2px solid ${color}` : `1.5px solid ${color}44`,
          boxShadow: selected ? `0 0 0 2px ${color}, 0 2px 12px ${color}50` : `0 2px 8px ${color}30`,
          textAlign: "center",
        }}>
          {d.processId && <span style={{ fontSize: "9px", color: "rgba(255,255,255,0.5)", fontWeight: 700 }}>{d.processId}</span>}
          <span style={{ fontSize: "11px", fontWeight: 600, color: "#fff", lineHeight: 1.2, padding: "0 6px" }}>{d.label}</span>
        </div>
        <Handle type="source" position={Position.Right} style={handleStyle} />
        <Handle type="source" position={Position.Bottom} style={handleStyle} />
      </div>
    );
  }

  if (dfdType === "datastore") {
    return (
      <div style={{ position: "relative" }} data-testid="dataflow-node">
        <Handle type="target" position={Position.Left} style={handleStyle} />
        <Handle type="target" position={Position.Top} style={handleStyle} />
        <div style={{
          minWidth: "140px",
          borderTop: `2px solid ${color}`,
          borderBottom: `2px solid ${color}`,
          background: `${color}12`,
          padding: "8px 14px",
          display: "flex", alignItems: "center", gap: "8px",
          boxShadow: selected ? `0 0 0 2px ${color}` : `0 2px 6px ${color}20`,
        }}>
          <span style={{ fontSize: "10px", fontWeight: 700, color, minWidth: "20px" }}>D{d.processId || ""}</span>
          <span style={{ fontSize: "11px", fontWeight: 600, color: "#fff", whiteSpace: "nowrap" }}>{d.label}</span>
        </div>
        <Handle type="source" position={Position.Right} style={handleStyle} />
        <Handle type="source" position={Position.Bottom} style={handleStyle} />
      </div>
    );
  }

  const externalStyle: CSSProperties = {
    minWidth: "120px",
    padding: "10px 16px",
    background: `${color}18`,
    border: selected ? `2px solid ${color}` : `1.5px solid ${color}44`,
    boxShadow: selected ? `0 0 0 2px ${color}, 0 2px 12px ${color}50` : `0 2px 8px ${color}30`,
    textAlign: "center",
    fontSize: "11px",
    fontWeight: 600,
    color: "#fff",
    whiteSpace: "nowrap" as const,
  };

  return (
    <div style={{ position: "relative" }} data-testid="dataflow-node">
      <Handle type="target" position={Position.Left} style={handleStyle} />
      <Handle type="target" position={Position.Top} style={handleStyle} />
      <div style={externalStyle}>{d.label}</div>
      <Handle type="source" position={Position.Right} style={handleStyle} />
      <Handle type="source" position={Position.Bottom} style={handleStyle} />
    </div>
  );
}

export default memo(DataFlowNode);
