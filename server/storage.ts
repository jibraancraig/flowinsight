import {
  users,
  integrations,
  efficiencyMetrics,
  quickWins,
  usageAnalytics,
  activityLogs,
  type User,
  type UpsertUser,
  type Integration,
  type InsertIntegration,
  type EfficiencyMetric,
  type QuickWin,
  type InsertQuickWin,
  type UsageAnalytic,
  type InsertUsageAnalytic,
  type ActivityLog,
  type InsertActivityLog,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Integration operations
  createIntegration(integration: InsertIntegration): Promise<Integration>;
  getUserIntegrations(userId: string): Promise<Integration[]>;
  updateIntegration(id: string, updates: Partial<InsertIntegration>): Promise<Integration>;
  deleteIntegration(id: string): Promise<void>;
  
  // Efficiency metrics
  getLatestEfficiencyMetric(userId: string): Promise<EfficiencyMetric | undefined>;
  createEfficiencyMetric(userId: string, score: number, timeSaved: number, activeTools: number): Promise<EfficiencyMetric>;
  
  // Quick wins
  getUserQuickWins(userId: string): Promise<QuickWin[]>;
  createQuickWin(quickWin: InsertQuickWin): Promise<QuickWin>;
  completeQuickWin(id: string): Promise<QuickWin>;
  
  // Usage analytics
  getUserUsageAnalytics(userId: string): Promise<UsageAnalytic[]>;
  upsertUsageAnalytic(analytic: InsertUsageAnalytic): Promise<UsageAnalytic>;
  
  // Activity logs
  getUserRecentActivity(userId: string, limit?: number): Promise<ActivityLog[]>;
  createActivityLog(log: InsertActivityLog): Promise<ActivityLog>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Integration operations
  async createIntegration(integration: InsertIntegration): Promise<Integration> {
    const [result] = await db.insert(integrations).values(integration).returning();
    return result;
  }

  async getUserIntegrations(userId: string): Promise<Integration[]> {
    return await db.select().from(integrations)
      .where(eq(integrations.userId, userId))
      .orderBy(desc(integrations.createdAt));
  }

  async updateIntegration(id: string, updates: Partial<InsertIntegration>): Promise<Integration> {
    const [result] = await db
      .update(integrations)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(integrations.id, id))
      .returning();
    return result;
  }

  async deleteIntegration(id: string): Promise<void> {
    await db.delete(integrations).where(eq(integrations.id, id));
  }

  // Efficiency metrics
  async getLatestEfficiencyMetric(userId: string): Promise<EfficiencyMetric | undefined> {
    const [metric] = await db.select().from(efficiencyMetrics)
      .where(eq(efficiencyMetrics.userId, userId))
      .orderBy(desc(efficiencyMetrics.calculatedAt))
      .limit(1);
    return metric;
  }

  async createEfficiencyMetric(userId: string, score: number, timeSaved: number, activeTools: number): Promise<EfficiencyMetric> {
    const [result] = await db.insert(efficiencyMetrics).values({
      userId,
      efficiencyScore: score,
      timeSaved: timeSaved.toString(),
      activeTools,
    }).returning();
    return result;
  }

  // Quick wins
  async getUserQuickWins(userId: string): Promise<QuickWin[]> {
    return await db.select().from(quickWins)
      .where(and(eq(quickWins.userId, userId), eq(quickWins.isCompleted, false)))
      .orderBy(desc(quickWins.createdAt));
  }

  async createQuickWin(quickWin: InsertQuickWin): Promise<QuickWin> {
    const [result] = await db.insert(quickWins).values(quickWin).returning();
    return result;
  }

  async completeQuickWin(id: string): Promise<QuickWin> {
    const [result] = await db
      .update(quickWins)
      .set({ isCompleted: true })
      .where(eq(quickWins.id, id))
      .returning();
    return result;
  }

  // Usage analytics
  async getUserUsageAnalytics(userId: string): Promise<UsageAnalytic[]> {
    return await db.select().from(usageAnalytics)
      .where(eq(usageAnalytics.userId, userId))
      .orderBy(desc(usageAnalytics.recordedAt));
  }

  async upsertUsageAnalytic(analytic: InsertUsageAnalytic): Promise<UsageAnalytic> {
    const [result] = await db
      .insert(usageAnalytics)
      .values(analytic)
      .onConflictDoUpdate({
        target: [usageAnalytics.userId, usageAnalytics.platform],
        set: {
          ...analytic,
          recordedAt: new Date(),
        },
      })
      .returning();
    return result;
  }

  // Activity logs
  async getUserRecentActivity(userId: string, limit = 10): Promise<ActivityLog[]> {
    return await db.select().from(activityLogs)
      .where(eq(activityLogs.userId, userId))
      .orderBy(desc(activityLogs.createdAt))
      .limit(limit);
  }

  async createActivityLog(log: InsertActivityLog): Promise<ActivityLog> {
    const [result] = await db.insert(activityLogs).values(log).returning();
    return result;
  }
}

export const storage = new DatabaseStorage();
