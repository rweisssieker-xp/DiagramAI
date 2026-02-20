import { memo, type CSSProperties } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";

interface BPMNNodeData {
  label: string;
  color?: string;
  bpmnType?: "task" | "event-start" | "event-end" | "event-intermediate" | "gateway-exclusive" | "gateway-parallel" | "gateway-inclusive" | "subprocess" | "pool" | "lane";
  [key: string]: unknown;
}

function BPMNNode({ data, selected }: NodeProps) {
  const d = data as BPMNNodeData;
  const color = d.color || "#3b82f6";
  const bpmnType = d.bpmnType || "task";

  const handleStyle = { background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 };

  if (bpmnType === "event-start" || bpmnType === "event-end" || bpmnType === "event-intermediate") {
    const size = 36;
    const strokeWidth = bpmnType === "event-end" ? 3 : bpmnType === "event-intermediate" ? 1.5 : 2;
    return (
      <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }} data-testid="bpmn-node">
        {bpmnType !== "event-start" && <Handle type="target" position={Position.Left} style={handleStyle} />}
        {bpmnType !== "event-start" && <Handle type="target" position={Position.Top} style={handleStyle} />}
        <div style={{
          width: size, height: size, borderRadius: "50%",
          border: `${strokeWidth}px solid ${color}`,
          background: bpmnType === "event-start" ? `${color}22` : bpmnType === "event-end" ? `${color}44` : "transparent",
          boxShadow: selected ? `0 0 0 2px ${color}` : `0 2px 6px ${color}30`,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          {bpmnType === "event-start" && (
            <svg width="14" height="14" viewBox="0 0 24 24" fill={color} stroke="none"><polygon points="8,5 19,12 8,19" /></svg>
          )}
          {bpmnType === "event-end" && (
            <div style={{ width: 16, height: 16, borderRadius: "50%", background: color }} />
          )}
        </div>
        <span style={{ fontSize: "10px", color: "#fff", whiteSpace: "nowrap", fontWeight: 500 }}>{d.label}</span>
        {bpmnType !== "event-end" && <Handle type="source" position={Position.Right} style={handleStyle} />}
        {bpmnType !== "event-end" && <Handle type="source" position={Position.Bottom} style={handleStyle} />}
      </div>
    );
  }

  if (bpmnType?.startsWith("gateway")) {
    const size = 44;
    return (
      <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }} data-testid="bpmn-node">
        <Handle type="target" position={Position.Left} style={handleStyle} />
        <Handle type="target" position={Position.Top} style={handleStyle} />
        <div style={{
          width: size, height: size,
          transform: "rotate(45deg)",
          border: selected ? `2px solid ${color}` : `1.5px solid ${color}66`,
          background: `${color}15`,
          boxShadow: selected ? `0 0 0 2px ${color}` : `0 2px 6px ${color}30`,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <span style={{ transform: "rotate(-45deg)", fontSize: "16px", fontWeight: 700, color }}>
            {bpmnType === "gateway-exclusive" ? "✕" : bpmnType === "gateway-parallel" ? "+" : "○"}
          </span>
        </div>
        <span style={{ fontSize: "10px", color: "#fff", whiteSpace: "nowrap", fontWeight: 500 }}>{d.label}</span>
        <Handle type="source" position={Position.Right} style={handleStyle} />
        <Handle type="source" position={Position.Bottom} style={handleStyle} />
      </div>
    );
  }

  if (bpmnType === "pool" || bpmnType === "lane") {
    const w = bpmnType === "pool" ? 600 : 560;
    const h = bpmnType === "pool" ? 300 : 120;
    return (
      <div style={{ position: "relative" }} data-testid="bpmn-node">
        <div style={{
          width: `${w}px`, height: `${h}px`,
          border: selected ? `2px solid ${color}` : `1.5px solid ${color}44`,
          borderRadius: "4px",
          background: `${color}06`,
          display: "flex",
        }}>
          <div style={{
            width: "30px",
            background: color,
            display: "flex", alignItems: "center", justifyContent: "center",
            writingMode: "vertical-rl", textOrientation: "mixed",
            color: "#fff", fontWeight: 700, fontSize: "11px",
            letterSpacing: "1px",
          }}>
            {d.label}
          </div>
        </div>
      </div>
    );
  }

  const taskStyle: CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    fontSize: "11px",
    fontWeight: 600,
    color: "#fff",
    padding: "10px 18px",
    background: `${color}22`,
    borderRadius: "8px",
    border: selected ? `2px solid ${color}` : `1.5px solid ${color}44`,
    boxShadow: selected ? `0 0 0 2px ${color}, 0 2px 12px ${color}50` : `0 2px 8px ${color}30`,
    minWidth: "120px",
    whiteSpace: "nowrap",
  };

  if (bpmnType === "subprocess") {
    taskStyle.borderBottom = `3px solid ${color}`;
  }

  return (
    <div style={{ position: "relative" }} data-testid="bpmn-node">
      <Handle type="target" position={Position.Left} style={handleStyle} />
      <Handle type="target" position={Position.Top} style={handleStyle} />
      <div style={taskStyle}>
        {bpmnType === "subprocess" && <span style={{ marginRight: 6, fontSize: "10px" }}>⊞</span>}
        {d.label}
      </div>
      <Handle type="source" position={Position.Right} style={handleStyle} />
      <Handle type="source" position={Position.Bottom} style={handleStyle} />
    </div>
  );
}

export default memo(BPMNNode);
