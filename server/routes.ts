import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { integrationService } from "./services/integrationService";
import { analyticsService } from "./services/analyticsService";
import { insertIntegrationSchema, insertQuickWinSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Dashboard data endpoint
  app.get('/api/dashboard', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Get efficiency metric
      const efficiencyMetric = await storage.getLatestEfficiencyMetric(userId);
      
      // Get integrations
      const integrations = await storage.getUserIntegrations(userId);
      
      // Get quick wins
      const quickWins = await storage.getUserQuickWins(userId);
      
      // Get usage analytics
      const usageAnalytics = await storage.getUserUsageAnalytics(userId);
      
      // Get recent activity
      const recentActivity = await storage.getUserRecentActivity(userId, 5);
      
      res.json({
        efficiencyMetric,
        integrations,
        quickWins: quickWins.slice(0, 4), // Limit to 4 for dashboard
        usageAnalytics,
        recentActivity,
      });
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      res.status(500).json({ message: "Failed to fetch dashboard data" });
    }
  });

  // Integration management
  app.get('/api/integrations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const integrations = await storage.getUserIntegrations(userId);
      res.json(integrations);
    } catch (error) {
      console.error("Error fetching integrations:", error);
      res.status(500).json({ message: "Failed to fetch integrations" });
    }
  });

  app.post('/api/integrations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const integrationData = insertIntegrationSchema.parse({
        ...req.body,
        userId,
      });
      
      const integration = await storage.createIntegration(integrationData);
      
      // Initialize the integration
      await integrationService.initializeIntegration(integration);
      
      res.json(integration);
    } catch (error) {
      console.error("Error creating integration:", error);
      res.status(500).json({ message: "Failed to create integration" });
    }
  });

  app.delete('/api/integrations/:id', isAuthenticated, async (req: any, res) => {
    try {
      await storage.deleteIntegration(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting integration:", error);
      res.status(500).json({ message: "Failed to delete integration" });
    }
  });

  // OAuth callback handlers
  app.get('/api/oauth/:platform/callback', isAuthenticated, async (req: any, res) => {
    try {
      const { platform } = req.params;
      const { code } = req.query;
      const userId = req.user.claims.sub;
      
      const integration = await integrationService.handleOAuthCallback(platform, code as string, userId);
      
      res.redirect(`/?integration=${platform}&status=success`);
    } catch (error) {
      console.error("OAuth callback error:", error);
      res.redirect(`/?integration=${req.params.platform}&status=error`);
    }
  });

  // Quick wins
  app.post('/api/quick-wins/:id/complete', isAuthenticated, async (req: any, res) => {
    try {
      const quickWin = await storage.completeQuickWin(req.params.id);
      
      // Log the completion
      await storage.createActivityLog({
        userId: req.user.claims.sub,
        activity: "quick_win_completed",
        description: `Completed quick win: ${quickWin.title}`,
        metadata: { quickWinId: quickWin.id },
      });
      
      res.json(quickWin);
    } catch (error) {
      console.error("Error completing quick win:", error);
      res.status(500).json({ message: "Failed to complete quick win" });
    }
  });

  // Analytics refresh
  app.post('/api/analytics/refresh', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await analyticsService.refreshUserAnalytics(userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error refreshing analytics:", error);
      res.status(500).json({ message: "Failed to refresh analytics" });
    }
  });

  // Export report
  app.get('/api/export/report', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const format = req.query.format || 'json';
      
      const reportData = await analyticsService.generateReport(userId);
      
      if (format === 'json') {
        res.json(reportData);
      } else {
        // TODO: Implement PDF export
        res.status(501).json({ message: "PDF export not yet implemented" });
      }
    } catch (error) {
      console.error("Error exporting report:", error);
      res.status(500).json({ message: "Failed to export report" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
