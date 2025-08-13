import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { type Integration } from "@shared/schema";
import { ExternalLink } from "lucide-react";

interface IntegrationStatusProps {
  integrations: Integration[];
}

const PLATFORM_CONFIG = {
  slack: { icon: "💬", name: "Slack", color: "bg-blue-100 text-blue-600" },
  gmail: { icon: "📧", name: "Gmail", color: "bg-red-100 text-red-600" },
  google_drive: { icon: "📁", name: "Google Drive", color: "bg-blue-100 text-blue-600" },
  notion: { icon: "📝", name: "Notion", color: "bg-gray-100 text-gray-600" },
  asana: { icon: "✅", name: "Asana", color: "bg-pink-100 text-pink-600" },
};

export function IntegrationStatus({ integrations }: IntegrationStatusProps) {
  const getStatusBadge = (integration: Integration) => {
    if (!integration.isActive) {
      return <Badge variant="destructive">Inactive</Badge>;
    }
    
    const lastSync = integration.lastSyncAt ? new Date(integration.lastSyncAt) : null;
    const now = new Date();
    const hoursSinceSync = lastSync ? (now.getTime() - lastSync.getTime()) / (1000 * 60 * 60) : null;
    
    if (!lastSync || hoursSinceSync === null || hoursSinceSync > 24) {
      return <Badge variant="secondary">Syncing</Badge>;
    }
    
    return <Badge className="bg-success-green text-white">Active</Badge>;
  };

  const getLastSyncText = (integration: Integration) => {
    if (!integration.lastSyncAt) return "Never synced";
    
    const lastSync = new Date(integration.lastSyncAt);
    const now = new Date();
    const diffMinutes = Math.floor((now.getTime() - lastSync.getTime()) / (1000 * 60));
    
    if (diffMinutes < 60) {
      return `${diffMinutes} min ago`;
    } else if (diffMinutes < 1440) {
      return `${Math.floor(diffMinutes / 60)} hr ago`;
    } else {
      return lastSync.toLocaleDateString();
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold">Connected Services</CardTitle>
        <Button 
          variant="ghost" 
          size="sm" 
          className="text-primary-blue hover:text-blue-700"
          onClick={() => window.location.href = '/integrations'}
        >
          Manage
        </Button>
      </CardHeader>
      <CardContent>
        {integrations.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-2">No integrations connected</p>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => window.location.href = '/integrations'}
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Add Integration
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {integrations.map((integration) => {
              const config = PLATFORM_CONFIG[integration.platform as keyof typeof PLATFORM_CONFIG];
              return (
                <div
                  key={integration.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${config?.color || 'bg-gray-100'}`}>
                      <span>{config?.icon || '🔧'}</span>
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {config?.name || integration.platform}
                      </div>
                      <div className="text-xs text-gray-500">
                        Last sync: {getLastSyncText(integration)}
                      </div>
                    </div>
                  </div>
                  {getStatusBadge(integration)}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
