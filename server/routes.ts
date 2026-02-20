import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import OpenAI from "openai";
import { insertDiagramSchema, insertAufgabenkritikProjectSchema, insertAufgabenkritikTaskSchema } from "@shared/schema";
import { z } from "zod";
import crypto from "crypto";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get("/api/diagrams", async (req, res) => {
    try {
      const diagrams = await storage.getAllDiagrams();
      res.json(diagrams);
    } catch (error) {
      console.error("Error fetching diagrams:", error);
      res.status(500).json({ error: "Failed to fetch diagrams" });
    }
  });

  app.get("/api/diagrams/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const diagram = await storage.getDiagram(id);
      if (!diagram) {
        return res.status(404).json({ error: "Diagram not found" });
      }
      res.json(diagram);
    } catch (error) {
      console.error("Error fetching diagram:", error);
      res.status(500).json({ error: "Failed to fetch diagram" });
    }
  });

  app.post("/api/diagrams", async (req, res) => {
    try {
      const parsed = insertDiagramSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid diagram data", details: parsed.error.errors });
      }
      const diagram = await storage.createDiagram(parsed.data);
      res.status(201).json(diagram);
    } catch (error) {
      console.error("Error creating diagram:", error);
      res.status(500).json({ error: "Failed to create diagram" });
    }
  });

  const updateDiagramSchema = insertDiagramSchema.partial();

  app.patch("/api/diagrams/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const parsed = updateDiagramSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid update data", details: parsed.error.errors });
      }
      const updated = await storage.updateDiagram(id, parsed.data);
      if (!updated) {
        return res.status(404).json({ error: "Diagram not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating diagram:", error);
      res.status(500).json({ error: "Failed to update diagram" });
    }
  });

  app.delete("/api/diagrams/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteDiagram(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting diagram:", error);
      res.status(500).json({ error: "Failed to delete diagram" });
    }
  });

  // Share link endpoints
  app.post("/api/diagrams/:id/share", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const diagram = await storage.getDiagram(id);
      if (!diagram) return res.status(404).json({ error: "Diagram not found" });

      if (diagram.shareToken) {
        return res.json({ shareToken: diagram.shareToken });
      }

      const shareToken = crypto.randomBytes(16).toString("hex");
      await storage.updateDiagram(id, { shareToken });
      res.json({ shareToken });
    } catch (error) {
      console.error("Error sharing diagram:", error);
      res.status(500).json({ error: "Failed to share diagram" });
    }
  });

  app.delete("/api/diagrams/:id/share", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.updateDiagram(id, { shareToken: null });
      res.status(204).send();
    } catch (error) {
      console.error("Error unsharing diagram:", error);
      res.status(500).json({ error: "Failed to unshare diagram" });
    }
  });

  app.get("/api/shared/:token", async (req, res) => {
    try {
      const diagram = await storage.getDiagramByShareToken(req.params.token);
      if (!diagram) return res.status(404).json({ error: "Shared diagram not found" });
      res.json({
        title: diagram.title,
        diagramType: diagram.diagramType,
        nodes: diagram.nodes,
        edges: diagram.edges,
        comments: diagram.comments,
      });
    } catch (error) {
      console.error("Error fetching shared diagram:", error);
      res.status(500).json({ error: "Failed to fetch shared diagram" });
    }
  });

  // Version endpoints
  app.post("/api/diagrams/:id/versions", async (req, res) => {
    try {
      const diagramId = parseInt(req.params.id);
      const diagram = await storage.getDiagram(diagramId);
      if (!diagram) return res.status(404).json({ error: "Diagram not found" });

      const existing = await storage.getVersions(diagramId);
      const versionNumber = existing.length + 1;

      const version = await storage.createVersion({
        diagramId,
        title: diagram.title,
        nodes: diagram.nodes as any,
        edges: diagram.edges as any,
        viewport: diagram.viewport as any,
        versionNumber,
      });
      res.status(201).json(version);
    } catch (error) {
      console.error("Error creating version:", error);
      res.status(500).json({ error: "Failed to create version" });
    }
  });

  app.get("/api/diagrams/:id/versions", async (req, res) => {
    try {
      const diagramId = parseInt(req.params.id);
      const versions = await storage.getVersions(diagramId);
      res.json(versions);
    } catch (error) {
      console.error("Error fetching versions:", error);
      res.status(500).json({ error: "Failed to fetch versions" });
    }
  });

  app.post("/api/diagrams/:id/versions/:versionId/restore", async (req, res) => {
    try {
      const diagramId = parseInt(req.params.id);
      const versionId = parseInt(req.params.versionId);
      const version = await storage.getVersion(versionId);
      if (!version) return res.status(404).json({ error: "Version not found" });

      const updated = await storage.updateDiagram(diagramId, {
        nodes: version.nodes as any,
        edges: version.edges as any,
        viewport: version.viewport as any,
      });
      res.json(updated);
    } catch (error) {
      console.error("Error restoring version:", error);
      res.status(500).json({ error: "Failed to restore version" });
    }
  });

  // Comments endpoint
  app.patch("/api/diagrams/:id/comments", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { comments } = req.body;
      const updated = await storage.updateDiagram(id, { comments });
      if (!updated) return res.status(404).json({ error: "Diagram not found" });
      res.json(updated);
    } catch (error) {
      console.error("Error updating comments:", error);
      res.status(500).json({ error: "Failed to update comments" });
    }
  });

  // SOP Generation endpoint
  app.post("/api/diagrams/generate-sop", async (req, res) => {
    try {
      const { title, diagramType, nodes, edges } = req.body;

      if (!nodes || nodes.length === 0) {
        return res.status(400).json({ error: "No diagram to generate SOP from" });
      }

      if (!process.env.AI_INTEGRATIONS_OPENAI_API_KEY || !process.env.AI_INTEGRATIONS_OPENAI_BASE_URL) {
        return res.status(503).json({ error: "AI service is not configured" });
      }

      const response = await openai.chat.completions.create({
        model: "gpt-5-mini",
        messages: [
          {
            role: "system",
            content: `You are a professional technical writer. Generate a Standard Operating Procedure (SOP) document from the given diagram.

The SOP should include:
1. **Title** - The process name
2. **Purpose** - Why this process exists
3. **Scope** - Who and what it covers
4. **Roles & Responsibilities** - Key roles involved (extract from node labels)
5. **Procedure** - Step-by-step instructions derived from the diagram flow
   - Number each step
   - Include decision points with clear criteria
   - Note parallel activities if any
   - Include error handling / escalation paths
6. **KPIs & Metrics** - Suggested measurements
7. **Revision History** - Placeholder for tracking changes

Format the output as clean Markdown. Be professional, clear, and actionable.
Use the diagram structure to determine the correct order of steps.`
          },
          {
            role: "user",
            content: `Generate an SOP for this process:\nTitle: ${title || "Untitled Process"}\nType: ${diagramType || "flowchart"}\nNodes: ${JSON.stringify(nodes)}\nEdges: ${JSON.stringify(edges)}`
          },
        ],
        max_completion_tokens: 4096,
      });

      const content = response.choices[0]?.message?.content || "";
      res.json({ sop: content });
    } catch (error) {
      console.error("Error generating SOP:", error);
      res.status(500).json({ error: "Failed to generate SOP" });
    }
  });

  // Templates endpoint
  app.get("/api/templates", async (_req, res) => {
    res.json(PROCESS_TEMPLATES);
  });

  app.post("/api/diagrams/generate", async (req, res) => {
    try {
      const { prompt, diagramType } = req.body;

      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required" });
      }

      if (!process.env.AI_INTEGRATIONS_OPENAI_API_KEY || !process.env.AI_INTEGRATIONS_OPENAI_BASE_URL) {
        return res.status(503).json({ error: "AI service is not configured" });
      }

      const systemPrompt = getSystemPrompt(diagramType);

      const response = await openai.chat.completions.create({
        model: "gpt-5-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt },
        ],
        max_completion_tokens: 8192,
      });

      const content = response.choices[0]?.message?.content || "{}";
      let parsed;
      try {
        const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        parsed = JSON.parse(cleaned);
      } catch {
        return res.status(500).json({ error: "Failed to parse AI response" });
      }

      if (!parsed.nodes || !parsed.edges) {
        return res.status(500).json({ error: "Invalid diagram structure from AI" });
      }

      res.json(parsed);
    } catch (error) {
      console.error("Error generating diagram:", error);
      res.status(500).json({ error: "Failed to generate diagram" });
    }
  });

  app.post("/api/diagrams/chat", async (req, res) => {
    try {
      const { message, diagramType, currentNodes, currentEdges, action } = req.body;

      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }

      if (!process.env.AI_INTEGRATIONS_OPENAI_API_KEY || !process.env.AI_INTEGRATIONS_OPENAI_BASE_URL) {
        return res.status(503).json({ error: "AI service is not configured" });
      }

      const systemPrompt = getChatSystemPrompt(diagramType || "flowchart", action || "modify");

      const currentDiagramContext = currentNodes && currentNodes.length > 0
        ? `\n\nCURRENT DIAGRAM STATE:\nNodes: ${JSON.stringify(currentNodes)}\nEdges: ${JSON.stringify(currentEdges || [])}\n\nModify the diagram based on the user's request. Keep existing elements unless the user explicitly asks to remove or replace them.`
        : "";

      const response = await openai.chat.completions.create({
        model: "gpt-5-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message + currentDiagramContext },
        ],
        max_completion_tokens: 8192,
      });

      const content = response.choices[0]?.message?.content || "{}";
      let parsed;
      try {
        const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        parsed = JSON.parse(cleaned);
      } catch {
        return res.status(500).json({ error: "Failed to parse AI response", rawContent: content });
      }

      if (!parsed.nodes || !parsed.edges) {
        return res.status(500).json({ error: "Invalid diagram structure from AI" });
      }

      res.json({
        nodes: parsed.nodes,
        edges: parsed.edges,
        message: parsed.message || "Diagram updated successfully.",
      });
    } catch (error) {
      console.error("Error in AI chat:", error);
      res.status(500).json({ error: "Failed to process AI request" });
    }
  });

  app.post("/api/diagrams/optimize", async (req, res) => {
    try {
      const { diagramType, currentNodes, currentEdges } = req.body;

      if (!currentNodes || currentNodes.length === 0) {
        return res.status(400).json({ error: "No diagram to optimize" });
      }

      if (!process.env.AI_INTEGRATIONS_OPENAI_API_KEY || !process.env.AI_INTEGRATIONS_OPENAI_BASE_URL) {
        return res.status(503).json({ error: "AI service is not configured" });
      }

      const systemPrompt = getOptimizePrompt(diagramType || "flowchart");

      const response = await openai.chat.completions.create({
        model: "gpt-5-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Analyze and optimize this diagram:\nNodes: ${JSON.stringify(currentNodes)}\nEdges: ${JSON.stringify(currentEdges || [])}` },
        ],
        max_completion_tokens: 8192,
      });

      const content = response.choices[0]?.message?.content || "{}";
      let parsed;
      try {
        const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        parsed = JSON.parse(cleaned);
      } catch {
        return res.status(500).json({ error: "Failed to parse AI response" });
      }

      if (!parsed.nodes || !parsed.edges) {
        return res.status(500).json({ error: "Invalid diagram structure from AI" });
      }

      res.json({
        nodes: parsed.nodes,
        edges: parsed.edges,
        message: parsed.message || "Diagram optimized.",
        suggestions: parsed.suggestions || [],
      });
    } catch (error) {
      console.error("Error optimizing diagram:", error);
      res.status(500).json({ error: "Failed to optimize diagram" });
    }
  });

  // Aufgabenkritik API routes
  app.get("/api/aufgabenkritik", async (_req, res) => {
    try {
      const projects = await storage.getAllAufgabenkritikProjects();
      res.json(projects);
    } catch (error) {
      console.error("Error fetching Aufgabenkritik projects:", error);
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  });

  app.get("/api/aufgabenkritik/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const project = await storage.getAufgabenkritikProject(id);
      if (!project) return res.status(404).json({ error: "Project not found" });
      res.json(project);
    } catch (error) {
      console.error("Error fetching Aufgabenkritik project:", error);
      res.status(500).json({ error: "Failed to fetch project" });
    }
  });

  app.post("/api/aufgabenkritik", async (req, res) => {
    try {
      const parsed = insertAufgabenkritikProjectSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: "Invalid project data", details: parsed.error.errors });
      const project = await storage.createAufgabenkritikProject(parsed.data);
      res.status(201).json(project);
    } catch (error) {
      console.error("Error creating Aufgabenkritik project:", error);
      res.status(500).json({ error: "Failed to create project" });
    }
  });

  app.patch("/api/aufgabenkritik/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updated = await storage.updateAufgabenkritikProject(id, req.body);
      if (!updated) return res.status(404).json({ error: "Project not found" });
      res.json(updated);
    } catch (error) {
      console.error("Error updating Aufgabenkritik project:", error);
      res.status(500).json({ error: "Failed to update project" });
    }
  });

  app.delete("/api/aufgabenkritik/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteAufgabenkritikProject(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting Aufgabenkritik project:", error);
      res.status(500).json({ error: "Failed to delete project" });
    }
  });

  // Aufgabenkritik Tasks
  app.get("/api/aufgabenkritik/:id/tasks", async (req, res) => {
    try {
      const projectId = parseInt(req.params.id);
      const tasks = await storage.getAufgabenkritikTasks(projectId);
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  });

  app.post("/api/aufgabenkritik/:id/tasks", async (req, res) => {
    try {
      const projectId = parseInt(req.params.id);
      const parsed = insertAufgabenkritikTaskSchema.safeParse({ ...req.body, projectId });
      if (!parsed.success) return res.status(400).json({ error: "Invalid task data", details: parsed.error.errors });
      const task = await storage.createAufgabenkritikTask(parsed.data);
      res.status(201).json(task);
    } catch (error) {
      console.error("Error creating task:", error);
      res.status(500).json({ error: "Failed to create task" });
    }
  });

  app.patch("/api/aufgabenkritik/tasks/:taskId", async (req, res) => {
    try {
      const taskId = parseInt(req.params.taskId);
      const updated = await storage.updateAufgabenkritikTask(taskId, req.body);
      if (!updated) return res.status(404).json({ error: "Task not found" });
      res.json(updated);
    } catch (error) {
      console.error("Error updating task:", error);
      res.status(500).json({ error: "Failed to update task" });
    }
  });

  app.delete("/api/aufgabenkritik/tasks/:taskId", async (req, res) => {
    try {
      const taskId = parseInt(req.params.taskId);
      await storage.deleteAufgabenkritikTask(taskId);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting task:", error);
      res.status(500).json({ error: "Failed to delete task" });
    }
  });

  // AI optimization for Aufgabenkritik
  app.post("/api/aufgabenkritik/:id/ai-optimize", async (req, res) => {
    try {
      const projectId = parseInt(req.params.id);
      const project = await storage.getAufgabenkritikProject(projectId);
      if (!project) return res.status(404).json({ error: "Project not found" });
      const tasks = await storage.getAufgabenkritikTasks(projectId);

      if (!process.env.AI_INTEGRATIONS_OPENAI_API_KEY || !process.env.AI_INTEGRATIONS_OPENAI_BASE_URL) {
        return res.status(503).json({ error: "AI service is not configured" });
      }

      const response = await openai.chat.completions.create({
        model: "gpt-5-mini",
        messages: [
          {
            role: "system",
            content: `Du bist ein Experte für Aufgabenkritik und Funktionsanalyse nach dem Excellence-Programm.
Analysiere den folgenden Aufgabenkatalog einer Funktion/Abteilung und gib Optimierungsvorschläge.

Bewerte jede Aufgabe anhand der 3 Leitfragen:
1. Ist die Durchführung der Aufgabe weiterhin notwendig? (Aufwand vs. Nutzen)
2. Ist der Leistungsumfang weiterhin notwendig? (Rationelle Leistungserstellung)
3. Ist die Leistungserbringung in der aktuellen Funktion richtig? (Synergien, Kosteneffizienz)

Antworte auf Deutsch im JSON-Format:
{
  "overallAssessment": "Gesamtbewertung des Aufgabenkatalogs",
  "suggestions": [
    {
      "taskTitle": "Name der Aufgabe",
      "recommendation": "keep" | "remove" | "reduce" | "relocate" | "optimize",
      "reasoning": "Begründung",
      "detail": "Konkrete Maßnahmenempfehlung"
    }
  ],
  "synergyOpportunities": ["Synergie 1", "Synergie 2"],
  "riskAssessment": "Bewertung der Risiken bei Umsetzung"
}`
          },
          {
            role: "user",
            content: `Funktion/Abteilung: ${project.title}\nBeschreibung: ${project.description || "Keine"}\nAbteilung: ${project.department}\n\nAufgabenkatalog:\n${tasks.map((t, i) => `${i + 1}. ${t.title} - ${t.description || ""} (Aufwand: ${t.effort || "k.A."}, Nutzen: ${t.benefit || "k.A."}, Verantwortlich: ${t.responsible || "k.A."})`).join("\n")}`
          },
        ],
        max_completion_tokens: 4096,
      });

      const content = response.choices[0]?.message?.content || "{}";
      let parsed;
      try {
        const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        parsed = JSON.parse(cleaned);
      } catch {
        return res.status(500).json({ error: "Failed to parse AI response", raw: content });
      }
      res.json(parsed);
    } catch (error) {
      console.error("Error in AI optimization:", error);
      res.status(500).json({ error: "Failed to generate AI optimization" });
    }
  });

  // AI Feature 1: Extract tasks from text (Auto-Import)
  app.post("/api/aufgabenkritik/:id/ai-extract-tasks", async (req, res) => {
    try {
      const projectId = parseInt(req.params.id);
      const project = await storage.getAufgabenkritikProject(projectId);
      if (!project) return res.status(404).json({ error: "Project not found" });
      const { text } = req.body;
      if (!text || !text.trim()) return res.status(400).json({ error: "Text is required" });

      if (!process.env.AI_INTEGRATIONS_OPENAI_API_KEY || !process.env.AI_INTEGRATIONS_OPENAI_BASE_URL) {
        return res.status(503).json({ error: "AI service is not configured" });
      }

      const response = await openai.chat.completions.create({
        model: "gpt-5-mini",
        messages: [
          {
            role: "system",
            content: `Du bist ein Experte für Aufgabenanalyse. Extrahiere aus dem folgenden Text alle identifizierbaren Aufgaben, Tätigkeiten und Prozesse.

Für jede Aufgabe identifiziere:
- title: Kurze Bezeichnung der Aufgabe
- description: Beschreibung der Tätigkeit
- effort: Geschätzter Aufwand (falls im Text erkennbar, z.B. "4h/Woche", "2 Tage/Monat")
- benefit: Nutzen/Zweck der Aufgabe
- responsible: Verantwortliche Person/Rolle (falls im Text erkennbar)

Antworte im JSON-Format:
{
  "tasks": [
    { "title": "...", "description": "...", "effort": "...", "benefit": "...", "responsible": "..." }
  ],
  "summary": "Kurze Zusammenfassung der gefundenen Aufgaben"
}`
          },
          { role: "user", content: `Funktion: ${project.title}\nAbteilung: ${project.department}\n\nText zur Analyse:\n${text}` },
        ],
        max_completion_tokens: 4096,
      });

      const content = response.choices[0]?.message?.content || "{}";
      let parsed;
      try {
        const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        parsed = JSON.parse(cleaned);
      } catch {
        return res.status(500).json({ error: "Failed to parse AI response", raw: content });
      }
      res.json(parsed);
    } catch (error) {
      console.error("Error extracting tasks:", error);
      res.status(500).json({ error: "Failed to extract tasks" });
    }
  });

  // AI Feature 2: Duplicate & overlap detection
  app.post("/api/aufgabenkritik/:id/ai-duplicates", async (req, res) => {
    try {
      const projectId = parseInt(req.params.id);
      const project = await storage.getAufgabenkritikProject(projectId);
      if (!project) return res.status(404).json({ error: "Project not found" });
      const tasks = await storage.getAufgabenkritikTasks(projectId);
      if (tasks.length < 2) return res.json({ duplicates: [], overlaps: [], consolidationSuggestions: [] });

      if (!process.env.AI_INTEGRATIONS_OPENAI_API_KEY || !process.env.AI_INTEGRATIONS_OPENAI_BASE_URL) {
        return res.status(503).json({ error: "AI service is not configured" });
      }

      const response = await openai.chat.completions.create({
        model: "gpt-5-mini",
        messages: [
          {
            role: "system",
            content: `Du bist ein Experte für Organisationsanalyse. Analysiere den folgenden Aufgabenkatalog auf Duplikate, Überlappungen und Konsolidierungspotenziale.

Antworte auf Deutsch im JSON-Format:
{
  "duplicates": [
    { "tasks": ["Aufgabe A", "Aufgabe B"], "similarity": 85, "explanation": "Warum diese Aufgaben doppelt sind" }
  ],
  "overlaps": [
    { "tasks": ["Aufgabe A", "Aufgabe C"], "overlapArea": "Bereich der Überlappung", "explanation": "Details" }
  ],
  "consolidationSuggestions": [
    { "mergeTasks": ["Aufgabe A", "Aufgabe B"], "newTitle": "Zusammengefasste Aufgabe", "reasoning": "Begründung für Zusammenlegung", "expectedSaving": "Erwartete Einsparung" }
  ]
}`
          },
          {
            role: "user",
            content: `Abteilung: ${project.department}\n\nAufgabenkatalog:\n${tasks.map((t, i) => `${i + 1}. ${t.title}: ${t.description || "Keine Beschreibung"} (Aufwand: ${t.effort || "k.A."}, Verantwortlich: ${t.responsible || "k.A."})`).join("\n")}`
          },
        ],
        max_completion_tokens: 4096,
      });

      const content = response.choices[0]?.message?.content || "{}";
      let parsed;
      try {
        const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        parsed = JSON.parse(cleaned);
      } catch {
        return res.status(500).json({ error: "Failed to parse AI response", raw: content });
      }
      res.json(parsed);
    } catch (error) {
      console.error("Error detecting duplicates:", error);
      res.status(500).json({ error: "Failed to detect duplicates" });
    }
  });

  // AI Feature 3: Benchmarking & best practice suggestions
  app.post("/api/aufgabenkritik/:id/ai-benchmark", async (req, res) => {
    try {
      const projectId = parseInt(req.params.id);
      const project = await storage.getAufgabenkritikProject(projectId);
      if (!project) return res.status(404).json({ error: "Project not found" });
      const tasks = await storage.getAufgabenkritikTasks(projectId);

      if (!process.env.AI_INTEGRATIONS_OPENAI_API_KEY || !process.env.AI_INTEGRATIONS_OPENAI_BASE_URL) {
        return res.status(503).json({ error: "AI service is not configured" });
      }

      const response = await openai.chat.completions.create({
        model: "gpt-5-mini",
        messages: [
          {
            role: "system",
            content: `Du bist ein Organisationsberater mit Branchenexpertise. Vergleiche den folgenden Aufgabenkatalog mit Best Practices und branchenüblichen Standards.

Antworte auf Deutsch im JSON-Format:
{
  "benchmarkScore": 75,
  "missingTasks": [
    { "title": "Fehlende Aufgabe", "description": "Beschreibung", "importance": "hoch" | "mittel" | "niedrig", "reasoning": "Warum diese Aufgabe fehlt" }
  ],
  "unusualTasks": [
    { "taskTitle": "Existierende Aufgabe", "assessment": "Warum diese Aufgabe unüblich ist", "recommendation": "Empfehlung" }
  ],
  "bestPractices": [
    { "area": "Bereich", "currentState": "Aktueller Stand", "recommendation": "Best Practice Empfehlung", "priority": "hoch" | "mittel" | "niedrig" }
  ],
  "overallAssessment": "Gesamtbewertung im Vergleich zu Best Practices"
}`
          },
          {
            role: "user",
            content: `Funktion: ${project.title}\nAbteilung: ${project.department}\nBeschreibung: ${project.description || "Keine"}\n\nAktueller Aufgabenkatalog:\n${tasks.map((t, i) => `${i + 1}. ${t.title}: ${t.description || ""} (Aufwand: ${t.effort || "k.A."}, Nutzen: ${t.benefit || "k.A."})`).join("\n")}`
          },
        ],
        max_completion_tokens: 4096,
      });

      const content = response.choices[0]?.message?.content || "{}";
      let parsed;
      try {
        const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        parsed = JSON.parse(cleaned);
      } catch {
        return res.status(500).json({ error: "Failed to parse AI response", raw: content });
      }
      res.json(parsed);
    } catch (error) {
      console.error("Error benchmarking:", error);
      res.status(500).json({ error: "Failed to generate benchmark" });
    }
  });

  // AI Feature 4: Auto-evaluate tasks per step
  app.post("/api/aufgabenkritik/:id/ai-auto-evaluate", async (req, res) => {
    try {
      const projectId = parseInt(req.params.id);
      const project = await storage.getAufgabenkritikProject(projectId);
      if (!project) return res.status(404).json({ error: "Project not found" });
      const tasks = await storage.getAufgabenkritikTasks(projectId);
      if (tasks.length === 0) return res.json({ evaluations: [] });

      if (!process.env.AI_INTEGRATIONS_OPENAI_API_KEY || !process.env.AI_INTEGRATIONS_OPENAI_BASE_URL) {
        return res.status(503).json({ error: "AI service is not configured" });
      }

      const response = await openai.chat.completions.create({
        model: "gpt-5-mini",
        messages: [
          {
            role: "system",
            content: `Du bist ein Experte für Aufgabenkritik nach dem Excellence-Programm. Bewerte jede Aufgabe anhand der 3 Analyseschritte:

1. Notwendigkeit (stepNecessary): Ist die Aufgabe weiterhin notwendig? Werte: "ja", "teilweise", "nein"
2. Leistungsumfang (stepScope): Ist der Umfang angemessen? Werte: "ja", "teilweise", "nein"
3. Funktionszuordnung (stepFunction): Ist die Zuordnung korrekt? Werte: "ja", "teilweise", "nein"
4. Ergebnis (result): Gesamtempfehlung. Werte: "keep", "remove", "reduce", "relocate", "optimize"

Antworte auf Deutsch im JSON-Format:
{
  "evaluations": [
    {
      "taskId": 1,
      "stepNecessary": "ja",
      "stepNecessaryNotes": "Begründung...",
      "stepScope": "teilweise",
      "stepScopeNotes": "Begründung...",
      "stepFunction": "ja",
      "stepFunctionNotes": "Begründung...",
      "result": "optimize",
      "resultReasoning": "Zusammenfassende Begründung"
    }
  ]
}`
          },
          {
            role: "user",
            content: `Funktion: ${project.title}\nAbteilung: ${project.department}\nBeschreibung: ${project.description || "Keine"}\n\nAufgaben:\n${tasks.map(t => `ID ${t.id}: ${t.title} - ${t.description || ""} (Aufwand: ${t.effort || "k.A."}, Nutzen: ${t.benefit || "k.A."}, Verantwortlich: ${t.responsible || "k.A."})`).join("\n")}`
          },
        ],
        max_completion_tokens: 4096,
      });

      const content = response.choices[0]?.message?.content || "{}";
      let parsed;
      try {
        const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        parsed = JSON.parse(cleaned);
      } catch {
        return res.status(500).json({ error: "Failed to parse AI response", raw: content });
      }
      res.json(parsed);
    } catch (error) {
      console.error("Error auto-evaluating:", error);
      res.status(500).json({ error: "Failed to auto-evaluate tasks" });
    }
  });

  // AI Feature 5: Impact analysis & risk assessment
  app.post("/api/aufgabenkritik/:id/ai-impact", async (req, res) => {
    try {
      const projectId = parseInt(req.params.id);
      const project = await storage.getAufgabenkritikProject(projectId);
      if (!project) return res.status(404).json({ error: "Project not found" });
      const tasks = await storage.getAufgabenkritikTasks(projectId);

      if (!process.env.AI_INTEGRATIONS_OPENAI_API_KEY || !process.env.AI_INTEGRATIONS_OPENAI_BASE_URL) {
        return res.status(503).json({ error: "AI service is not configured" });
      }

      const changedTasks = tasks.filter(t => t.result !== "keep");
      const response = await openai.chat.completions.create({
        model: "gpt-5-mini",
        messages: [
          {
            role: "system",
            content: `Du bist ein Risikomanagement-Experte. Analysiere die geplanten Änderungen am Aufgabenkatalog und bewerte die Auswirkungen und Risiken.

Berücksichtige:
- Abhängigkeiten zwischen Aufgaben
- Auswirkungen auf andere Abteilungen
- Compliance- und Qualitätsrisiken
- Kapazitäts- und Kompetenzrisiken
- Übergangsrisiken bei Verlagerung

Antworte auf Deutsch im JSON-Format:
{
  "overallRiskLevel": "niedrig" | "mittel" | "hoch" | "kritisch",
  "taskImpacts": [
    {
      "taskTitle": "Name der Aufgabe",
      "action": "remove" | "reduce" | "relocate" | "optimize",
      "riskLevel": "niedrig" | "mittel" | "hoch",
      "dependencies": ["Abhängige Aufgabe/Prozess"],
      "risks": ["Risiko 1", "Risiko 2"],
      "mitigations": ["Maßnahme 1", "Maßnahme 2"],
      "affectedDepartments": ["Abteilung 1"]
    }
  ],
  "complianceRisks": ["Compliance-Risiko 1"],
  "capacityImpact": "Auswirkung auf Personalkapazität",
  "transitionRisks": ["Übergangsrisiko 1"],
  "recommendation": "Gesamtempfehlung zur Umsetzung"
}`
          },
          {
            role: "user",
            content: `Funktion: ${project.title}\nAbteilung: ${project.department}\n\nGesamter Aufgabenkatalog:\n${tasks.map(t => `- ${t.title}: ${t.description || ""} → Ergebnis: ${t.result}`).join("\n")}\n\nGeplante Änderungen:\n${changedTasks.length > 0 ? changedTasks.map(t => `- ${t.title}: ${t.result} (${t.stepFunctionNotes || "keine Begründung"})`).join("\n") : "Noch keine Änderungen geplant - bitte analysiere alle Aufgaben auf potenzielle Risiken"}`
          },
        ],
        max_completion_tokens: 4096,
      });

      const content = response.choices[0]?.message?.content || "{}";
      let parsed;
      try {
        const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        parsed = JSON.parse(cleaned);
      } catch {
        return res.status(500).json({ error: "Failed to parse AI response", raw: content });
      }
      res.json(parsed);
    } catch (error) {
      console.error("Error analyzing impact:", error);
      res.status(500).json({ error: "Failed to generate impact analysis" });
    }
  });

  // AI Feature 6: Action plan generation
  app.post("/api/aufgabenkritik/:id/ai-action-plan", async (req, res) => {
    try {
      const projectId = parseInt(req.params.id);
      const project = await storage.getAufgabenkritikProject(projectId);
      if (!project) return res.status(404).json({ error: "Project not found" });
      const tasks = await storage.getAufgabenkritikTasks(projectId);

      if (!process.env.AI_INTEGRATIONS_OPENAI_API_KEY || !process.env.AI_INTEGRATIONS_OPENAI_BASE_URL) {
        return res.status(503).json({ error: "AI service is not configured" });
      }

      const response = await openai.chat.completions.create({
        model: "gpt-5-mini",
        messages: [
          {
            role: "system",
            content: `Du bist ein Projektmanagement-Experte. Erstelle einen konkreten Maßnahmenplan basierend auf der Aufgabenkritik-Analyse.

Der Plan soll umsetzbar, priorisiert und mit Zeitrahmen versehen sein.

Antworte auf Deutsch im JSON-Format:
{
  "phases": [
    {
      "name": "Phase 1: Quick Wins",
      "timeframe": "0-4 Wochen",
      "actions": [
        {
          "title": "Maßnahmentitel",
          "description": "Beschreibung der Maßnahme",
          "relatedTasks": ["Betroffene Aufgabe"],
          "responsible": "Verantwortlich",
          "priority": "hoch" | "mittel" | "niedrig",
          "effort": "Aufwand",
          "expectedBenefit": "Erwarteter Nutzen"
        }
      ]
    }
  ],
  "totalEstimatedSavings": "Geschätzte Gesamteinsparung",
  "criticalPath": ["Maßnahme 1 → Maßnahme 2"],
  "prerequisites": ["Voraussetzung 1"],
  "kpis": [
    { "metric": "KPI Name", "target": "Zielwert", "measurement": "Messverfahren" }
  ]
}`
          },
          {
            role: "user",
            content: `Funktion: ${project.title}\nAbteilung: ${project.department}\n\nAufgabenkatalog mit Bewertungen:\n${tasks.map(t => {
              const labels: Record<string, string> = { keep: "Behalten", remove: "Streichen", reduce: "Reduzieren", relocate: "Verlagern", optimize: "Optimieren" };
              return `- ${t.title} → ${labels[t.result] || t.result}\n  Beschr.: ${t.description || "k.A."}\n  Aufwand: ${t.effort || "k.A."}\n  Notwendig: ${t.stepNecessary || "k.A."} (${t.stepNecessaryNotes || ""})\n  Umfang: ${t.stepScope || "k.A."} (${t.stepScopeNotes || ""})\n  Zuordnung: ${t.stepFunction || "k.A."} (${t.stepFunctionNotes || ""})`;
            }).join("\n")}`
          },
        ],
        max_completion_tokens: 4096,
      });

      const content = response.choices[0]?.message?.content || "{}";
      let parsed;
      try {
        const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        parsed = JSON.parse(cleaned);
      } catch {
        return res.status(500).json({ error: "Failed to parse AI response", raw: content });
      }
      res.json(parsed);
    } catch (error) {
      console.error("Error generating action plan:", error);
      res.status(500).json({ error: "Failed to generate action plan" });
    }
  });

  // AI Feature 7: Executive summary for management
  app.post("/api/aufgabenkritik/:id/ai-summary", async (req, res) => {
    try {
      const projectId = parseInt(req.params.id);
      const project = await storage.getAufgabenkritikProject(projectId);
      if (!project) return res.status(404).json({ error: "Project not found" });
      const tasks = await storage.getAufgabenkritikTasks(projectId);

      if (!process.env.AI_INTEGRATIONS_OPENAI_API_KEY || !process.env.AI_INTEGRATIONS_OPENAI_BASE_URL) {
        return res.status(503).json({ error: "AI service is not configured" });
      }

      const kept = tasks.filter(t => t.result === "keep").length;
      const removed = tasks.filter(t => t.result === "remove").length;
      const reduced = tasks.filter(t => t.result === "reduce").length;
      const relocated = tasks.filter(t => t.result === "relocate").length;
      const optimized = tasks.filter(t => t.result === "optimize").length;

      const response = await openai.chat.completions.create({
        model: "gpt-5-mini",
        messages: [
          {
            role: "system",
            content: `Du bist ein Management-Berater. Erstelle eine prägnante Executive Summary der Aufgabenkritik-Analyse für das Management.

Die Zusammenfassung soll:
- Auf 1 Seite passen
- Die wichtigsten Ergebnisse hervorheben
- Klare Handlungsempfehlungen geben
- Einsparpotenziale beziffern
- Risiken benennen

Antworte auf Deutsch im JSON-Format:
{
  "title": "Executive Summary: [Funktionsbereich]",
  "date": "Datum",
  "keyFindings": [
    "Erkenntnis 1",
    "Erkenntnis 2"
  ],
  "statistics": {
    "total": 0,
    "keep": 0,
    "remove": 0,
    "reduce": 0,
    "relocate": 0,
    "optimize": 0,
    "efficiencyGain": "Geschätzter Effizienzgewinn in %"
  },
  "topRecommendations": [
    { "priority": 1, "action": "Empfehlung", "impact": "Auswirkung", "urgency": "hoch" | "mittel" | "niedrig" }
  ],
  "estimatedSavings": "Geschätzte Einsparung (Zeit/Kosten)",
  "risks": ["Hauptrisiko 1"],
  "nextSteps": ["Nächster Schritt 1"],
  "executiveSummaryText": "Fließtext-Zusammenfassung in 3-5 Sätzen für Management-Präsentation"
}`
          },
          {
            role: "user",
            content: `Funktion: ${project.title}\nAbteilung: ${project.department}\nBeschreibung: ${project.description || "Keine"}\n\nStatistik: ${tasks.length} Aufgaben gesamt (Behalten: ${kept}, Streichen: ${removed}, Reduzieren: ${reduced}, Verlagern: ${relocated}, Optimieren: ${optimized})\n\nAufgabenkatalog:\n${tasks.map(t => {
              const labels: Record<string, string> = { keep: "Behalten", remove: "Streichen", reduce: "Reduzieren", relocate: "Verlagern", optimize: "Optimieren" };
              return `- ${t.title} → ${labels[t.result] || t.result}: ${t.description || ""} (Aufwand: ${t.effort || "k.A."}, Nutzen: ${t.benefit || "k.A."})`;
            }).join("\n")}`
          },
        ],
        max_completion_tokens: 4096,
      });

      const content = response.choices[0]?.message?.content || "{}";
      let parsed;
      try {
        const cleaned = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        parsed = JSON.parse(cleaned);
      } catch {
        return res.status(500).json({ error: "Failed to parse AI response", raw: content });
      }
      res.json(parsed);
    } catch (error) {
      console.error("Error generating summary:", error);
      res.status(500).json({ error: "Failed to generate summary" });
    }
  });

  return httpServer;
}

