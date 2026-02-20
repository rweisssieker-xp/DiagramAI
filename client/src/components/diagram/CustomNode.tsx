import { memo, type CSSProperties } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { ShapeType } from "@/lib/diagramTypes";

interface CustomNodeData {
  label: string;
  shape?: ShapeType;
  color?: string;
  icon?: string;
  width?: number;
  height?: number;
  [key: string]: unknown;
}

function getShapeStyles(shape: ShapeType, color: string, w: number, h: number): CSSProperties {
  const base: CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    fontSize: "13px",
    fontWeight: 500,
    lineHeight: 1.3,
    color: "#fff",
    padding: "8px 14px",
    transition: "box-shadow 0.15s ease",
    wordBreak: "break-word",
    minWidth: `${w}px`,
    minHeight: `${h}px`,
  };

  switch (shape) {
    case "rectangle":
      return {
        ...base,
        background: color,
        borderRadius: "4px",
        border: `1.5px solid ${color}33`,
        boxShadow: `0 2px 8px ${color}30`,
      };
    case "rounded":
      return {
        ...base,
        background: color,
        borderRadius: "12px",
        border: `1.5px solid ${color}33`,
        boxShadow: `0 2px 8px ${color}30`,
      };
    case "diamond":
      return {
        ...base,
        background: color,
        borderRadius: "4px",
        transform: "rotate(45deg)",
        border: `1.5px solid ${color}33`,
        boxShadow: `0 2px 8px ${color}30`,
        width: `${Math.max(w, h)}px`,
        height: `${Math.max(w, h)}px`,
        minWidth: "unset",
        minHeight: "unset",
      };
    case "circle":
      return {
        ...base,
        background: color,
        borderRadius: "50%",
        border: `1.5px solid ${color}33`,
        boxShadow: `0 2px 8px ${color}30`,
        width: `${Math.max(w, h)}px`,
        height: `${Math.max(w, h)}px`,
        minWidth: "unset",
        minHeight: "unset",
      };
    case "cylinder":
      return {
        ...base,
        background: color,
        borderRadius: "4px",
        border: `1.5px solid ${color}33`,
        boxShadow: `0 2px 8px ${color}30`,
        borderTop: `3px solid ${color}aa`,
        borderBottom: `3px solid ${color}aa`,
        paddingTop: "14px",
        paddingBottom: "14px",
      };
    case "parallelogram":
      return {
        ...base,
        background: color,
        borderRadius: "4px",
        transform: "skewX(-10deg)",
        border: `1.5px solid ${color}33`,
        boxShadow: `0 2px 8px ${color}30`,
      };
    case "hexagon":
      return {
        ...base,
        background: color,
        borderRadius: "4px",
        clipPath: "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)",
        padding: "8px 28px",
      };
    default:
      return {
        ...base,
        background: color,
        borderRadius: "8px",
        border: `1.5px solid ${color}33`,
        boxShadow: `0 2px 8px ${color}30`,
      };
  }
}

function CustomNode({ data, selected }: NodeProps) {
  const nodeData = data as CustomNodeData;
  const shape = (nodeData.shape || "rounded") as ShapeType;
  const color = nodeData.color || "#3b82f6";
  const w = nodeData.width || 140;
  const h = nodeData.height || 50;
  const isDiamond = shape === "diamond";
  const isParallelogram = shape === "parallelogram";

  const shapeStyles = getShapeStyles(shape, color, w, h);

  if (selected) {
    shapeStyles.boxShadow = `0 0 0 2px ${color}, 0 2px 12px ${color}50`;
  }

  return (
    <div style={{ position: "relative" }}>
      <Handle
        type="target"
        position={Position.Top}
        style={{
          background: color,
          border: "2px solid #fff",
          width: 8,
          height: 8,
          zIndex: 10,
        }}
      />
      <Handle
        type="target"
        position={Position.Left}
        style={{
          background: color,
          border: "2px solid #fff",
          width: 8,
          height: 8,
          zIndex: 10,
        }}
      />
      <div style={shapeStyles}>
        <span
          style={{
            transform: isDiamond ? "rotate(-45deg)" : isParallelogram ? "skewX(10deg)" : "none",
            maxWidth: isDiamond ? `${Math.max(w, h) * 0.6}px` : "100%",
            fontSize: isDiamond ? "11px" : "13px",
          }}
        >
          {nodeData.label}
        </span>
      </div>
      {(nodeData.raci_responsible || nodeData.raci_accountable) && (
        <div
          style={{
            position: "absolute",
            top: -6,
            left: -6,
            background: "#8b5cf6",
            color: "#fff",
            fontSize: "8px",
            fontWeight: 700,
            borderRadius: "3px",
            padding: "1px 4px",
            lineHeight: 1.2,
            zIndex: 20,
            pointerEvents: "none",
          }}
          data-testid="badge-raci"
        >
          R
        </div>
      )}
      {(nodeData.kpi || nodeData.sla) && (
        <div
          style={{
            position: "absolute",
            top: -6,
            right: -6,
            background: "#f59e0b",
            color: "#fff",
            fontSize: "8px",
            fontWeight: 700,
            borderRadius: "3px",
            padding: "1px 4px",
            lineHeight: 1.2,
            zIndex: 20,
            pointerEvents: "none",
          }}
          data-testid="badge-kpi"
        >
          KPI
        </div>
      )}
      {nodeData.commentCount && (nodeData.commentCount as number) > 0 && (
        <div
          style={{
            position: "absolute",
            bottom: -6,
            right: -6,
            background: "#3b82f6",
            color: "#fff",
            fontSize: "8px",
            fontWeight: 700,
            borderRadius: "50%",
            width: 16,
            height: 16,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 20,
            pointerEvents: "none",
          }}
          data-testid="badge-comments"
        >
          {nodeData.commentCount as number}
        </div>
      )}
      <Handle
        type="source"
        position={Position.Bottom}
        style={{
          background: color,
          border: "2px solid #fff",
          width: 8,
          height: 8,
          zIndex: 10,
        }}
      />
      <Handle
        type="source"
        position={Position.Right}
        style={{
          background: color,
          border: "2px solid #fff",
          width: 8,
          height: 8,
          zIndex: 10,
        }}
      />
    </div>
  );
}

export default memo(CustomNode);
