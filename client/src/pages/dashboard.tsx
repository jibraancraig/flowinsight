import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { EfficiencyScore } from "@/components/efficiency-score";
import { WorkflowMap } from "@/components/workflow-map";
import { QuickWinsList } from "@/components/quick-wins-list";
import { IntegrationStatus } from "@/components/integration-status";
import { UsageAnalytics } from "@/components/usage-analytics";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { BarChart3, Download, Bell, User, TrendingUp, Clock, Lightbulb, LayersIcon } from "lucide-react";

export default function Dashboard() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // For demo purposes, skip auth check
  // useEffect(() => {
  //   if (!authLoading && !isAuthenticated) {
  //     toast({
  //       title: "Unauthorized",
  //       description: "You are logged out. Logging in again...",
  //       variant: "destructive",
  //     });
  //     setTimeout(() => {
  //       window.location.href = "/api/login";
  //     }, 500);
  //     return;
  //   }
  // }, [isAuthenticated, authLoading, toast]);

  // Fetch dashboard data (skip auth for demo)
  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ["/api/dashboard"],
    enabled: true, // Skip auth check for demo
    retry: false,
  });

  // Export report mutation
  const exportMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("GET", "/api/export/report");
      return response.json();
    },
    onSuccess: (data) => {
      // Create and download the report
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `workflow-audit-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Success",
        description: "Report exported successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to export report",
        variant: "destructive",
      });
    },
  });

  // Refresh analytics mutation
  const refreshMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/analytics/refresh");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      toast({
        title: "Success",
        description: "Analytics refreshed successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to refresh analytics",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-dashboard-bg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-blue mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const metrics = dashboardData?.efficiencyMetric || {};
  const integrations = dashboardData?.integrations || [];
  const quickWins = dashboardData?.quickWins || [];
  const usageAnalytics = dashboardData?.usageAnalytics || [];
  const recentActivity = dashboardData?.recentActivity || [];

  return (
    <div className="min-h-screen bg-dashboard-bg">
      {/* Header */}
      <header className="bg-card-bg border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo and Brand */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary-blue rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-xl font-semibold text-gray-900">AI Workflow Auditor</h1>
              </div>
            </div>

            {/* Navigation */}
            <nav className="hidden md:flex space-x-8">
              <a href="#" className="text-primary-blue border-b-2 border-primary-blue px-1 pb-4 text-sm font-medium">
                Dashboard
              </a>
              <a href="/integrations" className="text-gray-500 hover:text-gray-700 px-1 pb-4 text-sm font-medium">
                Integrations
              </a>
              <a href="#" className="text-gray-500 hover:text-gray-700 px-1 pb-4 text-sm font-medium">
                Reports
              </a>
              <a href="#" className="text-gray-500 hover:text-gray-700 px-1 pb-4 text-sm font-medium">
                Settings
              </a>
            </nav>

            {/* User Actions */}
            <div className="flex items-center space-x-4">
              <Button
                onClick={() => exportMutation.mutate()}
                disabled={exportMutation.isPending}
                className="bg-primary-blue hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center space-x-2"
              >
                <Download className="w-4 h-4" />
                <span>{exportMutation.isPending ? 'Exporting...' : 'Export Report'}</span>
              </Button>
              
              <div className="flex items-center space-x-3">
                {/* Notification Bell */}
                <button className="relative p-2 text-gray-400 hover:text-gray-600">
                  <Bell className="w-5 h-5" />
                  <div className="absolute -top-1 -right-1 h-3 w-3 bg-danger-red rounded-full"></div>
                </button>
                
                {/* User Profile */}
                <div className="flex items-center space-x-3">
                  <img
                    src={user?.profileImageUrl || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&h=150"}
                    alt="User profile"
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    {user?.firstName || user?.email || 'User'}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => window.location.href = '/api/logout'}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    Logout
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Welcome back, {user?.firstName || 'there'}!
              </h2>
              <p className="text-gray-600">Here's your productivity overview for the past 30 days.</p>
            </div>
            <Button
              onClick={() => refreshMutation.mutate()}
              disabled={refreshMutation.isPending}
              variant="outline"
              className="flex items-center space-x-2"
            >
              <TrendingUp className="w-4 h-4" />
              <span>{refreshMutation.isPending ? 'Refreshing...' : 'Refresh Data'}</span>
            </Button>
          </div>
        </div>

        {/* Key Metrics Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Efficiency Score Card */}
          <EfficiencyScore score={metrics.efficiencyScore || 0} />

          {/* Active Tools */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                Active Tools
              </CardTitle>
              <div className="w-8 h-8 bg-primary-blue bg-opacity-10 rounded-lg flex items-center justify-center">
                <LayersIcon className="w-4 h-4 text-primary-blue" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {integrations.filter(i => i.isActive).length}/{integrations.length}
              </div>
              <div className="flex items-center text-sm mt-1">
                <div className="w-2 h-2 bg-success-green rounded-full mr-1"></div>
                <span className="text-gray-600">All integrations healthy</span>
              </div>
            </CardContent>
          </Card>

          {/* Time Saved */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                Time Saved
              </CardTitle>
              <div className="w-8 h-8 bg-warning-amber bg-opacity-10 rounded-lg flex items-center justify-center">
                <Clock className="w-4 h-4 text-warning-amber" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics.timeSaved || '0'}h</div>
              <p className="text-xs text-gray-600 mt-1">This month</p>
            </CardContent>
          </Card>

          {/* Quick Wins */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                Quick Wins
              </CardTitle>
              <div className="w-8 h-8 bg-danger-red bg-opacity-10 rounded-lg flex items-center justify-center">
                <Lightbulb className="w-4 h-4 text-danger-red" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{quickWins.length}</div>
              <p className="text-xs text-gray-600 mt-1">Available improvements</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Workflow Map & Quick Wins */}
          <div className="lg:col-span-2 space-y-8">
            <WorkflowMap integrations={integrations} />
            <QuickWinsList quickWins={quickWins} />
          </div>

          {/* Right Column: SaaS Usage & Integrations */}
          <div className="space-y-8">
            <IntegrationStatus integrations={integrations} />
            <UsageAnalytics analytics={usageAnalytics} />
          </div>
        </div>

        {/* Recent Activity */}
        <Card className="mt-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold">Recent Activity</CardTitle>
              <Button variant="ghost" size="sm" className="text-gray-400 hover:text-gray-600">
                View all
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No recent activity</p>
              ) : (
                recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start space-x-4 py-3 border-b border-gray-100 last:border-b-0">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <BarChart3 className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900">{activity.description}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(activity.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
