import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertScanSchema } from "@shared/schema";
import { scanWebsite } from "./services/website-scanner";
import { analyzeWithAI } from "./services/deepseek-ai";

export async function registerRoutes(app: Express): Promise<Server> {
  // Create a new scan
  app.post("/api/scans", async (req, res) => {
    try {
      const validatedData = insertScanSchema.parse(req.body);
      const scan = await storage.createScan(validatedData);
      
      // Start scanning in background
      scanWebsite(scan.id, scan.url);
      
      res.json(scan);
    } catch (error) {
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  // Get scan by ID
  app.get("/api/scans/:id", async (req, res) => {
    try {
      const scan = await storage.getScan(req.params.id);
      if (!scan) {
        return res.status(404).json({ error: "Scan not found" });
      }
      
      const issues = await storage.getIssuesByScanId(scan.id);
      res.json({ ...scan, issues });
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get recent scans
  app.get("/api/scans", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const scans = await storage.getRecentScans(limit);
      res.json(scans);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get issues for a scan
  app.get("/api/scans/:id/issues", async (req, res) => {
    try {
      const issues = await storage.getIssuesByScanId(req.params.id);
      res.json(issues);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
