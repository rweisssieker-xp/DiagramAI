import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";
import {
  MousePointer2,
  Square,
  Circle,
  Diamond,
  Database,
  Hexagon,
  Type,
  Minus,
  ZoomIn,
  ZoomOut,
  Maximize,
  Undo2,
  Redo2,
  Trash2,
  Download,
  Sparkles,
  RectangleHorizontal,
  MessageSquare,
  Zap,
  Loader2,
  Share2,
  History,
  LayoutTemplate,
  FileText,
  MessageCircle,
} from "lucide-react";
import type { ShapeType } from "@/lib/diagramTypes";

interface ToolbarProps {
  activeTool: string;
  onToolChange: (tool: string) => void;
  onAddNode: (shape: ShapeType) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitView: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onDelete: () => void;
  onExport: () => void;
  onAiGenerate: () => void;
  onAiChat: () => void;
  onOptimize: () => void;
  onShare: () => void;
  onVersions: () => void;
  onTemplates: () => void;
  onSOP: () => void;
  onComments: () => void;
  canUndo: boolean;
  canRedo: boolean;
  isOptimizing: boolean;
  hasNodes: boolean;
}

const shapeTools = [
  { shape: "rectangle" as ShapeType, icon: Square, label: "Rectangle" },
  { shape: "rounded" as ShapeType, icon: RectangleHorizontal, label: "Rounded Rectangle" },
  { shape: "diamond" as ShapeType, icon: Diamond, label: "Diamond / Decision" },
  { shape: "circle" as ShapeType, icon: Circle, label: "Circle" },
  { shape: "cylinder" as ShapeType, icon: Database, label: "Database / Cylinder" },
  { shape: "hexagon" as ShapeType, icon: Hexagon, label: "Hexagon" },
];

export default function Toolbar({
  activeTool,
  onToolChange,
  onAddNode,
  onZoomIn,
  onZoomOut,
  onFitView,
  onUndo,
  onRedo,
  onDelete,
  onExport,
  onAiGenerate,
  onAiChat,
  onOptimize,
  onShare,
  onVersions,
  onTemplates,
  onSOP,
  onComments,
  canUndo,
  canRedo,
  isOptimizing,
  hasNodes,
}: ToolbarProps) {
  return (
    <div
      className="absolute top-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1 rounded-md bg-card/95 backdrop-blur-md border border-card-border p-1.5 shadow-lg"
      data-testid="toolbar"
    >
      <ToolbarButton
        icon={MousePointer2}
        label="Select (V)"
        active={activeTool === "select"}
        onClick={() => onToolChange("select")}
        testId="tool-select"
      />

      <Separator orientation="vertical" className="h-6 mx-0.5" />

      {shapeTools.map((tool) => (
        <ToolbarButton
          key={tool.shape}
          icon={tool.icon}
          label={tool.label}
          active={activeTool === tool.shape}
          onClick={() => {
            onToolChange(tool.shape);
            onAddNode(tool.shape);
          }}
          testId={`tool-${tool.shape}`}
        />
      ))}

      <ToolbarButton
        icon={Type}
        label="Text"
        active={activeTool === "text"}
        onClick={() => {
          onToolChange("text");
          onAddNode("rounded");
        }}
        testId="tool-text"
      />

      <Separator orientation="vertical" className="h-6 mx-0.5" />

      <ToolbarButton
        icon={Undo2}
        label="Undo (Ctrl+Z)"
        onClick={onUndo}
        disabled={!canUndo}
        testId="button-undo"
      />
      <ToolbarButton
        icon={Redo2}
        label="Redo (Ctrl+Y)"
        onClick={onRedo}
        disabled={!canRedo}
        testId="button-redo"
      />
      <ToolbarButton
        icon={Trash2}
        label="Delete Selected"
        onClick={onDelete}
        testId="button-delete"
      />

      <Separator orientation="vertical" className="h-6 mx-0.5" />

      <ToolbarButton
        icon={ZoomIn}
        label="Zoom In"
        onClick={onZoomIn}
        testId="button-zoom-in"
      />
      <ToolbarButton
        icon={ZoomOut}
        label="Zoom Out"
        onClick={onZoomOut}
        testId="button-zoom-out"
      />
      <ToolbarButton
        icon={Maximize}
        label="Fit View"
        onClick={onFitView}
        testId="button-fit-view"
      />

      <Separator orientation="vertical" className="h-6 mx-0.5" />

      <ToolbarButton
        icon={Download}
        label="Export"
        onClick={onExport}
        testId="button-export"
      />

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            size="sm"
            variant="default"
            className="gap-1.5"
            onClick={onAiGenerate}
            data-testid="button-ai-generate"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="text-xs font-medium">AI Generate</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent>Generate diagram with AI</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            size="sm"
            variant="outline"
            className="gap-1.5"
            onClick={onAiChat}
            data-testid="button-ai-chat"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span className="text-xs font-medium">AI Chat</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent>Chat with AI to modify your diagram</TooltipContent>
      </Tooltip>

      {hasNodes && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5"
              onClick={onOptimize}
              disabled={isOptimizing}
              data-testid="button-optimize"
            >
              {isOptimizing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Zap className="w-3.5 h-3.5" />
              )}
              <span className="text-xs font-medium">Optimize</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent>AI-powered process optimization</TooltipContent>
        </Tooltip>
      )}

      <Separator orientation="vertical" className="h-6 mx-0.5" />

      <ToolbarButton
        icon={LayoutTemplate}
        label="Templates"
        onClick={onTemplates}
        testId="button-templates"
      />
      {hasNodes && (
        <ToolbarButton
          icon={FileText}
          label="Generate SOP"
          onClick={onSOP}
          testId="button-sop"
        />
      )}
      <ToolbarButton
        icon={MessageCircle}
        label="Comments"
        onClick={onComments}
        testId="button-comments"
      />
      <ToolbarButton
        icon={History}
        label="Version History"
        onClick={onVersions}
        testId="button-versions"
      />
      <ToolbarButton
        icon={Share2}
        label="Share"
        onClick={onShare}
        testId="button-share"
      />
    </div>
  );
}

function ToolbarButton({
  icon: Icon,
  label,
  active,
  disabled,
  onClick,
  testId,
}: {
  icon: any;
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  testId: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          size="icon"
          variant="ghost"
          className={`toggle-elevate ${active ? "toggle-elevated" : ""}`}
          disabled={disabled}
          onClick={onClick}
          data-testid={testId}
        >
          <Icon className="w-4 h-4" />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom" className="text-xs">
        {label}
      </TooltipContent>
    </Tooltip>
  );
}