function getChatSystemPrompt(diagramType: string, action: string): string {
  const basePrompt = getSystemPrompt(diagramType);
  return `${basePrompt}

IMPORTANT: You are in CHAT MODE. The user may ask you to:
- Create a new diagram from scratch
- Add new nodes or connections to an existing diagram
- Remove specific nodes or connections
- Modify labels, colors, or positions of existing elements
- Reorganize or restructure the diagram layout
- Explain or describe the diagram

When MODIFYING an existing diagram:
- Preserve all existing node IDs and positions unless asked to change them
- When adding nodes, use new unique IDs that don't conflict with existing ones
- Adjust positions to avoid overlapping with existing nodes
- Keep the same visual style (colors, shapes) unless asked to change

Always return a JSON object with:
{
  "nodes": [...],  // Complete array of all nodes (existing + new)
  "edges": [...],  // Complete array of all edges (existing + new)
  "message": "Brief description of what was changed"
}

Return ONLY valid JSON, no markdown.`;
}

function getOptimizePrompt(diagramType: string): string {
  const basePrompt = getSystemPrompt(diagramType);
  return `${basePrompt}

You are a PROCESS OPTIMIZATION expert. Analyze the given diagram and optimize it by:

1. **Identifying bottlenecks** - Steps that could slow down the process
2. **Removing redundancies** - Duplicate or unnecessary steps
3. **Adding missing error handling** - Missing failure paths, timeouts, escalations
4. **Improving parallel processing** - Steps that could run simultaneously
5. **Simplifying the flow** - Merging steps that can be combined
6. **Best practices** - Adding approval gates, notifications, logging where appropriate

Return the optimized diagram as JSON with:
{
  "nodes": [...],  // Optimized nodes
  "edges": [...],  // Optimized edges
  "message": "Summary of optimizations applied",
  "suggestions": ["suggestion 1", "suggestion 2", ...]  // List of improvement suggestions
}

Keep the same diagram type and visual style. Maintain good layout with proper spacing.
Return ONLY valid JSON, no markdown.`;
}

