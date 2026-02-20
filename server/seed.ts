import { storage } from "./storage";
import { db } from "./db";
import { diagrams } from "@shared/schema";

export async function seedDatabase() {
  const existing = await storage.getAllDiagrams();
  if (existing.length > 0) return;

  const sampleDiagrams = [
    {
      title: "User Authentication Flow",
      description: "Standard user authentication process",
      diagramType: "flowchart",
      nodes: [
        { id: "n1", type: "custom", position: { x: 300, y: 0 }, data: { label: "Start", shape: "circle", color: "#10b981", width: 80, height: 80 } },
        { id: "n2", type: "custom", position: { x: 250, y: 140 }, data: { label: "Login Page", shape: "rounded", color: "#3b82f6", width: 160, height: 50 } },
        { id: "n3", type: "custom", position: { x: 250, y: 260 }, data: { label: "Valid Credentials?", shape: "diamond", color: "#f59e0b", width: 90, height: 90 } },
        { id: "n4", type: "custom", position: { x: 500, y: 260 }, data: { label: "Show Error", shape: "rounded", color: "#ef4444", width: 140, height: 50 } },
        { id: "n5", type: "custom", position: { x: 250, y: 420 }, data: { label: "Create Session", shape: "rounded", color: "#8b5cf6", width: 160, height: 50 } },
        { id: "n6", type: "custom", position: { x: 250, y: 540 }, data: { label: "Dashboard", shape: "rounded", color: "#06b6d4", width: 160, height: 50 } },
        { id: "n7", type: "custom", position: { x: 300, y: 660 }, data: { label: "End", shape: "circle", color: "#ef4444", width: 80, height: 80 } },
      ],
      edges: [
        { id: "e1-2", source: "n1", target: "n2", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "e2-3", source: "n2", target: "n3", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "e3-4", source: "n3", target: "n4", type: "smoothstep", label: "No", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "e4-2", source: "n4", target: "n2", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "e3-5", source: "n3", target: "n5", type: "smoothstep", label: "Yes", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "e5-6", source: "n5", target: "n6", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "e6-7", source: "n6", target: "n7", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      ],
    },
    {
      title: "API Sequence Flow",
      description: "Client-server API interaction sequence",
      diagramType: "sequence",
      nodes: [
        { id: "p1", type: "sequence", position: { x: 0, y: 0 }, data: { label: "Client", color: "#3b82f6", isActor: true, lifelineHeight: 350 } },
        { id: "p2", type: "sequence", position: { x: 220, y: 0 }, data: { label: "API Gateway", color: "#f97316", isActor: false, lifelineHeight: 350 } },
        { id: "p3", type: "sequence", position: { x: 440, y: 0 }, data: { label: "Auth Service", color: "#ef4444", isActor: false, lifelineHeight: 350 } },
        { id: "p4", type: "sequence", position: { x: 660, y: 0 }, data: { label: "Database", color: "#10b981", isActor: false, lifelineHeight: 350 } },
      ],
      edges: [
        { id: "s1", source: "p1", target: "p2", type: "smoothstep", label: "POST /login", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "s2", source: "p2", target: "p3", type: "smoothstep", label: "Validate token", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "s3", source: "p3", target: "p4", type: "smoothstep", label: "Query user", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "s4", source: "p4", target: "p3", type: "smoothstep", label: "User data", style: { strokeDasharray: "5,5" }, markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "s5", source: "p3", target: "p2", type: "smoothstep", label: "JWT token", style: { strokeDasharray: "5,5" }, markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "s6", source: "p2", target: "p1", type: "smoothstep", label: "200 OK + token", style: { strokeDasharray: "5,5" }, markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      ],
    },
    {
      title: "E-Commerce Database Schema",
      description: "Entity relationship diagram for e-commerce",
      diagramType: "er",
      nodes: [
        {
          id: "t1", type: "erTable", position: { x: 0, y: 0 },
          data: {
            label: "Users", color: "#3b82f6",
            fields: [
              { name: "id", type: "SERIAL", isPrimary: true, isForeign: false },
              { name: "email", type: "VARCHAR", isPrimary: false, isForeign: false },
              { name: "name", type: "VARCHAR", isPrimary: false, isForeign: false },
              { name: "password_hash", type: "TEXT", isPrimary: false, isForeign: false },
              { name: "created_at", type: "TIMESTAMP", isPrimary: false, isForeign: false },
            ],
          },
        },
        {
          id: "t2", type: "erTable", position: { x: 300, y: 0 },
          data: {
            label: "Products", color: "#10b981",
            fields: [
              { name: "id", type: "SERIAL", isPrimary: true, isForeign: false },
              { name: "name", type: "VARCHAR", isPrimary: false, isForeign: false },
              { name: "price", type: "DECIMAL", isPrimary: false, isForeign: false },
              { name: "category_id", type: "INT", isPrimary: false, isForeign: true },
              { name: "stock", type: "INT", isPrimary: false, isForeign: false },
            ],
          },
        },
        {
          id: "t3", type: "erTable", position: { x: 600, y: 0 },
          data: {
            label: "Categories", color: "#f59e0b",
            fields: [
              { name: "id", type: "SERIAL", isPrimary: true, isForeign: false },
              { name: "name", type: "VARCHAR", isPrimary: false, isForeign: false },
              { name: "parent_id", type: "INT", isPrimary: false, isForeign: true },
            ],
          },
        },
        {
          id: "t4", type: "erTable", position: { x: 150, y: 280 },
          data: {
            label: "Orders", color: "#8b5cf6",
            fields: [
              { name: "id", type: "SERIAL", isPrimary: true, isForeign: false },
              { name: "user_id", type: "INT", isPrimary: false, isForeign: true },
              { name: "total", type: "DECIMAL", isPrimary: false, isForeign: false },
              { name: "status", type: "VARCHAR", isPrimary: false, isForeign: false },
              { name: "created_at", type: "TIMESTAMP", isPrimary: false, isForeign: false },
            ],
          },
        },
        {
          id: "t5", type: "erTable", position: { x: 450, y: 280 },
          data: {
            label: "Order Items", color: "#ec4899",
            fields: [
              { name: "id", type: "SERIAL", isPrimary: true, isForeign: false },
              { name: "order_id", type: "INT", isPrimary: false, isForeign: true },
              { name: "product_id", type: "INT", isPrimary: false, isForeign: true },
              { name: "quantity", type: "INT", isPrimary: false, isForeign: false },
              { name: "price", type: "DECIMAL", isPrimary: false, isForeign: false },
            ],
          },
        },
      ],
      edges: [
        { id: "er1", source: "t1", target: "t4", type: "smoothstep", label: "1:N", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "er2", source: "t2", target: "t3", type: "smoothstep", label: "N:1", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "er3", source: "t4", target: "t5", type: "smoothstep", label: "1:N", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "er4", source: "t5", target: "t2", type: "smoothstep", label: "N:1", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      ],
    },
    {
      title: "Corporate Network",
      description: "Enterprise network topology",
      diagramType: "network",
      nodes: [
        { id: "n1", type: "network", position: { x: 300, y: 0 }, data: { label: "Internet", color: "#3b82f6", deviceType: "cloud" } },
        { id: "n2", type: "network", position: { x: 300, y: 150 }, data: { label: "Firewall", color: "#ef4444", deviceType: "firewall" } },
        { id: "n3", type: "network", position: { x: 300, y: 300 }, data: { label: "Core Router", color: "#f97316", deviceType: "router" } },
        { id: "n4", type: "network", position: { x: 100, y: 450 }, data: { label: "Web Server 1", color: "#10b981", deviceType: "server" } },
        { id: "n5", type: "network", position: { x: 300, y: 450 }, data: { label: "Web Server 2", color: "#10b981", deviceType: "server" } },
        { id: "n6", type: "network", position: { x: 500, y: 450 }, data: { label: "App Server", color: "#8b5cf6", deviceType: "server" } },
        { id: "n7", type: "network", position: { x: 300, y: 600 }, data: { label: "PostgreSQL", color: "#06b6d4", deviceType: "database" } },
        { id: "n8", type: "network", position: { x: 0, y: 300 }, data: { label: "Office PCs", color: "#6b7280", deviceType: "client" } },
      ],
      edges: [
        { id: "ne1", source: "n1", target: "n2", type: "smoothstep", label: "HTTPS", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "ne2", source: "n2", target: "n3", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "ne3", source: "n3", target: "n4", type: "smoothstep", animated: true, markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "ne4", source: "n3", target: "n5", type: "smoothstep", animated: true, markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "ne5", source: "n3", target: "n6", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "ne6", source: "n4", target: "n7", type: "smoothstep", label: "TCP/5432", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "ne7", source: "n5", target: "n7", type: "smoothstep", label: "TCP/5432", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "ne8", source: "n6", target: "n7", type: "smoothstep", label: "TCP/5432", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "ne9", source: "n8", target: "n3", type: "smoothstep", label: "LAN", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      ],
    },
    {
      title: "Project Planning Mind Map",
      description: "Mind map for project planning",
      diagramType: "mindmap",
      nodes: [
        { id: "m0", type: "mindmap", position: { x: 350, y: 250 }, data: { label: "Product Launch", color: "#8b5cf6", level: 0 } },
        { id: "m1", type: "mindmap", position: { x: 100, y: 100 }, data: { label: "Marketing", color: "#ef4444", level: 1 } },
        { id: "m2", type: "mindmap", position: { x: 600, y: 100 }, data: { label: "Development", color: "#3b82f6", level: 1 } },
        { id: "m3", type: "mindmap", position: { x: 100, y: 400 }, data: { label: "Design", color: "#10b981", level: 1 } },
        { id: "m4", type: "mindmap", position: { x: 600, y: 400 }, data: { label: "Operations", color: "#f97316", level: 1 } },
        { id: "m5", type: "mindmap", position: { x: -50, y: 30 }, data: { label: "Social Media", color: "#ef4444", level: 2 } },
        { id: "m6", type: "mindmap", position: { x: -50, y: 160 }, data: { label: "Content", color: "#ef4444", level: 2 } },
        { id: "m7", type: "mindmap", position: { x: 750, y: 30 }, data: { label: "Frontend", color: "#3b82f6", level: 2 } },
        { id: "m8", type: "mindmap", position: { x: 750, y: 160 }, data: { label: "Backend", color: "#3b82f6", level: 2 } },
        { id: "m9", type: "mindmap", position: { x: -50, y: 340 }, data: { label: "UI/UX", color: "#10b981", level: 2 } },
        { id: "m10", type: "mindmap", position: { x: -50, y: 460 }, data: { label: "Branding", color: "#10b981", level: 2 } },
        { id: "m11", type: "mindmap", position: { x: 750, y: 340 }, data: { label: "DevOps", color: "#f97316", level: 2 } },
        { id: "m12", type: "mindmap", position: { x: 750, y: 460 }, data: { label: "Support", color: "#f97316", level: 2 } },
      ],
      edges: [
        { id: "me1", source: "m0", target: "m1", type: "default" },
        { id: "me2", source: "m0", target: "m2", type: "default" },
        { id: "me3", source: "m0", target: "m3", type: "default" },
        { id: "me4", source: "m0", target: "m4", type: "default" },
        { id: "me5", source: "m1", target: "m5", type: "default" },
        { id: "me6", source: "m1", target: "m6", type: "default" },
        { id: "me7", source: "m2", target: "m7", type: "default" },
        { id: "me8", source: "m2", target: "m8", type: "default" },
        { id: "me9", source: "m3", target: "m9", type: "default" },
        { id: "me10", source: "m3", target: "m10", type: "default" },
        { id: "me11", source: "m4", target: "m11", type: "default" },
        { id: "me12", source: "m4", target: "m12", type: "default" },
      ],
    },
    {
      title: "Microservices Architecture",
      description: "Cloud-native microservices system",
      diagramType: "architecture",
      nodes: [
        { id: "g1", type: "group", position: { x: 50, y: 60 }, data: { label: "Cloud VPC", color: "#3b82f6", width: 480, height: 200 } },
        { id: "g2", type: "group", position: { x: 50, y: 320 }, data: { label: "Data Layer", color: "#10b981", width: 480, height: 150 } },
        { id: "a1", type: "custom", position: { x: 230, y: -30 }, data: { label: "Load Balancer", shape: "rounded", color: "#f97316", width: 160, height: 45 } },
        { id: "a2", type: "custom", position: { x: 80, y: 100 }, data: { label: "Auth Service", shape: "rectangle", color: "#ef4444", width: 140, height: 45 } },
        { id: "a3", type: "custom", position: { x: 250, y: 100 }, data: { label: "User Service", shape: "rectangle", color: "#3b82f6", width: 140, height: 45 } },
        { id: "a4", type: "custom", position: { x: 80, y: 180 }, data: { label: "Order Service", shape: "rectangle", color: "#10b981", width: 140, height: 45 } },
        { id: "a5", type: "custom", position: { x: 250, y: 180 }, data: { label: "Payment Service", shape: "rectangle", color: "#8b5cf6", width: 140, height: 45 } },
        { id: "a6", type: "custom", position: { x: 80, y: 360 }, data: { label: "PostgreSQL", shape: "cylinder", color: "#06b6d4", width: 130, height: 50 } },
        { id: "a7", type: "custom", position: { x: 250, y: 360 }, data: { label: "Redis Cache", shape: "cylinder", color: "#ef4444", width: 130, height: 50 } },
        { id: "a8", type: "custom", position: { x: 420, y: 180 }, data: { label: "Message Queue", shape: "hexagon", color: "#f59e0b", width: 140, height: 50 } },
      ],
      edges: [
        { id: "ae1", source: "a1", target: "a2", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "ae2", source: "a1", target: "a3", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "ae3", source: "a2", target: "a4", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "ae4", source: "a3", target: "a5", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "ae5", source: "a4", target: "a6", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "ae6", source: "a5", target: "a7", type: "smoothstep", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "ae7", source: "a4", target: "a8", type: "smoothstep", label: "Events", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
        { id: "ae8", source: "a5", target: "a8", type: "smoothstep", label: "Events", markerEnd: { type: "arrowclosed", width: 16, height: 16 } },
      ],
    },
  ];

  for (const diagram of sampleDiagrams) {
    await storage.createDiagram(diagram as any);
  }

  console.log("Seeded database with sample diagrams");
}
