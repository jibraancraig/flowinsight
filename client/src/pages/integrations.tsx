import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { BarChart3, Plus, Trash2, ExternalLink, CheckCircle, AlertCircle, Clock } from "lucide-react";

const INTEGRATION_PLATFORMS = [
  {
    id: 'slack',
    name: 'Slack',
    description: 'Connect your Slack workspace to analyze message patterns and collaboration efficiency',
    icon: '💬',
    color: 'bg-blue-100 text-blue-600',
  },
  {
    id: 'gmail',
    name: 'Gmail',
    description: 'Analyze email response times and communication patterns',
    icon: '📧',
    color: 'bg-red-100 text-red-600',
  },
  {
    id: 'google_drive',
    name: 'Google Drive',
    description: 'Monitor file organization and identify duplicate content',
    icon: '📁',
    color: 'bg-blue-100 text-blue-600',
  },
  {
    id: 'notion',
    name: 'Notion',
    description: 'Track workspace activity and content organization',
    icon: '📝',
    color: 'bg-gray-100 text-gray-600',
  },
  {
    id: 'asana',
    name: 'Asana',
    description: 'Analyze task completion rates and project efficiency',
    icon: '✅',
    color: 'bg-pink-100 text-pink-600',
  },
];

export default function Integrations() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Skip auth check for demo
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

  // Fetch integrations (skip auth for demo)
  const { data: integrations = [], isLoading } = useQuery({
    queryKey: ["/api/integrations"],
    enabled: true, // Skip auth check for demo
    retry: false,
  });

  // Delete integration mutation
  const deleteMutation = useMutation({
    mutationFn: async (integrationId: string) => {
      await apiRequest("DELETE", `/api/integrations/${integrationId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/integrations"] });
      toast({
        title: "Success",
        description: "Integration removed successfully",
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
        description: "Failed to remove integration",
        variant: "destructive",
      });
    },
  });

  const getIntegrationStatus = (platform: string) => {
    const integration = integrations.find((i: any) => i.platform === platform);
    if (!integration) return 'not_connected';
    if (!integration.isActive) return 'inactive';
    return 'active';
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-success-green text-white"><CheckCircle className="w-3 h-3 mr-1" />Active</Badge>;
      case 'inactive':
        return <Badge variant="secondary"><AlertCircle className="w-3 h-3 mr-1" />Inactive</Badge>;
      default:
        return <Badge variant="outline">Not Connected</Badge>;
    }
  };

  const handleConnect = (platform: string) => {
    // Redirect to OAuth flow
    const baseUrl = window.location.origin;
    const authUrl = getOAuthUrl(platform, baseUrl);
    if (authUrl) {
      window.location.href = authUrl;
    } else {
      toast({
        title: "Coming Soon",
        description: `${platform} integration will be available soon`,
        variant: "default",
      });
    }
  };

  const getOAuthUrl = (platform: string, baseUrl: string) => {
    // In a real implementation, these would be proper OAuth URLs
    // For demo purposes, we'll show a placeholder
    switch (platform) {
      case 'slack':
        return `https://slack.com/oauth/v2/authorize?client_id=your_client_id&scope=channels:read,chat:write&redirect_uri=${encodeURIComponent(baseUrl + '/api/oauth/slack/callback')}`;
      case 'gmail':
        return `https://accounts.google.com/oauth2/auth?client_id=your_client_id&redirect_uri=${encodeURIComponent(baseUrl + '/api/oauth/gmail/callback')}&scope=https://www.googleapis.com/auth/gmail.readonly&response_type=code`;
      default:
        return null; // Not implemented yet
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-dashboard-bg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-blue mx-auto mb-4"></div>
          <p className="text-gray-600">Loading integrations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dashboard-bg">
      {/* Header */}
      <header className="bg-card-bg border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary-blue rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-xl font-semibold text-gray-900">AI Workflow Auditor</h1>
              </div>
            </div>

            <nav className="hidden md:flex space-x-8">
              <a href="/" className="text-gray-500 hover:text-gray-700 px-1 pb-4 text-sm font-medium">
                Dashboard
              </a>
              <a href="/integrations" className="text-primary-blue border-b-2 border-primary-blue px-1 pb-4 text-sm font-medium">
                Integrations
              </a>
              <a href="#" className="text-gray-500 hover:text-gray-700 px-1 pb-4 text-sm font-medium">
                Reports
              </a>
              <a href="#" className="text-gray-500 hover:text-gray-700 px-1 pb-4 text-sm font-medium">
                Settings
              </a>
            </nav>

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
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Integrations</h2>
          <p className="text-gray-600">Connect your digital tools to start analyzing your workflow efficiency.</p>
        </div>

        {/* Integration Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {INTEGRATION_PLATFORMS.map((platform) => {
            const status = getIntegrationStatus(platform.id);
            const integration = integrations.find((i: any) => i.platform === platform.id);

            return (
              <Card key={platform.id} className="relative">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${platform.color}`}>
                        <span className="text-lg">{platform.icon}</span>
                      </div>
                      <div>
                        <CardTitle className="text-lg">{platform.name}</CardTitle>
                        {getStatusBadge(status)}
                      </div>
                    </div>
                  </div>
                  <CardDescription className="mt-2">
                    {platform.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {integration && (
                    <div className="mb-4 text-sm text-gray-600">
                      <p>Last sync: {integration.lastSyncAt ? new Date(integration.lastSyncAt).toLocaleString() : 'Never'}</p>
                      <p>Connected: {new Date(integration.createdAt).toLocaleDateString()}</p>
                    </div>
                  )}
                  
                  <div className="flex space-x-2">
                    {status === 'not_connected' ? (
                      <Button
                        onClick={() => handleConnect(platform.id)}
                        className="flex-1 bg-primary-blue hover:bg-blue-700"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Connect
                      </Button>
                    ) : (
                      <>
                        <Button
                          variant="outline"
                          onClick={() => handleConnect(platform.id)}
                          className="flex-1"
                        >
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Reconnect
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => integration && deleteMutation.mutate(integration.id)}
                          disabled={deleteMutation.isPending}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Integration Stats */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Integration Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {integrations.filter((i: any) => i.isActive).length}
                </div>
                <p className="text-sm text-gray-600">Active Integrations</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {integrations.length}
                </div>
                <p className="text-sm text-gray-600">Total Connected</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {INTEGRATION_PLATFORMS.length - integrations.length}
                </div>
                <p className="text-sm text-gray-600">Available</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
