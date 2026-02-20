import {
  type User,
  type InsertUser,
  type Diagram,
  type InsertDiagram,
  type DiagramVersion,
  type InsertDiagramVersion,
  type AufgabenkritikProject,
  type InsertAufgabenkritikProject,
  type AufgabenkritikTask,
  type InsertAufgabenkritikTask,
  users,
  diagrams,
  diagramVersions,
  aufgabenkritikProjects,
  aufgabenkritikTasks,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getDiagram(id: number): Promise<Diagram | undefined>;
  getDiagramByShareToken(token: string): Promise<Diagram | undefined>;
  getAllDiagrams(): Promise<Diagram[]>;
  createDiagram(diagram: InsertDiagram): Promise<Diagram>;
  updateDiagram(id: number, data: Partial<InsertDiagram>): Promise<Diagram | undefined>;
  deleteDiagram(id: number): Promise<void>;
  createVersion(version: InsertDiagramVersion): Promise<DiagramVersion>;
  getVersions(diagramId: number): Promise<DiagramVersion[]>;
  getVersion(id: number): Promise<DiagramVersion | undefined>;
  getAllAufgabenkritikProjects(): Promise<AufgabenkritikProject[]>;
  getAufgabenkritikProject(id: number): Promise<AufgabenkritikProject | undefined>;
  createAufgabenkritikProject(project: InsertAufgabenkritikProject): Promise<AufgabenkritikProject>;
  updateAufgabenkritikProject(id: number, data: Partial<InsertAufgabenkritikProject>): Promise<AufgabenkritikProject | undefined>;
  deleteAufgabenkritikProject(id: number): Promise<void>;
  getAufgabenkritikTasks(projectId: number): Promise<AufgabenkritikTask[]>;
  getAufgabenkritikTask(id: number): Promise<AufgabenkritikTask | undefined>;
  createAufgabenkritikTask(task: InsertAufgabenkritikTask): Promise<AufgabenkritikTask>;
  updateAufgabenkritikTask(id: number, data: Partial<InsertAufgabenkritikTask>): Promise<AufgabenkritikTask | undefined>;
  deleteAufgabenkritikTask(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getDiagram(id: number): Promise<Diagram | undefined> {
    const [diagram] = await db.select().from(diagrams).where(eq(diagrams.id, id));
    return diagram || undefined;
  }

  async getDiagramByShareToken(token: string): Promise<Diagram | undefined> {
    const [diagram] = await db.select().from(diagrams).where(eq(diagrams.shareToken, token));
    return diagram || undefined;
  }

  async getAllDiagrams(): Promise<Diagram[]> {
    return db.select().from(diagrams).orderBy(desc(diagrams.updatedAt));
  }

  async createDiagram(diagram: InsertDiagram): Promise<Diagram> {
    const [created] = await db.insert(diagrams).values(diagram).returning();
    return created;
  }

  async updateDiagram(id: number, data: Partial<InsertDiagram>): Promise<Diagram | undefined> {
    const [updated] = await db
      .update(diagrams)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(diagrams.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteDiagram(id: number): Promise<void> {
    await db.delete(diagramVersions).where(eq(diagramVersions.diagramId, id));
    await db.delete(diagrams).where(eq(diagrams.id, id));
  }

  async createVersion(version: InsertDiagramVersion): Promise<DiagramVersion> {
    const [created] = await db.insert(diagramVersions).values(version).returning();
    return created;
  }

  async getVersions(diagramId: number): Promise<DiagramVersion[]> {
    return db
      .select()
      .from(diagramVersions)
      .where(eq(diagramVersions.diagramId, diagramId))
      .orderBy(desc(diagramVersions.createdAt));
  }

  async getVersion(id: number): Promise<DiagramVersion | undefined> {
    const [version] = await db.select().from(diagramVersions).where(eq(diagramVersions.id, id));
    return version || undefined;
  }

  async getAllAufgabenkritikProjects(): Promise<AufgabenkritikProject[]> {
    return db.select().from(aufgabenkritikProjects).orderBy(desc(aufgabenkritikProjects.updatedAt));
  }

  async getAufgabenkritikProject(id: number): Promise<AufgabenkritikProject | undefined> {
    const [project] = await db.select().from(aufgabenkritikProjects).where(eq(aufgabenkritikProjects.id, id));
    return project || undefined;
  }

  async createAufgabenkritikProject(project: InsertAufgabenkritikProject): Promise<AufgabenkritikProject> {
    const [created] = await db.insert(aufgabenkritikProjects).values(project).returning();
    return created;
  }

  async updateAufgabenkritikProject(id: number, data: Partial<InsertAufgabenkritikProject>): Promise<AufgabenkritikProject | undefined> {
    const [updated] = await db
      .update(aufgabenkritikProjects)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(aufgabenkritikProjects.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteAufgabenkritikProject(id: number): Promise<void> {
    await db.delete(aufgabenkritikTasks).where(eq(aufgabenkritikTasks.projectId, id));
    await db.delete(aufgabenkritikProjects).where(eq(aufgabenkritikProjects.id, id));
  }

  async getAufgabenkritikTasks(projectId: number): Promise<AufgabenkritikTask[]> {
    return db.select().from(aufgabenkritikTasks).where(eq(aufgabenkritikTasks.projectId, projectId)).orderBy(aufgabenkritikTasks.createdAt);
  }

  async getAufgabenkritikTask(id: number): Promise<AufgabenkritikTask | undefined> {
    const [task] = await db.select().from(aufgabenkritikTasks).where(eq(aufgabenkritikTasks.id, id));
    return task || undefined;
  }

  async createAufgabenkritikTask(task: InsertAufgabenkritikTask): Promise<AufgabenkritikTask> {
    const [created] = await db.insert(aufgabenkritikTasks).values(task).returning();
    return created;
  }

  async updateAufgabenkritikTask(id: number, data: Partial<InsertAufgabenkritikTask>): Promise<AufgabenkritikTask | undefined> {
    const [updated] = await db
      .update(aufgabenkritikTasks)
      .set(data)
      .where(eq(aufgabenkritikTasks.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteAufgabenkritikTask(id: number): Promise<void> {
    await db.delete(aufgabenkritikTasks).where(eq(aufgabenkritikTasks.id, id));
  }
}

export const storage = new DatabaseStorage();
