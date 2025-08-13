import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, TrendingDown } from "lucide-react";

interface EfficiencyScoreProps {
  score: number;
  previousScore?: number;
}

export function EfficiencyScore({ score, previousScore }: EfficiencyScoreProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-success-green";
    if (score >= 60) return "text-warning-amber";
    return "text-danger-red";
  };

  const getProgressColor = (score: number) => {
    if (score >= 80) return "bg-success-green";
    if (score >= 60) return "bg-warning-amber";
    return "bg-danger-red";
  };

  const scoreDiff = previousScore ? score - previousScore : 0;
  const showTrend = previousScore !== undefined;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-gray-500 uppercase tracking-wide">
          Efficiency Score
        </CardTitle>
        <div className="w-8 h-8 bg-success-green bg-opacity-10 rounded-lg flex items-center justify-center">
          <TrendingUp className="w-4 h-4 text-success-green" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className={`text-3xl font-bold ${getScoreColor(score)}`}>
            {score}
          </div>
          {showTrend && (
            <div className="flex items-center text-sm">
              {scoreDiff > 0 ? (
                <>
                  <TrendingUp className="w-4 h-4 text-success-green mr-1" />
                  <span className="text-success-green font-medium">
                    +{scoreDiff}% from last month
                  </span>
                </>
              ) : scoreDiff < 0 ? (
                <>
                  <TrendingDown className="w-4 h-4 text-danger-red mr-1" />
                  <span className="text-danger-red font-medium">
                    {scoreDiff}% from last month
                  </span>
                </>
              ) : (
                <span className="text-gray-500">No change from last month</span>
              )}
            </div>
          )}
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className={`h-2 rounded-full ${getProgressColor(score)}`}
              style={{ width: `${Math.min(score, 100)}%` }}
            ></div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
