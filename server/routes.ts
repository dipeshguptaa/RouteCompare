import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { storage } from "./storage";
import { insertRouteFileSchema, comparisonResultSchema } from "@shared/schema";
import { RubyRouteParser, compareRoutes } from "./services/route-parser";

const upload = multer({ 
  storage: multer.memoryStorage(),
  fileFilter: (req, file, cb) => {
    if (file.originalname.endsWith('.rb')) {
      cb(null, true);
    } else {
      cb(new Error('Only .rb files are allowed'));
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Upload route file
  app.post("/api/upload", upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const { platform } = req.body;
      if (!platform || platform.trim() === '') {
        return res.status(400).json({ message: "Platform name is required" });
      }

      const content = req.file.buffer.toString('utf-8');
      
      const fileData = insertRouteFileSchema.parse({
        name: req.file.originalname,
        content,
        platform,
      });

      const savedFile = await storage.createRouteFile(fileData);
      res.json(savedFile);
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({ message: "Failed to upload file" });
    }
  });

  // Compare routes
  app.post("/api/compare", async (req, res) => {
    try {
      const { projectAFileId, projectBFileId } = req.body;

      if (!projectAFileId || !projectBFileId) {
        return res.status(400).json({ message: "Both file IDs are required" });
      }

      const projectAFile = await storage.getRouteFile(projectAFileId);
      const projectBFile = await storage.getRouteFile(projectBFileId);

      if (!projectAFile || !projectBFile) {
        return res.status(404).json({ message: "One or both files not found" });
      }

      // Parse routes from both files
      const projectARoutes = RubyRouteParser.parseRoutesFile(projectAFile.content);
      const projectBRoutes = RubyRouteParser.parseRoutesFile(projectBFile.content);

      // Compare routes
      const comparisonResult = compareRoutes(projectARoutes, projectBRoutes, projectAFile.platform, projectBFile.platform);

      // Save comparison result
      const savedComparison = await storage.createRouteComparison({
        projectAFileId,
        projectBFileId,
        projectAName: projectAFile.platform,
        projectBName: projectBFile.platform,
        comparisonData: comparisonResult,
      });

      res.json({
        id: savedComparison.id,
        ...comparisonResult,
      });
    } catch (error) {
      console.error('Comparison error:', error);
      res.status(500).json({ message: "Failed to compare routes" });
    }
  });

  // Get comparison result
  app.get("/api/comparison/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const comparison = await storage.getRouteComparison(id);

      if (!comparison) {
        return res.status(404).json({ message: "Comparison not found" });
      }

      res.json({
        id: comparison.id,
        ...(comparison.comparisonData as object),
      });
    } catch (error) {
      console.error('Get comparison error:', error);
      res.status(500).json({ message: "Failed to get comparison" });
    }
  });

  // Get latest comparison
  app.get("/api/comparison", async (req, res) => {
    try {
      const comparison = await storage.getLatestComparison();

      if (!comparison) {
        return res.status(404).json({ message: "No comparisons found" });
      }

      res.json({
        id: comparison.id,
        ...(comparison.comparisonData as object),
      });
    } catch (error) {
      console.error('Get latest comparison error:', error);
      res.status(500).json({ message: "Failed to get latest comparison" });
    }
  });

  // Export comparison as CSV
  app.get("/api/export/csv/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const comparison = await storage.getRouteComparison(id);

      if (!comparison) {
        return res.status(404).json({ message: "Comparison not found" });
      }

      const data = comparison.comparisonData as any;
      let csv = 'Status,Method,Path,Controller,Action,Helper,Type\n';

      // Add common routes
      data.commonRoutes.forEach((route: any) => {
        csv += `"✅ Both","${route.method}","${route.path}","${route.controller}","${route.action}","${route.helper || ''}","${route.type}"\n`;
      });

      // Add Project A-only routes
      data.projectAOnlyRoutes.forEach((route: any) => {
        csv += `"🚫 ${data.projectAName} Only","${route.method}","${route.path}","${route.controller}","${route.action}","${route.helper || ''}","${route.type}"\n`;
      });

      // Add Project B-only routes
      data.projectBOnlyRoutes.forEach((route: any) => {
        csv += `"🚫 ${data.projectBName} Only","${route.method}","${route.path}","${route.controller}","${route.action}","${route.helper || ''}","${route.type}"\n`;
      });

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="routes-comparison-${id}.csv"`);
      res.send(csv);
    } catch (error) {
      console.error('Export CSV error:', error);
      res.status(500).json({ message: "Failed to export CSV" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
