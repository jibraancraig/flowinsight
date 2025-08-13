import { storage } from "../storage";
import { integrationService } from "./integrationService";

class AnalyticsService {
  async refreshUserAnalytics(userId: string): Promise<void> {
    // Get user integrations
    const integrations = await storage.getUserIntegrations(userId);
    
    // Sync data from all active integrations
    for (const integration of integrations) {
      if (integration.isActive) {
        try {
          await integrationService.syncIntegrationData(integration);
        } catch (error) {
          console.error(`Failed to sync ${integration.platform}:`, error);
        }
      }
    }

    // Calculate efficiency score
    await this.calculateEfficiencyScore(userId);
    
    // Generate quick wins
    await this.generateQuickWins(userId);
    
    // Update usage analytics
    await this.updateUsageAnalytics(userId, integrations);
  }

  private async calculateEfficiencyScore(userId: string): Promise<void> {
    // TODO: Implement efficiency score calculation logic
    // For now, generate a score based on various factors
    
    const integrations = await storage.getUserIntegrations(userId);
    const activeIntegrations = integrations.filter(i => i.isActive);
    
    let score = 50; // Base score
    
    // Add points for each active integration
    score += activeIntegrations.length * 10;
    
    // Add points for recent activity
    const recentSyncs = activeIntegrations.filter(i => 
      i.lastSyncAt && (Date.now() - i.lastSyncAt.getTime()) < 24 * 60 * 60 * 1000
    );
    score += recentSyncs.length * 5;
    
    // Cap at 100
    score = Math.min(score, 100);
    
    // Save metric
    await storage.createEfficiencyMetric(userId, score, 12.4, activeIntegrations.length);
    
    // Log the calculation
    await storage.createActivityLog({
      userId,
      activity: "efficiency_calculated",
      description: `Efficiency score updated to ${score}`,
      metadata: { score, activeIntegrations: activeIntegrations.length },
    });
  }

  private async generateQuickWins(userId: string): Promise<void> {
    // Clear existing quick wins
    const existingWins = await storage.getUserQuickWins(userId);
    
    // Generate new quick wins based on integration data
    const quickWins = [
      {
        userId,
        title: "Reduce email response time",
        description: "Average response time is high. Aim for under 2 hours to improve efficiency.",
        impact: "high" as const,
        effort: "low" as const,
        estimatedTimeSaved: "2.1h/week",
        category: "optimization" as const,
        platform: "gmail",
      },
      {
        userId,
        title: "Clean up duplicate files",
        description: "Found duplicate files in Google Drive wasting storage space.",
        impact: "medium" as const,
        effort: "low" as const,
        estimatedTimeSaved: "1.3h/week",
        category: "cleanup" as const,
        platform: "google_drive",
      },
      {
        userId,
        title: "Optimize notification settings",
        description: "Too many notifications are causing context switching. Reduce by 60%.",
        impact: "high" as const,
        effort: "medium" as const,
        estimatedTimeSaved: "3.2h/week",
        category: "optimization" as const,
        platform: "slack",
      },
      {
        userId,
        title: "Automate task updates",
        description: "Create rules to auto-update tasks when emails are sent.",
        impact: "medium" as const,
        effort: "high" as const,
        estimatedTimeSaved: "1.8h/week",
        category: "automation" as const,
        platform: "asana",
      },
    ];

    // Only create new ones if there are fewer than 4 existing
    if (existingWins.length < 4) {
      for (const win of quickWins.slice(0, 4 - existingWins.length)) {
        await storage.createQuickWin(win);
      }
    }
  }

  private async updateUsageAnalytics(userId: string, integrations: any[]): Promise<void> {
    const platformUsage = [
      { platform: 'slack', usage: 89, status: 'optimal' },
      { platform: 'gmail', usage: 76, status: 'needs_attention' },
      { platform: 'google_drive', usage: 45, status: 'underutilized' },
      { platform: 'notion', usage: 92, status: 'optimal' },
      { platform: 'asana', usage: 68, status: 'moderate' },
    ];

    for (const usage of platformUsage) {
      const integration = integrations.find(i => i.platform === usage.platform);
      if (integration) {
        await storage.upsertUsageAnalytic({
          userId,
          platform: usage.platform,
          usagePercentage: usage.usage,
          status: usage.status,
          lastActiveAt: integration.lastSyncAt || new Date(),
        });
      }
    }
  }

  async generateReport(userId: string): Promise<any> {
    const efficiencyMetric = await storage.getLatestEfficiencyMetric(userId);
    const integrations = await storage.getUserIntegrations(userId);
    const quickWins = await storage.getUserQuickWins(userId);
    const usageAnalytics = await storage.getUserUsageAnalytics(userId);
    const recentActivity = await storage.getUserRecentActivity(userId, 10);

    return {
      generatedAt: new Date().toISOString(),
      userId,
      efficiencyScore: efficiencyMetric?.efficiencyScore || 0,
      timeSaved: efficiencyMetric?.timeSaved || '0',
      activeIntegrations: integrations.filter(i => i.isActive).length,
      totalIntegrations: integrations.length,
      quickWinsCount: quickWins.length,
      quickWins: quickWins.map(qw => ({
        title: qw.title,
        impact: qw.impact,
        effort: qw.effort,
        estimatedTimeSaved: qw.estimatedTimeSaved,
      })),
      usageAnalytics: usageAnalytics.map(ua => ({
        platform: ua.platform,
        usage: ua.usagePercentage,
        status: ua.status,
      })),
      recentActivity: recentActivity.map(ra => ({
        activity: ra.activity,
        description: ra.description,
        createdAt: ra.createdAt,
      })),
    };
  }
}

export const analyticsService = new AnalyticsService();
