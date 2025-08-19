import { sql } from "drizzle-orm";
import { pgTable, text, varchar, json, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const routeFiles = pgTable("route_files", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  content: text("content").notNull(),
  platform: text("platform").notNull(), // 'desidime' or 'pepper'
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
});

export const routeComparisons = pgTable("route_comparisons", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  desidimeFileId: varchar("desidime_file_id").references(() => routeFiles.id),
  pepperFileId: varchar("pepper_file_id").references(() => routeFiles.id),
  comparisonData: json("comparison_data").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertRouteFileSchema = createInsertSchema(routeFiles).omit({
  id: true,
  uploadedAt: true,
});

export const insertRouteComparisonSchema = createInsertSchema(routeComparisons).omit({
  id: true,
  createdAt: true,
});

export type InsertRouteFile = z.infer<typeof insertRouteFileSchema>;
export type RouteFile = typeof routeFiles.$inferSelect;
export type InsertRouteComparison = z.infer<typeof insertRouteComparisonSchema>;
export type RouteComparison = typeof routeComparisons.$inferSelect;

// Route analysis types
export const routeAnalysisSchema = z.object({
  method: z.string(),
  path: z.string(),
  controller: z.string(),
  action: z.string(),
  helper: z.string().optional(),
  params: z.array(z.string()).optional(),
  constraints: z.record(z.any()).optional(),
  type: z.enum(['resource', 'custom', 'namespace', 'member', 'collection']),
});

export const comparisonResultSchema = z.object({
  commonRoutes: z.array(routeAnalysisSchema),
  desidimeOnlyRoutes: z.array(routeAnalysisSchema),
  pepperOnlyRoutes: z.array(routeAnalysisSchema),
  stats: z.object({
    totalRoutes: z.number(),
    commonRoutes: z.number(),
    desidimeOnly: z.number(),
    pepperOnly: z.number(),
  }),
});

export type RouteAnalysis = z.infer<typeof routeAnalysisSchema>;
export type ComparisonResult = z.infer<typeof comparisonResultSchema>;
