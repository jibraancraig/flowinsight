import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Expand, ArrowRight } from "lucide-react";
import { type Integration } from "@shared/schema";

interface WorkflowMapProps {
  integrations: Integration[];
}

const PLATFORM_ICONS = {
  slack: { icon: "💬", color: "bg-blue-100 text-blue-600" },
  gmail: { icon: "📧", color: "bg-red-100 text-red-600" },
  google_drive: { icon: "📁", color: "bg-blue-100 text-blue-600" },
  notion: { icon: "📝", color: "bg-gray-100 text-gray-600" },
  asana: { icon: "✅", color: "bg-pink-100 text-pink-600" },
};

export function WorkflowMap({ integrations }: WorkflowMapProps) {
  const activeIntegrations = integrations.filter(i => i.isActive);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold">Workflow Map</CardTitle>
        <Button variant="ghost" size="sm" className="text-gray-400 hover:text-gray-600">
          <Expand className="w-4 h-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="bg-gray-50 rounded-lg p-8 min-h-64 flex items-center justify-center">
          {activeIntegrations.length === 0 ? (
            <div className="text-center space-y-4">
              <p className="text-gray-500">No active integrations</p>
              <p className="text-sm text-gray-400">Connect your tools to see your workflow map</p>
            </div>
          ) : (
            <div className="text-center space-y-4">
              {/* Workflow visualization */}
              <div className="flex items-center justify-center space-x-4 flex-wrap">
                {activeIntegrations.map((integration, index) => {
                  const platformConfig = PLATFORM_ICONS[integration.platform as keyof typeof PLATFORM_ICONS];
                  return (
                    <div key={integration.id} className="flex items-center">
                      <div className="flex flex-col items-center">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 ${platformConfig?.color || 'bg-gray-100'}`}>
                          <span className="text-lg">{platformConfig?.icon || '🔧'}</span>
                        </div>
                        <span className="text-xs text-gray-600 capitalize">
                          {integration.platform.replace('_', ' ')}
                        </span>
                      </div>
                      {index < activeIntegrations.length - 1 && (
                        <ArrowRight className="w-4 h-4 text-gray-400 mx-2" />
                      )}
                    </div>
                  );
                })}
              </div>
              <p className="text-sm text-gray-500">
                Interactive workflow visualization showing your connected tools
              </p>
            </div>
          )}
        </div>
        
        <div className="mt-4 flex items-center justify-between text-sm">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-success-green rounded-full"></div>
              <span className="text-gray-600">Efficient paths</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-warning-amber rounded-full"></div>
              <span className="text-gray-600">Optimization opportunities</span>
            </div>
          </div>
          <span className="text-gray-500">Updated 2 minutes ago</span>
        </div>
      </CardContent>
    </Card>
  );
}