function getSystemPrompt(diagramType: string): string {
  const colors = `"#3b82f6" (blue), "#8b5cf6" (purple), "#10b981" (green), "#f59e0b" (amber), "#ef4444" (red), "#ec4899" (pink), "#06b6d4" (cyan), "#6b7280" (gray), "#f97316" (orange), "#14b8a6" (teal)`;
  const marker = `"markerEnd": { "type": "arrowclosed", "width": 16, "height": 16 }`;

  switch (diagramType) {
    case "sequence":
      return `You are a diagram generation assistant. Generate a SEQUENCE DIAGRAM in JSON format for React Flow.
Return a JSON object with "nodes" and "edges" arrays.

NODES: Each node uses type "sequence" for participants.
- "id": unique string like "p1", "p2"
- "type": "sequence"
- "position": { "x": number, "y": number } — arrange participants HORIZONTALLY with 220px spacing. All participants at y=0.
- "data": { "label": string (participant name), "color": hex color from: ${colors}, "isActor": boolean (true for human actors, false for systems), "lifelineHeight": 400 }

EDGES: Messages between participants. Arrange messages at different vertical positions to show temporal order.
- "id": unique string
- "source": participant id
- "target": participant id
- "type": "smoothstep"
- "label": the message/action text
- "sourceHandle": "right" or "left" depending on direction
- "targetHandle": "left" or "right" depending on direction
- ${marker}
- "style": { "strokeDasharray": "5,5" } for return/response messages (optional)

Use different colors for different participant types. Keep labels concise.
Return ONLY valid JSON, no markdown.`;

    case "er":
      return `You are a diagram generation assistant. Generate an ER (Entity-Relationship) DIAGRAM in JSON format for React Flow.
Return a JSON object with "nodes" and "edges" arrays.

NODES: Each node uses type "erTable" to show a database table with fields.
- "id": unique string like "t1", "t2"
- "type": "erTable"
- "position": { "x": number, "y": number } — arrange tables in a grid with ~300px horizontal and ~250px vertical spacing
- "data": {
    "label": string (table name, e.g. "Users", "Orders"),
    "color": hex color from: ${colors},
    "fields": array of { "name": string, "type": string (e.g. "INT", "VARCHAR", "TEXT", "TIMESTAMP", "BOOLEAN"), "isPrimary": boolean, "isForeign": boolean }
  }

Include 3-6 fields per table. Always include an "id" field as primary key. Use isForeign for foreign key fields.

EDGES: Relationships between tables.
- "id": unique string
- "source": table id
- "target": table id
- "type": "smoothstep"
- "label": relationship (e.g. "1:N", "N:M", "1:1", "has many", "belongs to")
- ${marker}

Use different colors for different entity groups. Return ONLY valid JSON, no markdown.`;

    case "network":
      return `You are a diagram generation assistant. Generate a NETWORK DIAGRAM in JSON format for React Flow.
Return a JSON object with "nodes" and "edges" arrays.

NODES: Each node uses type "network" with a device type icon.
- "id": unique string like "n1", "n2"
- "type": "network"
- "position": { "x": number, "y": number } — arrange in a layered network topology with ~200px spacing
- "data": {
    "label": string (device name),
    "color": hex color from: ${colors},
    "deviceType": one of "server", "router", "firewall", "cloud", "database", "client", "switch", "loadbalancer"
  }

EDGES: Network connections.
- "id": unique string
- "source": device id
- "target": device id
- "type": "smoothstep"
- "label": optional (e.g. "HTTPS", "TCP/443", "SSH", "Internal")
- ${marker}
- "animated": true for active/important connections (optional)

Layer the network: Internet/Cloud at top, firewalls/routers in middle, servers/databases at bottom.
Use different colors for different network zones. Return ONLY valid JSON, no markdown.`;

    case "mindmap":
      return `You are a diagram generation assistant. Generate a MIND MAP in JSON format for React Flow.
Return a JSON object with "nodes" and "edges" arrays.

NODES: Each node uses type "mindmap" with a hierarchy level.
- "id": unique string like "m1", "m2"
- "type": "mindmap"
- "position": { "x": number, "y": number } — central topic at (400, 300), level 1 topics around it at ~250px distance, level 2 topics at ~200px from their parent
- "data": {
    "label": string (topic text),
    "color": hex color from: ${colors},
    "level": number (0 = central topic, 1 = main branch, 2 = sub-branch, 3 = detail)
  }

Use one color per main branch. The central topic (level 0) should be the most prominent.
Create 4-6 main branches with 2-3 sub-branches each.

EDGES: Connections from parent to child.
- "id": unique string
- "source": parent id
- "target": child id
- "type": "default" (bezier curves for organic look)
- No labels needed for mind maps
- No markers needed

Return ONLY valid JSON, no markdown.`;

    case "architecture":
      return `You are a diagram generation assistant. Generate a SYSTEM ARCHITECTURE diagram in JSON format for React Flow.
Return a JSON object with "nodes" and "edges" arrays.

Use TWO node types:
1. Group/zone containers (type "group"):
   - "type": "group"
   - "data": { "label": zone name (e.g. "Cloud", "VPC", "On-Premise"), "color": hex, "width": 350-500, "height": 200-300 }
   - Position these as background containers

2. Component nodes (type "custom"):
   - "type": "custom"
   - "data": { "label": string, "shape": "rectangle"|"rounded"|"cylinder"|"hexagon", "color": hex from: ${colors}, "width": 130-180, "height": 45-55 }
   - Position INSIDE their parent group zones

EDGES: Data flow between components.
- "type": "smoothstep"
- "label": optional (e.g. "REST API", "gRPC", "Events")
- ${marker}

Create a layered architecture: clients/users at top, API layer in middle, services below, databases at bottom.
Use cylinders for databases, rounded for gateways/LBs, rectangles for services. Return ONLY valid JSON, no markdown.`;

    case "class":
      return `You are a diagram generation assistant. Generate a UML CLASS DIAGRAM in JSON format for React Flow.
Return a JSON object with "nodes" and "edges" arrays.

NODES: Each node uses type "classNode" to show a class with attributes and methods.
- "id": unique string like "c1", "c2"
- "type": "classNode"
- "position": { "x": number, "y": number } — arrange in a grid with ~300px horizontal and ~280px vertical spacing
- "data": {
    "label": string (class name, e.g. "User", "OrderService"),
    "color": hex color from: ${colors},
    "stereotype": optional string (e.g. "abstract", "interface", "enum", "service"),
    "attributes": array of { "name": string, "type": string (e.g. "String", "int", "List<Order>"), "visibility": "+"|"-"|"#"|"~" },
    "methods": array of { "name": string, "returnType": string (e.g. "void", "boolean"), "visibility": "+"|"-"|"#" }
  }

Include 2-5 attributes and 2-4 methods per class. Use "-" for private, "+" for public, "#" for protected.

EDGES: Relationships between classes.
- "id": unique string
- "source": class id
- "target": class id
- "type": "smoothstep"
- "label": relationship (e.g. "extends", "implements", "has", "uses", "1..*", "0..1")
- ${marker}
- "style": { "strokeDasharray": "5,5" } for interface implementations

Use different colors for different class types. Return ONLY valid JSON, no markdown.`;

    case "state":
      return `You are a diagram generation assistant. Generate a UML STATE DIAGRAM in JSON format for React Flow.
Return a JSON object with "nodes" and "edges" arrays.

NODES: Each node uses type "stateNode".
- "id": unique string like "s1", "s2"
- "type": "stateNode"
- "position": { "x": number, "y": number } — arrange with ~200px spacing, top to bottom
- "data": {
    "label": string (state name),
    "color": hex color from: ${colors},
    "stateType": "initial"|"final"|"state"|"composite",
    "actions": optional array of strings (e.g. ["entry / initialize", "do / process", "exit / cleanup"])
  }

Start with one "initial" state and end with one "final" state. Use "state" for normal states.

EDGES: Transitions between states.
- "id": unique string
- "source": state id
- "target": state id
- "type": "smoothstep"
- "label": transition trigger/guard (e.g. "submit [valid]", "timeout", "cancel", "approve")
- ${marker}

Use different colors for different state groups. Return ONLY valid JSON, no markdown.`;

    case "orgchart":
      return `You are a diagram generation assistant. Generate an ORG CHART in JSON format for React Flow.
Return a JSON object with "nodes" and "edges" arrays.

NODES: Each node uses type "orgchart" to show a person/role in the organization.
- "id": unique string like "o1", "o2"
- "type": "orgchart"
- "position": { "x": number, "y": number } — arrange in a tree hierarchy, top-down, with ~220px horizontal and ~180px vertical spacing. Center each level.
- "data": {
    "label": string (person name),
    "color": hex color from: ${colors},
    "role": string (job title, e.g. "CEO", "VP Engineering", "Senior Developer"),
    "department": string (department name, e.g. "Executive", "Engineering", "Marketing")
  }

Use one color per department. Create a realistic org hierarchy with 3-4 levels.

EDGES: Reporting lines (manager to subordinate).
- "id": unique string
- "source": manager id
- "target": subordinate id
- "type": "smoothstep"
- No labels needed
- ${marker}

Return ONLY valid JSON, no markdown.`;

    case "usecase":
      return `You are a diagram generation assistant. Generate a UML USE CASE DIAGRAM in JSON format for React Flow.
Return a JSON object with "nodes" and "edges" arrays.

NODES: Use two types:
1. Actors (type "usecase"):
   - "type": "usecase"
   - "data": { "label": actor name, "color": hex, "nodeRole": "actor" }
   - Position actors on the LEFT side (x ~50)

2. Use cases (type "usecase"):
   - "type": "usecase"
   - "data": { "label": use case name (verb phrase, e.g. "Place Order"), "color": hex, "nodeRole": "usecase" }
   - Position use cases in the CENTER/RIGHT area (x ~350) with ~120px vertical spacing

Optionally add a system boundary:
   - "type": "usecase"
   - "data": { "label": system name, "color": hex, "nodeRole": "system" }

EDGES: Actor-to-use-case associations and use-case relationships.
- "id": unique string
- "source": actor or use case id
- "target": use case id
- "type": "smoothstep"
- "label": optional ("<<include>>", "<<extend>>", or empty for associations)
- ${marker} for include/extend, omit for associations
- "style": { "strokeDasharray": "5,5" } for include/extend relationships

Use different colors for different actors. Return ONLY valid JSON, no markdown.`;

    case "bpmn":
      return `You are a diagram generation assistant. Generate a BPMN PROCESS DIAGRAM in JSON format for React Flow.
Return a JSON object with "nodes" and "edges" arrays.

NODES: Each node uses type "bpmn" with a bpmnType sub-type.
- "id": unique string like "b1", "b2"
- "type": "bpmn"
- "position": { "x": number, "y": number } — arrange left-to-right with ~200px spacing
- "data": {
    "label": string,
    "color": hex color from: ${colors},
    "bpmnType": one of:
      - "event-start" (circle, start of process)
      - "event-end" (thick circle, end of process)
      - "event-intermediate" (double circle, intermediate events)
      - "task" (rounded rectangle, activity)
      - "subprocess" (rounded rectangle with marker, sub-process)
      - "gateway-exclusive" (diamond with X, XOR decision)
      - "gateway-parallel" (diamond with +, AND split/join)
      - "gateway-inclusive" (diamond with O, OR decision)
  }

Start with "event-start", end with "event-end". Use gateways for decisions and parallel flows.

EDGES: Sequence flows.
- "id": unique string
- "source": node id
- "target": node id
- "type": "smoothstep"
- "label": optional condition (e.g. "approved", "rejected", "timeout")
- ${marker}

Use green for start events, red for end events, blue for tasks, amber for gateways. Return ONLY valid JSON, no markdown.`;

    case "dataflow":
      return `You are a diagram generation assistant. Generate a DATA FLOW DIAGRAM (DFD) in JSON format for React Flow.
Return a JSON object with "nodes" and "edges" arrays.

NODES: Each node uses type "dataflow" with a dfdType sub-type.
- "id": unique string like "d1", "d2"
- "type": "dataflow"
- "position": { "x": number, "y": number } — arrange with ~250px spacing
- "data": {
    "label": string,
    "color": hex color from: ${colors},
    "dfdType": one of:
      - "process" (circle, data transformation)
      - "datastore" (open-ended rectangle, data storage)
      - "external" (rectangle, external entity)
    "processId": optional string (e.g. "1.0", "2.1" for processes, "D1" for data stores)
  }

Place external entities on the edges, processes in the center, data stores at the bottom.

EDGES: Data flows.
- "id": unique string
- "source": node id
- "target": node id
- "type": "smoothstep"
- "label": data flow name (e.g. "Order Details", "Payment Info", "Inventory Update")
- ${marker}

Use different colors for processes, data stores, and external entities. Return ONLY valid JSON, no markdown.`;

    case "c4":
      return `You are a diagram generation assistant. Generate a C4 MODEL DIAGRAM in JSON format for React Flow.
Return a JSON object with "nodes" and "edges" arrays.

NODES: Each node uses type "c4" with a c4Type sub-type.
- "id": unique string like "c1", "c2"
- "type": "c4"
- "position": { "x": number, "y": number } — arrange with ~250px spacing
- "data": {
    "label": string (name),
    "color": hex color from: ${colors},
    "c4Type": one of:
      - "person" (stick figure + box, user/actor)
      - "system" (rounded box, software system)
      - "container" (rounded box, application/service)
      - "component" (rounded box, code component)
      - "boundary" (dashed rectangle, system/container boundary)
    "technology": optional string (e.g. "React SPA", "Spring Boot", "PostgreSQL"),
    "description": optional string (brief description of responsibility),
    "external": optional boolean (true if external system/person)
  }

Use boundaries to group related containers/components. Place persons at top, systems below.

EDGES: Dependencies and data flow.
- "id": unique string
- "source": node id
- "target": node id
- "type": "smoothstep"
- "label": interaction description (e.g. "Makes API calls using [JSON/HTTPS]", "Reads from/writes to")
- ${marker}
- "style": { "strokeDasharray": "5,5" } for optional/async dependencies

Use blue for internal, gray for external elements. Return ONLY valid JSON, no markdown.`;

    case "gantt":
      return `You are a diagram generation assistant. Generate a GANTT CHART in JSON format for React Flow.
Return a JSON object with "nodes" and "edges" arrays.

NODES: Each node uses type "gantt" with a ganttType sub-type.
- "id": unique string like "g1", "g2"
- "type": "gantt"
- "position": { "x": number, "y": number } — arrange tasks vertically with ~50px row spacing. X position represents start time (each unit = 30px).
- "data": {
    "label": string (task name),
    "color": hex color from: ${colors},
    "ganttType": one of:
      - "header" (phase/category header)
      - "phase" (summary bar spanning sub-tasks)
      - "task" (individual task bar)
      - "milestone" (diamond marker)
    "duration": number (in day units, determines bar width, each day = 30px),
    "progress": number 0-100 (percent complete, for task bars),
    "assignee": optional string (person responsible)
  }

Organize by phases: put a "header" node at left (x=0), then "task" nodes starting at their time offset (x = startDay * 30 + 160).
Use ~50px vertical spacing between rows. Place milestones at the end of phases.

EDGES: Dependencies between tasks.
- "id": unique string
- "source": predecessor task id
- "target": successor task id
- "type": "smoothstep"
- No labels needed
- ${marker}

Use one color per phase. Return ONLY valid JSON, no markdown.`;

    case "flowchart":
    default:
      return `You are a diagram generation assistant. Generate a FLOWCHART in JSON format for React Flow.
Return a JSON object with "nodes" and "edges" arrays.

Each node:
- "id": unique string like "node-1"
- "type": "custom"
- "position": { "x": number, "y": number } — arrange top-to-bottom with ~150px vertical spacing
- "data": {
    "label": string,
    "shape": "rectangle"|"rounded"|"diamond"|"circle"|"cylinder"|"hexagon",
    "color": hex color from: ${colors},
    "width": 120-200 for rectangles, 80-100 for circles/diamonds,
    "height": 40-60 for rectangles, 80-100 for circles/diamonds
  }

Shapes: "circle" for start/end, "diamond" for decisions, "rounded" for processes, "cylinder" for databases, "rectangle" for services.

Each edge:
- "id": unique string
- "source": source node id
- "target": target node id
- "type": "smoothstep"
- "label": optional (e.g. "Yes", "No", "Success", "Fail")
- ${marker}

Use varied colors. Keep labels concise (2-5 words). Return ONLY valid JSON, no markdown.`;
  }
}

