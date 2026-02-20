export const DIAGRAM_TYPES = [
  { value: "flowchart", label: "Flowchart" },
  { value: "sequence", label: "Sequence Diagram" },
  { value: "er", label: "ER Diagram" },
  { value: "architecture", label: "System Architecture" },
  { value: "mindmap", label: "Mind Map" },
  { value: "network", label: "Network Diagram" },
  { value: "class", label: "Class Diagram (UML)" },
  { value: "state", label: "State Diagram" },
  { value: "orgchart", label: "Org Chart" },
  { value: "usecase", label: "Use Case Diagram" },
  { value: "bpmn", label: "BPMN Process" },
  { value: "dataflow", label: "Data Flow Diagram" },
  { value: "c4", label: "C4 Architecture" },
  { value: "gantt", label: "Gantt Chart" },
] as const;

export const NODE_SHAPES = [
  { value: "rectangle", label: "Rectangle", icon: "Square" },
  { value: "rounded", label: "Rounded", icon: "RectangleHorizontal" },
  { value: "diamond", label: "Diamond", icon: "Diamond" },
  { value: "circle", label: "Circle", icon: "Circle" },
  { value: "cylinder", label: "Database", icon: "Database" },
  { value: "parallelogram", label: "Parallelogram", icon: "Slash" },
  { value: "hexagon", label: "Hexagon", icon: "Hexagon" },
] as const;

export const NODE_COLORS = [
  { value: "#3b82f6", label: "Blue" },
  { value: "#8b5cf6", label: "Purple" },
  { value: "#10b981", label: "Green" },
  { value: "#f59e0b", label: "Amber" },
  { value: "#ef4444", label: "Red" },
  { value: "#ec4899", label: "Pink" },
  { value: "#06b6d4", label: "Cyan" },
  { value: "#6b7280", label: "Gray" },
  { value: "#f97316", label: "Orange" },
  { value: "#14b8a6", label: "Teal" },
] as const;

export const EDGE_TYPES = [
  { value: "default", label: "Bezier" },
  { value: "smoothstep", label: "Smooth Step" },
  { value: "step", label: "Step" },
  { value: "straight", label: "Straight" },
] as const;

export type ShapeType = typeof NODE_SHAPES[number]["value"];
