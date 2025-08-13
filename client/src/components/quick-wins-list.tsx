import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { type QuickWin } from "@shared/schema";
import { AlertTriangle, Copy, Bell, Repeat } from "lucide-react";

interface QuickWinsListProps {
  quickWins: QuickWin[];
}

export function QuickWinsList({ quickWins }: QuickWinsListProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const completeMutation = useMutation({
    mutationFn: async (quickWinId: string) => {
      await apiRequest("POST", `/api/quick-wins/${quickWinId}/complete`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      toast({
        title: "Success",
        description: "Quick win marked as completed",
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
        description: "Failed to complete quick win",
        variant: "destructive",
      });
    },
  });

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high':
        return 'bg-red-50 border-red-200';
      case 'medium':
        return 'bg-yellow-50 border-yellow-200';
      case 'low':
        return 'bg-blue-50 border-blue-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const getIcon = (category: string) => {
    switch (category) {
      case 'optimization':
        return <AlertTriangle className="w-4 h-4" />;
      case 'cleanup':
        return <Copy className="w-4 h-4" />;
      case 'automation':
        return <Repeat className="w-4 h-4" />;
      default:
        return <Bell className="w-4 h-4" />;
    }
  };

  const getIconColor = (impact: string) => {
    switch (impact) {
      case 'high':
        return 'text-danger-red';
      case 'medium':
        return 'text-warning-amber';
      case 'low':
        return 'text-primary-blue';
      default:
        return 'text-gray-500';
    }
  };

  const getActionText = (category: string) => {
    switch (category) {
      case 'optimization':
        return 'Optimize';
      case 'cleanup':
        return 'Clean up';
      case 'automation':
        return 'Automate';
      default:
        return 'Act';
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold">Quick Wins</CardTitle>
        <span className="text-sm text-gray-500">{quickWins.length} recommendations</span>
      </CardHeader>
      <CardContent>
        {quickWins.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No quick wins available</p>
            <p className="text-sm text-gray-400 mt-1">We'll analyze your workflow and suggest improvements soon</p>
          </div>
        ) : (
          <div className="space-y-4">
            {quickWins.map((win) => (
              <div
                key={win.id}
                className={`flex items-start space-x-4 p-4 border rounded-lg ${getImpactColor(win.impact)}`}
              >
                <div className={`w-6 h-6 bg-opacity-10 rounded-full flex items-center justify-center flex-shrink-0 mt-1 ${getIconColor(win.impact)}`}>
                  {getIcon(win.category)}
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-semibold text-gray-900 mb-1">{win.title}</h4>
                  <p className="text-sm text-gray-600 mb-2">{win.description}</p>
                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    <span>Impact: <Badge variant="outline" className="ml-1">{win.impact}</Badge></span>
                    <span>Effort: <Badge variant="outline" className="ml-1">{win.effort}</Badge></span>
                    {win.estimatedTimeSaved && (
                      <span>Est. time saved: {win.estimatedTimeSaved}</span>
                    )}
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => completeMutation.mutate(win.id)}
                  disabled={completeMutation.isPending}
                  className={`${getIconColor(win.impact)} border-current hover:bg-current hover:text-white`}
                >
                  {completeMutation.isPending ? 'Completing...' : getActionText(win.category)}
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
