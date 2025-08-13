import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { type UsageAnalytic } from "@shared/schema";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface UsageAnalyticsProps {
  analytics: UsageAnalytic[];
}

const PLATFORM_CONFIG = {
  slack: { icon: "💬", name: "Slack", color: "bg-blue-100 text-blue-600" },
  gmail: { icon: "📧", name: "Gmail", color: "bg-red-100 text-red-600" },
  google_drive: { icon: "📁", name: "Google Drive", color: "bg-blue-100 text-blue-600" },
  notion: { icon: "📝", name: "Notion", color: "bg-gray-100 text-gray-600" },
  asana: { icon: "✅", name: "Asana", color: "bg-pink-100 text-pink-600" },
};

export function UsageAnalytics({ analytics }: UsageAnalyticsProps) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'optimal':
        return <Badge className="bg-success-green text-white">Optimal</Badge>;
      case 'needs_attention':
        return <Badge className="bg-warning-amber text-white">Needs attention</Badge>;
      case 'underutilized':
        return <Badge className="bg-danger-red text-white">Underutilized</Badge>;
      case 'moderate':
        return <Badge className="bg-blue-500 text-white">Moderate</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getProgressColor = (status: string) => {
    switch (status) {
      case 'optimal':
        return 'bg-success-green';
      case 'needs_attention':
        return 'bg-warning-amber';
      case 'underutilized':
        return 'bg-danger-red';
      case 'moderate':
        return 'bg-blue-500';
      default:
        return 'bg-gray-400';
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold">Usage Analytics</CardTitle>
        <Select defaultValue="last30days">
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="last7days">Last 7 days</SelectItem>
            <SelectItem value="last30days">Last 30 days</SelectItem>
            <SelectItem value="last90days">Last 90 days</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent>
        {analytics.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No usage data available</p>
            <p className="text-sm text-gray-400 mt-1">Connect integrations to see usage analytics</p>
          </div>
        ) : (
          <div className="overflow-hidden">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tool
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Usage
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {analytics.map((analytic) => {
                  const config = PLATFORM_CONFIG[analytic.platform as keyof typeof PLATFORM_CONFIG];
                  return (
                    <tr key={`${analytic.userId}-${analytic.platform}`}>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center space-x-3">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center ${config?.color || 'bg-gray-100'}`}>
                            <span className="text-xs">{config?.icon || '🔧'}</span>
                          </div>
                          <span className="text-sm font-medium text-gray-900">
                            {config?.name || analytic.platform}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="text-sm text-gray-900 mb-1">
                          {analytic.usagePercentage || 0}%
                        </div>
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${getProgressColor(analytic.status)}`}
                            style={{ width: `${Math.min(analytic.usagePercentage || 0, 100)}%` }}
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {getStatusBadge(analytic.status)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
