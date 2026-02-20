import { memo, type CSSProperties } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";

interface ClassField {
  name: string;
  type: string;
  visibility?: "+" | "-" | "#" | "~";
}

interface ClassMethod {
  name: string;
  returnType?: string;
  visibility?: "+" | "-" | "#" | "~";
}

interface ClassNodeData {
  label: string;
  color?: string;
  stereotype?: string;
  attributes?: ClassField[];
  methods?: ClassMethod[];
  [key: string]: unknown;
}

function ClassNode({ data, selected }: NodeProps) {
  const d = data as ClassNodeData;
  const color = d.color || "#3b82f6";
  const attributes = d.attributes || [];
  const methods = d.methods || [];

  const containerStyle: CSSProperties = {
    minWidth: "200px",
    borderRadius: "4px",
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
    textAlign: "center",
  };

  const stereotypeStyle: CSSProperties = {
    fontSize: "9px",
    fontWeight: 400,
    opacity: 0.8,
    fontStyle: "italic",
  };

  const sectionStyle: CSSProperties = {
    padding: "6px 10px",
    borderBottom: "1px solid rgba(255,255,255,0.1)",
    minHeight: "24px",
  };

  const itemStyle: CSSProperties = {
    fontSize: "11px",
    color: "rgba(255,255,255,0.85)",
    padding: "2px 0",
    fontFamily: "monospace",
  };

  return (
    <div style={{ position: "relative" }} data-testid="class-node">
      <Handle type="target" position={Position.Top} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
      <Handle type="target" position={Position.Left} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
      <div style={containerStyle}>
        <div style={headerStyle}>
          {d.stereotype && <div style={stereotypeStyle}>&laquo;{d.stereotype}&raquo;</div>}
          {d.label}
        </div>
        <div style={sectionStyle}>
          {attributes.length > 0 ? (
            attributes.map((attr, i) => (
              <div key={i} style={itemStyle}>
                {attr.visibility || "+"} {attr.name}: {attr.type}
              </div>
            ))
          ) : (
            <div style={{ ...itemStyle, color: "rgba(255,255,255,0.3)" }}>—</div>
          )}
        </div>
        <div style={{ ...sectionStyle, borderBottom: "none" }}>
          {methods.length > 0 ? (
            methods.map((m, i) => (
              <div key={i} style={itemStyle}>
                {m.visibility || "+"} {m.name}(){m.returnType ? `: ${m.returnType}` : ""}
              </div>
            ))
          ) : (
            <div style={{ ...itemStyle, color: "rgba(255,255,255,0.3)" }}>—</div>
          )}
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
      <Handle type="source" position={Position.Right} style={{ background: color, border: "2px solid #fff", width: 8, height: 8, zIndex: 10 }} />
    </div>
  );
}

export default memo(ClassNode);
