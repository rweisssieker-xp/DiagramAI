import { memo, type CSSProperties } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";

interface GanttNodeData {
  label: string;
  color?: string;
  ganttType?: "task" | "milestone" | "phase" | "header";
  startDay?: number;
  duration?: number;
  progress?: number;
  assignee?: string;
  [key: string]: unknown;
}

function GanttNode({ data, selected }: NodeProps) {
  const d = data as GanttNodeData;
  const color = d.color || "#3b82f6";
  const ganttType = d.ganttType || "task";
  const progress = d.progress || 0;
  const duration = d.duration || 5;

  const handleStyle = { background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 };

  if (ganttType === "milestone") {
    return (
      <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }} data-testid="gantt-node">
        <Handle type="target" position={Position.Left} style={handleStyle} />
        <div style={{
          width: 20, height: 20,
          transform: "rotate(45deg)",
          background: color,
          border: selected ? `2px solid #fff` : `1px solid ${color}`,
          boxShadow: selected ? `0 0 0 2px ${color}` : `0 2px 6px ${color}40`,
        }} />
        <span style={{ fontSize: "10px", fontWeight: 600, color: "#fff", whiteSpace: "nowrap" }}>{d.label}</span>
        <Handle type="source" position={Position.Right} style={handleStyle} />
      </div>
    );
  }

  if (ganttType === "header") {
    return (
      <div style={{ position: "relative" }} data-testid="gantt-node">
        <div style={{
          padding: "6px 16px",
          background: `${color}33`,
          borderRadius: "4px",
          border: `1px solid ${color}44`,
          fontSize: "11px",
          fontWeight: 700,
          color,
          textTransform: "uppercase",
          letterSpacing: "0.5px",
          whiteSpace: "nowrap" as const,
        }}>
          {d.label}
        </div>
      </div>
    );
  }

  if (ganttType === "phase") {
    const barWidth = Math.max(duration * 30, 80);
    return (
      <div style={{ position: "relative" }} data-testid="gantt-node">
        <Handle type="target" position={Position.Left} style={handleStyle} />
        <div style={{
          width: `${barWidth}px`, height: "20px",
          background: `${color}44`,
          borderRadius: "2px",
          border: selected ? `2px solid ${color}` : `1px solid ${color}33`,
          position: "relative",
        }}>
          <div style={{
            position: "absolute", left: 0, top: -16,
            fontSize: "10px", fontWeight: 700, color, whiteSpace: "nowrap",
          }}>
            {d.label}
          </div>
          <div style={{
            position: "absolute", left: 0, bottom: -2,
            width: "8px", height: "8px",
            borderLeft: `2px solid ${color}`,
            borderBottom: `2px solid ${color}`,
          }} />
          <div style={{
            position: "absolute", right: 0, bottom: -2,
            width: "8px", height: "8px",
            borderRight: `2px solid ${color}`,
            borderBottom: `2px solid ${color}`,
          }} />
        </div>
        <Handle type="source" position={Position.Right} style={handleStyle} />
      </div>
    );
  }

  const barWidth = Math.max(duration * 30, 60);
  const barStyle: CSSProperties = {
    width: `${barWidth}px`,
    height: "28px",
    borderRadius: "4px",
    background: `${color}33`,
    border: selected ? `2px solid ${color}` : `1px solid ${color}44`,
    boxShadow: selected ? `0 0 0 2px ${color}` : `0 1px 4px ${color}20`,
    position: "relative",
    overflow: "hidden",
    display: "flex",
    alignItems: "center",
    paddingLeft: "8px",
  };

  return (
    <div style={{ position: "relative" }} data-testid="gantt-node">
      <Handle type="target" position={Position.Left} style={handleStyle} />
      <div style={barStyle}>
        {progress > 0 && (
          <div style={{
            position: "absolute", left: 0, top: 0, bottom: 0,
            width: `${Math.min(progress, 100)}%`,
            background: `${color}66`,
            borderRadius: "4px 0 0 4px",
          }} />
        )}
        <span style={{ fontSize: "10px", fontWeight: 600, color: "#fff", zIndex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {d.label}
        </span>
        {d.assignee && (
          <span style={{ position: "absolute", right: 6, fontSize: "8px", color: "rgba(255,255,255,0.5)", zIndex: 1 }}>
            {d.assignee}
          </span>
        )}
      </div>
      <Handle type="source" position={Position.Right} style={handleStyle} />
    </div>
  );
}

export default memo(GanttNode);
