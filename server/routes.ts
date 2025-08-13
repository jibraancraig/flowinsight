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

  // Auth routes (skip auth for demo)
  app.get('/api/auth/user', async (req: any, res) => {
    try {
      // Mock user for demo
      const mockUser = {
        id: "demo-user-123",
        email: "demo@example.com",
        firstName: "Demo",
        lastName: "User",
        profileImageUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&h=150",
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      res.json(mockUser);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Dashboard data endpoint (skip auth for demo)
  app.get('/api/dashboard', async (req: any, res) => {
    try {
      const userId = "demo-user-123"; // Mock user ID for demo
      
      // Mock data for demo
      const mockDashboardData = {
        efficiencyMetric: {
          id: "metric-1",
          userId: userId,
          efficiencyScore: 78,
          timeSaved: "12.4",
          activeTools: 4,
          calculatedAt: new Date(),
        },
        integrations: [
          {
            id: "int-1",
            userId: userId,
            platform: "slack",
            isActive: true,
            lastSyncAt: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
            createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
            updatedAt: new Date(),
          },
          {
            id: "int-2",
            userId: userId,
            platform: "gmail",
            isActive: true,
            lastSyncAt: new Date(Date.now() - 15 * 60 * 1000), // 15 minutes ago
            createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
            updatedAt: new Date(),
          },
          {
            id: "int-3",
            userId: userId,
            platform: "google_drive",
            isActive: true,
            lastSyncAt: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
            createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
            updatedAt: new Date(),
          },
          {
            id: "int-4",
            userId: userId,
            platform: "notion",
            isActive: false,
            lastSyncAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
            createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
            updatedAt: new Date(),
          },
        ],
        quickWins: [
          {
            id: "qw-1",
            userId: userId,
            title: "Reduce email response time",
            description: "Average response time is 4.2 hours. Aim for under 2 hours to improve efficiency.",
            impact: "high",
            effort: "low",
            estimatedTimeSaved: "2.1h/week",
            category: "optimization",
            platform: "gmail",
            isCompleted: false,
            createdAt: new Date(),
          },
          {
            id: "qw-2",
            userId: userId,
            title: "Clean up duplicate files",
            description: "Found 23 duplicate files in Google Drive wasting 1.2GB of storage space.",
            impact: "medium",
            effort: "low",
            estimatedTimeSaved: "1.3h/week",
            category: "cleanup",
            platform: "google_drive",
            isCompleted: false,
            createdAt: new Date(),
          },
          {
            id: "qw-3",
            userId: userId,
            title: "Optimize notification settings",
            description: "Receiving 147 notifications daily causing context switching. Reduce by 60%.",
            impact: "high",
            effort: "medium",
            estimatedTimeSaved: "3.2h/week",
            category: "optimization",
            platform: "slack",
            isCompleted: false,
            createdAt: new Date(),
          },
        ],
        usageAnalytics: [
          {
            id: "ua-1",
            userId: userId,
            platform: "slack",
            usagePercentage: 89,
            status: "optimal",
            lastActiveAt: new Date(Date.now() - 5 * 60 * 1000),
            recordedAt: new Date(),
          },
          {
            id: "ua-2",
            userId: userId,
            platform: "gmail",
            usagePercentage: 76,
            status: "needs_attention",
            lastActiveAt: new Date(Date.now() - 15 * 60 * 1000),
            recordedAt: new Date(),
          },
          {
            id: "ua-3",
            userId: userId,
            platform: "google_drive",
            usagePercentage: 45,
            status: "underutilized",
            lastActiveAt: new Date(Date.now() - 30 * 60 * 1000),
            recordedAt: new Date(),
          },
          {
            id: "ua-4",
            userId: userId,
            platform: "notion",
            usagePercentage: 12,
            status: "underutilized",
            lastActiveAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
            recordedAt: new Date(),
          },
        ],
        recentActivity: [
          {
            id: "ra-1",
            userId: userId,
            platform: "slack",
            activity: "integration_synced",
            description: "Successfully synced Slack workspace data",
            createdAt: new Date(Date.now() - 5 * 60 * 1000),
          },
          {
            id: "ra-2",
            userId: userId,
            platform: "gmail",
            activity: "efficiency_calculated",
            description: "Efficiency score updated to 78",
            createdAt: new Date(Date.now() - 15 * 60 * 1000),
          },
          {
            id: "ra-3",
            userId: userId,
            platform: "google_drive",
            activity: "quick_win_generated",
            description: "New recommendation: Clean up duplicate files",
            createdAt: new Date(Date.now() - 25 * 60 * 1000),
          },
        ],
      };
      
      res.json(mockDashboardData);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      res.status(500).json({ message: "Failed to fetch dashboard data" });
    }
  });

  // Integration management (skip auth for demo)
  app.get('/api/integrations', async (req: any, res) => {
    try {
      const userId = "demo-user-123";
      
      // Mock integrations data
      const mockIntegrations = [
        {
          id: "int-1",
          userId: userId,
          platform: "slack",
          isActive: true,
          lastSyncAt: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
          createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
          updatedAt: new Date(),
        },
        {
          id: "int-2",
          userId: userId,
          platform: "gmail",
          isActive: true,
          lastSyncAt: new Date(Date.now() - 15 * 60 * 1000), // 15 minutes ago
          createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
          updatedAt: new Date(),
        },
        {
          id: "int-3",
          userId: userId,
          platform: "google_drive",
          isActive: true,
          lastSyncAt: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
          createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
          updatedAt: new Date(),
        },
      ];
      
      res.json(mockIntegrations);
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
