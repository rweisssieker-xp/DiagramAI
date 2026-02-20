# DiagramAI - Visual Diagramming Tool

## Overview
An Eraser.io-inspired diagramming tool with AI-powered diagram generation, drag-and-drop canvas editing, and persistent storage. Built with React Flow for the visual editor and OpenAI for AI diagram generation.

## Recent Changes
- **Feb 20, 2026**: Expanded to 14 diagram types total: added Class (UML), State, Org Chart, Use Case, BPMN, Data Flow, C4 Architecture, and Gantt Chart — each with custom nodes, AI prompts, and templates
- **Feb 20, 2026**: Added Aufgabenkritik / Funktionsanalyse as separate feature with 4-step workflow (Bestandsaufnahme, Notwendigkeit, Leistungsumfang, Funktionszuordnung), AI optimization, PDF export
- **Feb 20, 2026**: Added AI Chat Panel for conversational diagram creation/modification, AI Optimize button, process-oriented quick-start templates, contextual AI modifications preserving existing diagram state
- **Feb 20, 2026**: Added 5 specialized diagram types (sequence, ER, network, mind map, architecture) with custom node components and type-specific AI prompts
- **Feb 20, 2026**: Initial MVP built with canvas editor, AI generation, CRUD persistence, export, and seed data

## Tech Stack
- **Frontend**: React + TypeScript, React Flow (@xyflow/react), Tailwind CSS, Shadcn UI
- **Backend**: Express.js, PostgreSQL with Drizzle ORM
- **AI**: OpenAI via Replit AI Integrations (gpt-5-mini for diagram generation)
- **Libraries**: html-to-image (export), uuid, wouter (routing), TanStack Query

## Project Architecture
```
client/src/
  components/
    diagram/          - Diagram-related components
      CustomNode.tsx   - Custom React Flow node with shapes
      SequenceNode.tsx - Sequence diagram participant nodes
      ERTableNode.tsx  - ER diagram table nodes with fields
      NetworkNode.tsx  - Network diagram device nodes
      MindMapNode.tsx  - Mind map hierarchy nodes
      GroupNode.tsx    - Architecture group/container nodes
      ClassNode.tsx    - UML class diagram nodes with attributes/methods
      StateNode.tsx    - State machine nodes (initial/final/state)
      OrgChartNode.tsx - Org chart person/role nodes
      UseCaseNode.tsx  - Use case actors and ellipses
      BPMNNode.tsx     - BPMN events, tasks, gateways, pools
      DataFlowNode.tsx - DFD processes, data stores, externals
      C4Node.tsx       - C4 model persons, systems, containers, boundaries
      GanttNode.tsx    - Gantt chart tasks, milestones, phases
      Toolbar.tsx      - Main editor toolbar (AI Generate, AI Chat, Optimize)
      PropertiesPanel.tsx - Node/edge property editor
      AiGenerateDialog.tsx - AI generation dialog with process templates
      AiChatPanel.tsx  - AI chat panel for conversational modifications
      ExportDialog.tsx - Export format dialog
      DiagramSidebar.tsx - Sidebar with diagram list
      MiniMap.tsx      - Minimap wrapper
    ThemeProvider.tsx   - Dark/light theme context
    ThemeToggle.tsx     - Theme toggle button
    ui/               - Shadcn UI components
  pages/
    Home.tsx          - Dashboard with diagram grid
    DiagramEditor.tsx - Main canvas editor page
    AufgabenkritikList.tsx - Aufgabenkritik overview page
    AufgabenkritikDetail.tsx - 4-step Aufgabenkritik workflow
    SharedView.tsx    - Read-only shared diagram view
  lib/
    diagramTypes.ts   - Shape, color, edge type constants

server/
  routes.ts          - API endpoints (CRUD + AI generation)
  storage.ts         - DatabaseStorage with Drizzle
  db.ts              - Database connection
  seed.ts            - Sample diagram seed data
  replit_integrations/ - OpenAI integration modules

shared/
  schema.ts          - Drizzle schema (diagrams, users)
  models/chat.ts     - Chat models (from integration)
```

## Key Features
- Canvas-based visual editor with drag-and-drop
- Multiple node shapes (rectangle, rounded, diamond, circle, cylinder, hexagon, parallelogram)
- 10 color options for nodes
- Edge connections with labels and types
- AI-powered diagram generation from text prompts
- Auto-save with debounce
- Export to PNG, SVG, JSON
- Undo/Redo history
- Minimap navigation
- Dark/light theme toggle
- Responsive sidebar with diagram list

## Database
- PostgreSQL via Drizzle ORM
- Tables: diagrams, users, diagram_versions, aufgabenkritik_projects, aufgabenkritik_tasks
- Diagrams store nodes/edges as JSONB
- Aufgabenkritik tasks store per-step evaluations (necessary/scope/function) and final result (keep/remove/reduce/relocate/optimize)

## User Preferences
- Default theme: dark
- Font: Open Sans
