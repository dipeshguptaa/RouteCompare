import { type RouteFile, type InsertRouteFile, type RouteComparison, type InsertRouteComparison } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Route files
  createRouteFile(file: InsertRouteFile): Promise<RouteFile>;
  getRouteFile(id: string): Promise<RouteFile | undefined>;
  getRouteFilesByPlatform(platform: string): Promise<RouteFile[]>;
  
  // Route comparisons
  createRouteComparison(comparison: InsertRouteComparison): Promise<RouteComparison>;
  getRouteComparison(id: string): Promise<RouteComparison | undefined>;
  getLatestComparison(): Promise<RouteComparison | undefined>;
}

export class MemStorage implements IStorage {
  private routeFiles: Map<string, RouteFile>;
  private routeComparisons: Map<string, RouteComparison>;

  constructor() {
    this.routeFiles = new Map();
    this.routeComparisons = new Map();
  }

  async createRouteFile(insertFile: InsertRouteFile): Promise<RouteFile> {
    const id = randomUUID();
    const file: RouteFile = {
      ...insertFile,
      id,
      uploadedAt: new Date(),
    };
    this.routeFiles.set(id, file);
    return file;
  }

  async getRouteFile(id: string): Promise<RouteFile | undefined> {
    return this.routeFiles.get(id);
  }

  async getRouteFilesByPlatform(platform: string): Promise<RouteFile[]> {
    return Array.from(this.routeFiles.values()).filter(
      (file) => file.platform === platform
    );
  }

  async createRouteComparison(insertComparison: InsertRouteComparison): Promise<RouteComparison> {
    const id = randomUUID();
    const comparison: RouteComparison = {
      id,
      projectAFileId: insertComparison.projectAFileId || null,
      projectBFileId: insertComparison.projectBFileId || null,
      projectAName: insertComparison.projectAName,
      projectBName: insertComparison.projectBName,
      comparisonData: insertComparison.comparisonData,
      createdAt: new Date(),
    };
    this.routeComparisons.set(id, comparison);
    return comparison;
  }

  async getRouteComparison(id: string): Promise<RouteComparison | undefined> {
    return this.routeComparisons.get(id);
  }

  async getLatestComparison(): Promise<RouteComparison | undefined> {
    const comparisons = Array.from(this.routeComparisons.values());
    if (comparisons.length === 0) return undefined;
    
    return comparisons.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0];
  }
}

export const storage = new MemStorage();
