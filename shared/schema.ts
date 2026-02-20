import { sql } from "drizzle-orm";
import { pgTable, text, varchar, serial, timestamp, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export * from "./models/chat";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const diagrams = pgTable("diagrams", {
  id: serial("id").primaryKey(),
  title: text("title").notNull().default("Untitled Diagram"),
  description: text("description"),
  nodes: jsonb("nodes").notNull().default([]),
  edges: jsonb("edges").notNull().default([]),
  viewport: jsonb("viewport"),
  diagramType: text("diagram_type").notNull().default("flowchart"),
  shareToken: text("share_token"),
  comments: jsonb("comments").default([]),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp("updated_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertDiagramSchema = createInsertSchema(diagrams).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type Diagram = typeof diagrams.$inferSelect;
export type InsertDiagram = z.infer<typeof insertDiagramSchema>;

export const diagramVersions = pgTable("diagram_versions", {
  id: serial("id").primaryKey(),
  diagramId: integer("diagram_id").notNull(),
  title: text("title").notNull(),
  nodes: jsonb("nodes").notNull().default([]),
  edges: jsonb("edges").notNull().default([]),
  viewport: jsonb("viewport"),
  versionNumber: integer("version_number").notNull().default(1),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertDiagramVersionSchema = createInsertSchema(diagramVersions).omit({
  id: true,
  createdAt: true,
});

export type DiagramVersion = typeof diagramVersions.$inferSelect;
export type InsertDiagramVersion = z.infer<typeof insertDiagramVersionSchema>;

export const aufgabenkritikProjects = pgTable("aufgabenkritik_projects", {
  id: serial("id").primaryKey(),
  title: text("title").notNull().default("Neue Funktionsanalyse"),
  department: text("department").notNull().default(""),
  description: text("description"),
  status: text("status").notNull().default("bestandsaufnahme"),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp("updated_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertAufgabenkritikProjectSchema = createInsertSchema(aufgabenkritikProjects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type AufgabenkritikProject = typeof aufgabenkritikProjects.$inferSelect;
export type InsertAufgabenkritikProject = z.infer<typeof insertAufgabenkritikProjectSchema>;

export const aufgabenkritikTasks = pgTable("aufgabenkritik_tasks", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  effort: text("effort"),
  benefit: text("benefit"),
  responsible: text("responsible"),
  stepNecessary: text("step_necessary"),
  stepNecessaryNotes: text("step_necessary_notes"),
  stepScope: text("step_scope"),
  stepScopeNotes: text("step_scope_notes"),
  stepFunction: text("step_function"),
  stepFunctionNotes: text("step_function_notes"),
  result: text("result").notNull().default("keep"),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertAufgabenkritikTaskSchema = createInsertSchema(aufgabenkritikTasks).omit({
  id: true,
  createdAt: true,
});

export type AufgabenkritikTask = typeof aufgabenkritikTasks.$inferSelect;
export type InsertAufgabenkritikTask = z.infer<typeof insertAufgabenkritikTaskSchema>;

export const diagramNodeSchema = z.object({
  id: z.string(),
  type: z.string(),
  position: z.object({ x: z.number(), y: z.number() }),
  data: z.object({
    label: z.string(),
    shape: z.string().optional(),
    color: z.string().optional(),
    icon: z.string().optional(),
    width: z.number().optional(),
    height: z.number().optional(),
  }),
  style: z.record(z.any()).optional(),
  width: z.number().optional(),
  height: z.number().optional(),
});

export const diagramEdgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
  sourceHandle: z.string().optional(),
  targetHandle: z.string().optional(),
  type: z.string().optional(),
  label: z.string().optional(),
  animated: z.boolean().optional(),
  style: z.record(z.any()).optional(),
  markerEnd: z.any().optional(),
});

export type DiagramNode = z.infer<typeof diagramNodeSchema>;
export type DiagramEdge = z.infer<typeof diagramEdgeSchema>;