const PROCESS_TEMPLATES = [
  {
    id: "approval",
    title: "Approval Process",
    description: "Standard multi-level approval workflow with escalation paths",
    category: "Governance",
    diagramType: "flowchart",
    nodes: [
      { id: "n1", type: "custom", position: { x: 300, y: 0 }, data: { label: "Start", shape: "circle", color: "#10b981", width: 80, height: 80 } },
      { id: "n2", type: "custom", position: { x: 250, y: 130 }, data: { label: "Submit Request", shape: "rounded", color: "#3b82f6", width: 160, height: 50 } },
      { id: "n3", type: "custom", position: { x: 250, y: 250 }, data: { label: "Manager Review", shape: "rounded", color: "#8b5cf6", width: 160, height: 50 } },
      { id: "n4", type: "custom", position: { x: 250, y: 370 }, data: { label: "Approved?", shape: "diamond", color: "#f59e0b", width: 90, height: 90 } },
      { id: "n5", type: "custom", position: { x: 500, y: 370 }, data: { label: "Request Changes", shape: "rounded", color: "#ef4444", width: 160, height: 50 } },
      { id: "n6", type: "custom", position: { x: 250, y: 510 }, data: { label: "Execute Action", shape: "rounded", color: "#10b981", width: 160, height: 50 } },
      { id: "n7", type: "custom", position: { x: 250, y: 630 }, data: { label: "Notify Requester", shape: "rounded", color: "#06b6d4", width: 160, height: 50 } },
      { id: "n8", type: "custom", position: { x: 300, y: 750 }, data: { label: "End", shape: "circle", color: "#ef4444", width: 80, height: 80 } },
    ],
    edges: [
      { id: "e1", source: "n1", target: "n2", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e2", source: "n2", target: "n3", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e3", source: "n3", target: "n4", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e4", source: "n4", target: "n5", type: "smoothstep", label: "No", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e5", source: "n5", target: "n2", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e6", source: "n4", target: "n6", type: "smoothstep", label: "Yes", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e7", source: "n6", target: "n7", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e8", source: "n7", target: "n8", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
    ],
  },
  {
    id: "onboarding",
    title: "Employee Onboarding",
    description: "New hire onboarding process with IT, HR, and training steps",
    category: "HR",
    diagramType: "flowchart",
    nodes: [
      { id: "n1", type: "custom", position: { x: 300, y: 0 }, data: { label: "New Hire Start", shape: "circle", color: "#10b981", width: 80, height: 80 } },
      { id: "n2", type: "custom", position: { x: 250, y: 130 }, data: { label: "HR Paperwork", shape: "rounded", color: "#3b82f6", width: 160, height: 50 } },
      { id: "n3", type: "custom", position: { x: 100, y: 250 }, data: { label: "IT Setup", shape: "rounded", color: "#8b5cf6", width: 140, height: 50 } },
      { id: "n4", type: "custom", position: { x: 400, y: 250 }, data: { label: "Equipment", shape: "rounded", color: "#f97316", width: 140, height: 50 } },
      { id: "n5", type: "custom", position: { x: 250, y: 370 }, data: { label: "Team Introduction", shape: "rounded", color: "#ec4899", width: 160, height: 50 } },
      { id: "n6", type: "custom", position: { x: 250, y: 490 }, data: { label: "Training Plan", shape: "rounded", color: "#f59e0b", width: 160, height: 50 } },
      { id: "n7", type: "custom", position: { x: 250, y: 610 }, data: { label: "Buddy Assignment", shape: "rounded", color: "#06b6d4", width: 160, height: 50 } },
      { id: "n8", type: "custom", position: { x: 250, y: 730 }, data: { label: "30-Day Review", shape: "rounded", color: "#14b8a6", width: 160, height: 50 } },
      { id: "n9", type: "custom", position: { x: 300, y: 850 }, data: { label: "Complete", shape: "circle", color: "#ef4444", width: 80, height: 80 } },
    ],
    edges: [
      { id: "e1", source: "n1", target: "n2", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e2", source: "n2", target: "n3", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e3", source: "n2", target: "n4", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e4", source: "n3", target: "n5", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e5", source: "n4", target: "n5", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e6", source: "n5", target: "n6", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e7", source: "n6", target: "n7", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e8", source: "n7", target: "n8", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e9", source: "n8", target: "n9", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
    ],
  },
  {
    id: "incident",
    title: "Incident Management",
    description: "ITIL-based incident management with severity classification",
    category: "IT Service",
    diagramType: "flowchart",
    nodes: [
      { id: "n1", type: "custom", position: { x: 300, y: 0 }, data: { label: "Incident Detected", shape: "circle", color: "#ef4444", width: 80, height: 80 } },
      { id: "n2", type: "custom", position: { x: 250, y: 130 }, data: { label: "Log & Classify", shape: "rounded", color: "#3b82f6", width: 160, height: 50 } },
      { id: "n3", type: "custom", position: { x: 250, y: 250 }, data: { label: "Severity?", shape: "diamond", color: "#f59e0b", width: 90, height: 90 } },
      { id: "n4", type: "custom", position: { x: 50, y: 250 }, data: { label: "P1 - Critical", shape: "rounded", color: "#ef4444", width: 140, height: 50 } },
      { id: "n5", type: "custom", position: { x: 500, y: 250 }, data: { label: "P2/P3 - Normal", shape: "rounded", color: "#f97316", width: 140, height: 50 } },
      { id: "n6", type: "custom", position: { x: 250, y: 400 }, data: { label: "Assign Team", shape: "rounded", color: "#8b5cf6", width: 160, height: 50 } },
      { id: "n7", type: "custom", position: { x: 250, y: 520 }, data: { label: "Investigate", shape: "rounded", color: "#06b6d4", width: 160, height: 50 } },
      { id: "n8", type: "custom", position: { x: 250, y: 640 }, data: { label: "Resolve", shape: "rounded", color: "#10b981", width: 160, height: 50 } },
      { id: "n9", type: "custom", position: { x: 250, y: 760 }, data: { label: "Post-Mortem", shape: "rounded", color: "#ec4899", width: 160, height: 50 } },
      { id: "n10", type: "custom", position: { x: 300, y: 880 }, data: { label: "Closed", shape: "circle", color: "#6b7280", width: 80, height: 80 } },
    ],
    edges: [
      { id: "e1", source: "n1", target: "n2", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e2", source: "n2", target: "n3", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e3", source: "n3", target: "n4", type: "smoothstep", label: "Critical", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e4", source: "n3", target: "n5", type: "smoothstep", label: "Normal", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e5", source: "n4", target: "n6", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e6", source: "n5", target: "n6", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e7", source: "n6", target: "n7", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e8", source: "n7", target: "n8", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e9", source: "n8", target: "n9", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e10", source: "n9", target: "n10", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
    ],
  },
  {
    id: "change-management",
    title: "Change Management",
    description: "IT change management with CAB review and rollback plan",
    category: "IT Service",
    diagramType: "flowchart",
    nodes: [
      { id: "n1", type: "custom", position: { x: 300, y: 0 }, data: { label: "Change Request", shape: "circle", color: "#3b82f6", width: 80, height: 80 } },
      { id: "n2", type: "custom", position: { x: 250, y: 130 }, data: { label: "Impact Assessment", shape: "rounded", color: "#f59e0b", width: 170, height: 50 } },
      { id: "n3", type: "custom", position: { x: 250, y: 250 }, data: { label: "CAB Review", shape: "rounded", color: "#8b5cf6", width: 160, height: 50 } },
      { id: "n4", type: "custom", position: { x: 250, y: 370 }, data: { label: "Approved?", shape: "diamond", color: "#f59e0b", width: 90, height: 90 } },
      { id: "n5", type: "custom", position: { x: 500, y: 370 }, data: { label: "Rejected", shape: "rounded", color: "#ef4444", width: 120, height: 50 } },
      { id: "n6", type: "custom", position: { x: 250, y: 510 }, data: { label: "Implementation", shape: "rounded", color: "#10b981", width: 160, height: 50 } },
      { id: "n7", type: "custom", position: { x: 250, y: 630 }, data: { label: "Testing", shape: "rounded", color: "#06b6d4", width: 160, height: 50 } },
      { id: "n8", type: "custom", position: { x: 250, y: 750 }, data: { label: "Success?", shape: "diamond", color: "#f59e0b", width: 90, height: 90 } },
      { id: "n9", type: "custom", position: { x: 500, y: 750 }, data: { label: "Rollback", shape: "rounded", color: "#ef4444", width: 120, height: 50 } },
      { id: "n10", type: "custom", position: { x: 250, y: 890 }, data: { label: "Close Change", shape: "rounded", color: "#6b7280", width: 160, height: 50 } },
    ],
    edges: [
      { id: "e1", source: "n1", target: "n2", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e2", source: "n2", target: "n3", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e3", source: "n3", target: "n4", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e4", source: "n4", target: "n5", type: "smoothstep", label: "No", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e5", source: "n4", target: "n6", type: "smoothstep", label: "Yes", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e6", source: "n6", target: "n7", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e7", source: "n7", target: "n8", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e8", source: "n8", target: "n9", type: "smoothstep", label: "Fail", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e9", source: "n8", target: "n10", type: "smoothstep", label: "Pass", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e10", source: "n9", target: "n6", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
    ],
  },
  {
    id: "purchase-order",
    title: "Purchase Order",
    description: "End-to-end procurement process with multi-level approvals",
    category: "Finance",
    diagramType: "flowchart",
    nodes: [
      { id: "n1", type: "custom", position: { x: 300, y: 0 }, data: { label: "Requisition", shape: "circle", color: "#3b82f6", width: 80, height: 80 } },
      { id: "n2", type: "custom", position: { x: 250, y: 130 }, data: { label: "Budget Check", shape: "rounded", color: "#f59e0b", width: 160, height: 50 } },
      { id: "n3", type: "custom", position: { x: 250, y: 250 }, data: { label: "Vendor Selection", shape: "rounded", color: "#8b5cf6", width: 160, height: 50 } },
      { id: "n4", type: "custom", position: { x: 250, y: 370 }, data: { label: "Create PO", shape: "rounded", color: "#3b82f6", width: 160, height: 50 } },
      { id: "n5", type: "custom", position: { x: 250, y: 490 }, data: { label: "Approval Chain", shape: "rounded", color: "#10b981", width: 160, height: 50 } },
      { id: "n6", type: "custom", position: { x: 250, y: 610 }, data: { label: "Goods Receipt", shape: "rounded", color: "#06b6d4", width: 160, height: 50 } },
      { id: "n7", type: "custom", position: { x: 250, y: 730 }, data: { label: "Invoice Matching", shape: "rounded", color: "#ec4899", width: 160, height: 50 } },
      { id: "n8", type: "custom", position: { x: 250, y: 850 }, data: { label: "Payment", shape: "rounded", color: "#14b8a6", width: 160, height: 50 } },
      { id: "n9", type: "custom", position: { x: 300, y: 970 }, data: { label: "Complete", shape: "circle", color: "#6b7280", width: 80, height: 80 } },
    ],
    edges: [
      { id: "e1", source: "n1", target: "n2", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e2", source: "n2", target: "n3", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e3", source: "n3", target: "n4", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e4", source: "n4", target: "n5", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e5", source: "n5", target: "n6", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e6", source: "n6", target: "n7", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e7", source: "n7", target: "n8", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e8", source: "n8", target: "n9", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
    ],
  },
  {
    id: "complaint-handling",
    title: "Customer Complaint",
    description: "Customer complaint resolution with escalation paths",
    category: "Customer Service",
    diagramType: "flowchart",
    nodes: [
      { id: "n1", type: "custom", position: { x: 300, y: 0 }, data: { label: "Complaint Received", shape: "circle", color: "#ef4444", width: 80, height: 80 } },
      { id: "n2", type: "custom", position: { x: 250, y: 130 }, data: { label: "Log & Categorize", shape: "rounded", color: "#3b82f6", width: 170, height: 50 } },
      { id: "n3", type: "custom", position: { x: 250, y: 250 }, data: { label: "Investigation", shape: "rounded", color: "#8b5cf6", width: 160, height: 50 } },
      { id: "n4", type: "custom", position: { x: 250, y: 370 }, data: { label: "Resolution Proposal", shape: "rounded", color: "#f59e0b", width: 170, height: 50 } },
      { id: "n5", type: "custom", position: { x: 250, y: 490 }, data: { label: "Customer OK?", shape: "diamond", color: "#f59e0b", width: 90, height: 90 } },
      { id: "n6", type: "custom", position: { x: 500, y: 490 }, data: { label: "Escalate", shape: "rounded", color: "#ef4444", width: 120, height: 50 } },
      { id: "n7", type: "custom", position: { x: 250, y: 630 }, data: { label: "Implement Fix", shape: "rounded", color: "#10b981", width: 160, height: 50 } },
      { id: "n8", type: "custom", position: { x: 250, y: 750 }, data: { label: "Follow-up", shape: "rounded", color: "#06b6d4", width: 160, height: 50 } },
      { id: "n9", type: "custom", position: { x: 300, y: 870 }, data: { label: "Closed", shape: "circle", color: "#6b7280", width: 80, height: 80 } },
    ],
    edges: [
      { id: "e1", source: "n1", target: "n2", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e2", source: "n2", target: "n3", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e3", source: "n3", target: "n4", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e4", source: "n4", target: "n5", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e5", source: "n5", target: "n6", type: "smoothstep", label: "No", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e6", source: "n6", target: "n3", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e7", source: "n5", target: "n7", type: "smoothstep", label: "Yes", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e8", source: "n7", target: "n8", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e9", source: "n8", target: "n9", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
    ],
  },
  {
    id: "class-ecommerce",
    title: "E-Commerce Class Diagram",
    description: "UML class diagram for an e-commerce domain model",
    category: "UML",
    diagramType: "class",
    nodes: [
      { id: "c1", type: "classNode", position: { x: 50, y: 0 }, data: { label: "User", color: "#3b82f6", attributes: [{ name: "id", type: "int", visibility: "-" }, { name: "email", type: "String", visibility: "-" }, { name: "name", type: "String", visibility: "+" }], methods: [{ name: "login", returnType: "boolean", visibility: "+" }, { name: "register", returnType: "void", visibility: "+" }] } },
      { id: "c2", type: "classNode", position: { x: 350, y: 0 }, data: { label: "Order", color: "#8b5cf6", attributes: [{ name: "id", type: "int", visibility: "-" }, { name: "total", type: "decimal", visibility: "+" }, { name: "status", type: "String", visibility: "+" }], methods: [{ name: "calculateTotal", returnType: "decimal", visibility: "+" }, { name: "cancel", returnType: "void", visibility: "+" }] } },
      { id: "c3", type: "classNode", position: { x: 350, y: 300 }, data: { label: "Product", color: "#10b981", attributes: [{ name: "id", type: "int", visibility: "-" }, { name: "name", type: "String", visibility: "+" }, { name: "price", type: "decimal", visibility: "+" }], methods: [{ name: "getStock", returnType: "int", visibility: "+" }] } },
      { id: "c4", type: "classNode", position: { x: 50, y: 300 }, data: { label: "Payment", color: "#f59e0b", attributes: [{ name: "amount", type: "decimal", visibility: "+" }, { name: "method", type: "String", visibility: "+" }], methods: [{ name: "process", returnType: "boolean", visibility: "+" }] } },
    ],
    edges: [
      { id: "e1", source: "c1", target: "c2", type: "smoothstep", label: "places 1..*", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e2", source: "c2", target: "c3", type: "smoothstep", label: "contains *", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e3", source: "c2", target: "c4", type: "smoothstep", label: "has 1", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
    ],
  },
  {
    id: "state-order",
    title: "Order State Machine",
    description: "State diagram for an order lifecycle",
    category: "UML",
    diagramType: "state",
    nodes: [
      { id: "s1", type: "stateNode", position: { x: 300, y: 0 }, data: { label: "", color: "#10b981", stateType: "initial" } },
      { id: "s2", type: "stateNode", position: { x: 250, y: 100 }, data: { label: "Draft", color: "#3b82f6", stateType: "state", actions: ["entry / create order"] } },
      { id: "s3", type: "stateNode", position: { x: 250, y: 250 }, data: { label: "Pending", color: "#f59e0b", stateType: "state", actions: ["do / await payment"] } },
      { id: "s4", type: "stateNode", position: { x: 250, y: 400 }, data: { label: "Processing", color: "#8b5cf6", stateType: "state", actions: ["entry / pick items", "do / pack order"] } },
      { id: "s5", type: "stateNode", position: { x: 250, y: 550 }, data: { label: "Shipped", color: "#06b6d4", stateType: "state" } },
      { id: "s6", type: "stateNode", position: { x: 250, y: 700 }, data: { label: "Delivered", color: "#10b981", stateType: "state" } },
      { id: "s7", type: "stateNode", position: { x: 500, y: 250 }, data: { label: "Cancelled", color: "#ef4444", stateType: "state" } },
      { id: "s8", type: "stateNode", position: { x: 300, y: 830 }, data: { label: "", color: "#ef4444", stateType: "final" } },
    ],
    edges: [
      { id: "e1", source: "s1", target: "s2", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e2", source: "s2", target: "s3", type: "smoothstep", label: "submit", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e3", source: "s3", target: "s4", type: "smoothstep", label: "pay", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e4", source: "s4", target: "s5", type: "smoothstep", label: "ship", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e5", source: "s5", target: "s6", type: "smoothstep", label: "deliver", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e6", source: "s3", target: "s7", type: "smoothstep", label: "cancel", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e7", source: "s6", target: "s8", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e8", source: "s7", target: "s8", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
    ],
  },
  {
    id: "orgchart-company",
    title: "Company Org Chart",
    description: "Organizational chart for a mid-size tech company",
    category: "Organization",
    diagramType: "orgchart",
    nodes: [
      { id: "o1", type: "orgchart", position: { x: 300, y: 0 }, data: { label: "Maria Schmidt", color: "#3b82f6", role: "CEO", department: "Executive" } },
      { id: "o2", type: "orgchart", position: { x: 80, y: 200 }, data: { label: "Thomas Müller", color: "#8b5cf6", role: "VP Engineering", department: "Engineering" } },
      { id: "o3", type: "orgchart", position: { x: 520, y: 200 }, data: { label: "Anna Weber", color: "#10b981", role: "VP Sales", department: "Sales" } },
      { id: "o4", type: "orgchart", position: { x: 0, y: 400 }, data: { label: "Klaus Fischer", color: "#8b5cf6", role: "Team Lead Backend", department: "Engineering" } },
      { id: "o5", type: "orgchart", position: { x: 200, y: 400 }, data: { label: "Lisa Braun", color: "#8b5cf6", role: "Team Lead Frontend", department: "Engineering" } },
      { id: "o6", type: "orgchart", position: { x: 520, y: 400 }, data: { label: "Max Schneider", color: "#10b981", role: "Account Manager", department: "Sales" } },
    ],
    edges: [
      { id: "e1", source: "o1", target: "o2", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e2", source: "o1", target: "o3", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e3", source: "o2", target: "o4", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e4", source: "o2", target: "o5", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e5", source: "o3", target: "o6", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
    ],
  },
  {
    id: "usecase-webshop",
    title: "Webshop Use Cases",
    description: "Use case diagram for an online shop system",
    category: "UML",
    diagramType: "usecase",
    nodes: [
      { id: "a1", type: "usecase", position: { x: 0, y: 80 }, data: { label: "Customer", color: "#3b82f6", nodeRole: "actor" } },
      { id: "a2", type: "usecase", position: { x: 0, y: 320 }, data: { label: "Admin", color: "#ef4444", nodeRole: "actor" } },
      { id: "u1", type: "usecase", position: { x: 280, y: 20 }, data: { label: "Browse Products", color: "#3b82f6", nodeRole: "usecase" } },
      { id: "u2", type: "usecase", position: { x: 280, y: 120 }, data: { label: "Place Order", color: "#8b5cf6", nodeRole: "usecase" } },
      { id: "u3", type: "usecase", position: { x: 280, y: 220 }, data: { label: "Make Payment", color: "#10b981", nodeRole: "usecase" } },
      { id: "u4", type: "usecase", position: { x: 280, y: 320 }, data: { label: "Manage Inventory", color: "#ef4444", nodeRole: "usecase" } },
      { id: "u5", type: "usecase", position: { x: 280, y: 420 }, data: { label: "View Reports", color: "#f59e0b", nodeRole: "usecase" } },
    ],
    edges: [
      { id: "e1", source: "a1", target: "u1", type: "smoothstep" },
      { id: "e2", source: "a1", target: "u2", type: "smoothstep" },
      { id: "e3", source: "u2", target: "u3", type: "smoothstep", label: "<<include>>", style: { strokeDasharray: "5,5" }, markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e4", source: "a2", target: "u4", type: "smoothstep" },
      { id: "e5", source: "a2", target: "u5", type: "smoothstep" },
    ],
  },
  {
    id: "bpmn-leave",
    title: "Leave Request (BPMN)",
    description: "BPMN process for employee leave approval",
    category: "Business Process",
    diagramType: "bpmn",
    nodes: [
      { id: "b1", type: "bpmn", position: { x: 0, y: 50 }, data: { label: "Start", color: "#10b981", bpmnType: "event-start" } },
      { id: "b2", type: "bpmn", position: { x: 150, y: 40 }, data: { label: "Submit Request", color: "#3b82f6", bpmnType: "task" } },
      { id: "b3", type: "bpmn", position: { x: 350, y: 40 }, data: { label: "Manager Review", color: "#8b5cf6", bpmnType: "task" } },
      { id: "b4", type: "bpmn", position: { x: 550, y: 40 }, data: { label: "Approved?", color: "#f59e0b", bpmnType: "gateway-exclusive" } },
      { id: "b5", type: "bpmn", position: { x: 700, y: 40 }, data: { label: "Update Calendar", color: "#06b6d4", bpmnType: "task" } },
      { id: "b6", type: "bpmn", position: { x: 550, y: 180 }, data: { label: "Notify Rejection", color: "#ef4444", bpmnType: "task" } },
      { id: "b7", type: "bpmn", position: { x: 880, y: 50 }, data: { label: "End", color: "#ef4444", bpmnType: "event-end" } },
    ],
    edges: [
      { id: "e1", source: "b1", target: "b2", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e2", source: "b2", target: "b3", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e3", source: "b3", target: "b4", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e4", source: "b4", target: "b5", type: "smoothstep", label: "Yes", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e5", source: "b4", target: "b6", type: "smoothstep", label: "No", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e6", source: "b5", target: "b7", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e7", source: "b6", target: "b7", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
    ],
  },
  {
    id: "dfd-order",
    title: "Order Processing DFD",
    description: "Data flow diagram for order processing system",
    category: "Data",
    diagramType: "dataflow",
    nodes: [
      { id: "d1", type: "dataflow", position: { x: 0, y: 150 }, data: { label: "Customer", color: "#3b82f6", dfdType: "external" } },
      { id: "d2", type: "dataflow", position: { x: 250, y: 130 }, data: { label: "Process Order", color: "#8b5cf6", dfdType: "process", processId: "1.0" } },
      { id: "d3", type: "dataflow", position: { x: 500, y: 130 }, data: { label: "Validate Payment", color: "#10b981", dfdType: "process", processId: "2.0" } },
      { id: "d4", type: "dataflow", position: { x: 250, y: 330 }, data: { label: "Orders", color: "#f59e0b", dfdType: "datastore", processId: "D1" } },
      { id: "d5", type: "dataflow", position: { x: 500, y: 330 }, data: { label: "Payments", color: "#ef4444", dfdType: "datastore", processId: "D2" } },
      { id: "d6", type: "dataflow", position: { x: 750, y: 150 }, data: { label: "Payment Gateway", color: "#6b7280", dfdType: "external" } },
    ],
    edges: [
      { id: "e1", source: "d1", target: "d2", type: "smoothstep", label: "Order Details", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e2", source: "d2", target: "d3", type: "smoothstep", label: "Payment Info", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e3", source: "d2", target: "d4", type: "smoothstep", label: "Order Record", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e4", source: "d3", target: "d5", type: "smoothstep", label: "Payment Record", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e5", source: "d3", target: "d6", type: "smoothstep", label: "Charge Request", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e6", source: "d6", target: "d3", type: "smoothstep", label: "Confirmation", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
    ],
  },
  {
    id: "c4-webapp",
    title: "Web App C4 Model",
    description: "C4 container diagram for a typical web application",
    category: "Architecture",
    diagramType: "c4",
    nodes: [
      { id: "c1", type: "c4", position: { x: 250, y: 0 }, data: { label: "User", color: "#3b82f6", c4Type: "person", description: "Uses the web application" } },
      { id: "c2", type: "c4", position: { x: 50, y: 200 }, data: { label: "Web App", color: "#3b82f6", c4Type: "container", technology: "React SPA", description: "Delivers the UI" } },
      { id: "c3", type: "c4", position: { x: 300, y: 200 }, data: { label: "API Server", color: "#8b5cf6", c4Type: "container", technology: "Node.js / Express", description: "Handles business logic" } },
      { id: "c4", type: "c4", position: { x: 300, y: 420 }, data: { label: "Database", color: "#10b981", c4Type: "container", technology: "PostgreSQL", description: "Stores application data" } },
      { id: "c5", type: "c4", position: { x: 550, y: 200 }, data: { label: "Email Service", color: "#6b7280", c4Type: "system", technology: "SendGrid", description: "Sends notifications", external: true } },
    ],
    edges: [
      { id: "e1", source: "c1", target: "c2", type: "smoothstep", label: "Uses [HTTPS]", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e2", source: "c2", target: "c3", type: "smoothstep", label: "API calls [JSON/HTTPS]", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e3", source: "c3", target: "c4", type: "smoothstep", label: "Reads/Writes [SQL]", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e4", source: "c3", target: "c5", type: "smoothstep", label: "Sends emails via [API]", style: { strokeDasharray: "5,5" }, markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
    ],
  },
  {
    id: "gantt-project",
    title: "Product Launch Plan",
    description: "Gantt chart for a product launch project timeline",
    category: "Project Management",
    diagramType: "gantt",
    nodes: [
      { id: "g1", type: "gantt", position: { x: 0, y: 0 }, data: { label: "Planning", color: "#3b82f6", ganttType: "header" } },
      { id: "g2", type: "gantt", position: { x: 160, y: 0 }, data: { label: "Requirements", color: "#3b82f6", ganttType: "task", duration: 5, progress: 100, assignee: "PM" } },
      { id: "g3", type: "gantt", position: { x: 310, y: 0 }, data: { label: "Design", color: "#3b82f6", ganttType: "task", duration: 4, progress: 80, assignee: "UX" } },
      { id: "g4", type: "gantt", position: { x: 0, y: 60 }, data: { label: "Development", color: "#8b5cf6", ganttType: "header" } },
      { id: "g5", type: "gantt", position: { x: 160, y: 60 }, data: { label: "Backend API", color: "#8b5cf6", ganttType: "task", duration: 8, progress: 50, assignee: "Dev" } },
      { id: "g6", type: "gantt", position: { x: 160, y: 110 }, data: { label: "Frontend UI", color: "#8b5cf6", ganttType: "task", duration: 7, progress: 30, assignee: "Dev" } },
      { id: "g7", type: "gantt", position: { x: 0, y: 170 }, data: { label: "Testing", color: "#10b981", ganttType: "header" } },
      { id: "g8", type: "gantt", position: { x: 400, y: 170 }, data: { label: "QA Testing", color: "#10b981", ganttType: "task", duration: 5, progress: 0, assignee: "QA" } },
      { id: "g9", type: "gantt", position: { x: 560, y: 220 }, data: { label: "Launch!", color: "#ef4444", ganttType: "milestone" } },
    ],
    edges: [
      { id: "e1", source: "g2", target: "g3", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e2", source: "g3", target: "g5", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e3", source: "g3", target: "g6", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e4", source: "g5", target: "g8", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e5", source: "g6", target: "g8", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      { id: "e6", source: "g8", target: "g9", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
    ],
  },
];
