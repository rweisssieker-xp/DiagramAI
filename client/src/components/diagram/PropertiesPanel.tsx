import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { NODE_COLORS, NODE_SHAPES, EDGE_TYPES } from "@/lib/diagramTypes";
import { Trash2, X, Settings2, Users, BarChart3 } from "lucide-react";
import type { Node, Edge } from "@xyflow/react";

interface PropertiesPanelProps {
  selectedNode: Node | null;
  selectedEdge: Edge | null;
  onNodeChange: (id: string, data: Record<string, any>) => void;
  onEdgeChange: (id: string, data: Record<string, any>) => void;
  onDelete: () => void;
  onClose: () => void;
}

export default function PropertiesPanel({
  selectedNode,
  selectedEdge,
  onNodeChange,
  onEdgeChange,
  onDelete,
  onClose,
}: PropertiesPanelProps) {
  if (!selectedNode && !selectedEdge) return null;

  return (
    <div
      className="absolute right-3 top-16 z-40 w-64"
      data-testid="properties-panel"
    >
      <Card className="p-3 bg-card/95 backdrop-blur-md border-card-border">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5">
            <Settings2 className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-xs font-semibold text-foreground">
              {selectedNode ? "Node Properties" : "Edge Properties"}
            </span>
          </div>
          <Button size="icon" variant="ghost" onClick={onClose} data-testid="button-close-properties">
            <X className="w-3.5 h-3.5" />
          </Button>
        </div>

        <Separator className="mb-3" />

        {selectedNode && (
          <NodeProperties
            node={selectedNode}
            onChange={onNodeChange}
          />
        )}

        {selectedEdge && (
          <EdgeProperties
            edge={selectedEdge}
            onChange={onEdgeChange}
          />
        )}

        <Separator className="my-3" />

        <Button
          variant="destructive"
          size="sm"
          className="w-full gap-1.5"
          onClick={onDelete}
          data-testid="button-delete-selected"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Delete
        </Button>
      </Card>
    </div>
  );
}

function NodeProperties({
  node,
  onChange,
}: {
  node: Node;
  onChange: (id: string, data: Record<string, any>) => void;
}) {
  const data = node.data as Record<string, any>;

  return (
    <div className="space-y-3">
      <div>
        <Label className="text-xs text-muted-foreground mb-1 block">Label</Label>
        <Input
          value={(data.label as string) || ""}
          onChange={(e) => onChange(node.id, { ...data, label: e.target.value })}
          className="text-xs"
          data-testid="input-node-label"
        />
      </div>

      <div>
        <Label className="text-xs text-muted-foreground mb-1 block">Shape</Label>
        <Select
          value={(data.shape as string) || "rounded"}
          onValueChange={(val) => onChange(node.id, { ...data, shape: val })}
        >
          <SelectTrigger className="text-xs" data-testid="select-node-shape">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {NODE_SHAPES.map((s) => (
              <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-xs text-muted-foreground mb-1.5 block">Color</Label>
        <div className="flex flex-wrap gap-1.5">
          {NODE_COLORS.map((c) => (
            <button
              key={c.value}
              className="w-6 h-6 rounded-md border-2 transition-transform"
              style={{
                backgroundColor: c.value,
                borderColor: data.color === c.value ? "#fff" : "transparent",
                transform: data.color === c.value ? "scale(1.15)" : "scale(1)",
              }}
              onClick={() => onChange(node.id, { ...data, color: c.value })}
              title={c.label}
              data-testid={`color-${c.label.toLowerCase()}`}
            />
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <Label className="text-xs text-muted-foreground mb-1 block flex items-center gap-1">
          <Users className="w-3 h-3" /> RACI Roles
        </Label>
        <div className="grid grid-cols-2 gap-1.5">
          <div>
            <Label className="text-[10px] text-muted-foreground">Responsible</Label>
            <Input
              value={(data.raci_responsible as string) || ""}
              onChange={(e) => onChange(node.id, { ...data, raci_responsible: e.target.value })}
              className="text-xs"
              placeholder="Who does it"
              data-testid="input-raci-responsible"
            />
          </div>
          <div>
            <Label className="text-[10px] text-muted-foreground">Accountable</Label>
            <Input
              value={(data.raci_accountable as string) || ""}
              onChange={(e) => onChange(node.id, { ...data, raci_accountable: e.target.value })}
              className="text-xs"
              placeholder="Who owns it"
              data-testid="input-raci-accountable"
            />
          </div>
          <div>
            <Label className="text-[10px] text-muted-foreground">Consulted</Label>
            <Input
              value={(data.raci_consulted as string) || ""}
              onChange={(e) => onChange(node.id, { ...data, raci_consulted: e.target.value })}
              className="text-xs"
              placeholder="Who to ask"
              data-testid="input-raci-consulted"
            />
          </div>
          <div>
            <Label className="text-[10px] text-muted-foreground">Informed</Label>
            <Input
              value={(data.raci_informed as string) || ""}
              onChange={(e) => onChange(node.id, { ...data, raci_informed: e.target.value })}
              className="text-xs"
              placeholder="Who to tell"
              data-testid="input-raci-informed"
            />
          </div>
        </div>
      </div>

      <div>
        <Label className="text-xs text-muted-foreground mb-1 block flex items-center gap-1">
          <BarChart3 className="w-3 h-3" /> KPI / SLA
        </Label>
        <div className="space-y-1.5">
          <Input
            value={(data.kpi as string) || ""}
            onChange={(e) => onChange(node.id, { ...data, kpi: e.target.value })}
            className="text-xs"
            placeholder="KPI metric (e.g., 95% completion rate)"
            data-testid="input-kpi"
          />
          <Input
            value={(data.sla as string) || ""}
            onChange={(e) => onChange(node.id, { ...data, sla: e.target.value })}
            className="text-xs"
            placeholder="SLA (e.g., 24 hours response time)"
            data-testid="input-sla"
          />
        </div>
      </div>
    </div>
  );
}

function EdgeProperties({
  edge,
  onChange,
}: {
  edge: Edge;
  onChange: (id: string, data: Record<string, any>) => void;
}) {
  return (
    <div className="space-y-3">
      <div>
        <Label className="text-xs text-muted-foreground mb-1 block">Label</Label>
        <Input
          value={edge.label?.toString() || ""}
          onChange={(e) => onChange(edge.id, { label: e.target.value })}
          className="text-xs"
          placeholder="Edge label"
          data-testid="input-edge-label"
        />
      </div>

      <div>
        <Label className="text-xs text-muted-foreground mb-1 block">Type</Label>
        <Select
          value={edge.type || "default"}
          onValueChange={(val) => onChange(edge.id, { type: val })}
        >
          <SelectTrigger className="text-xs" data-testid="select-edge-type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {EDGE_TYPES.map((t) => (
              <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
