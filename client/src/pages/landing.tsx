import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, Users, Zap, Shield, TrendingUp, Clock } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-dashboard-bg">
      {/* Header */}
      <header className="bg-card-bg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary-blue rounded-lg flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-semibold text-gray-900">AI Workflow Auditor</h1>
            </div>
            <Button 
              onClick={() => window.location.href = '/api/login'}
              className="bg-primary-blue hover:bg-blue-700"
            >
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-6">
            Optimize Your Digital Workflow with AI-Powered Insights
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Connect your digital tools, analyze your productivity patterns, and get actionable recommendations 
            to boost your efficiency across Slack, Gmail, Google Drive, Notion, and Asana.
          </p>
          <Button 
            size="lg"
            onClick={() => window.location.href = '/api/login'}
            className="bg-primary-blue hover:bg-blue-700 text-lg px-8 py-3"
          >
            Start Your Free Audit
          </Button>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-card-bg">
        <div className="max-w-6xl mx-auto">
          <h3 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Everything You Need to Optimize Your Workflow
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <TrendingUp className="w-8 h-8 text-primary-blue mb-2" />
                <CardTitle>Efficiency Score</CardTitle>
                <CardDescription>
                  Get a real-time efficiency score based on your digital tool usage patterns
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Zap className="w-8 h-8 text-success-green mb-2" />
                <CardTitle>Quick Wins</CardTitle>
                <CardDescription>
                  Receive actionable recommendations to immediately boost your productivity
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <BarChart3 className="w-8 h-8 text-warning-amber mb-2" />
                <CardTitle>Workflow Visualization</CardTitle>
                <CardDescription>
                  See how your tools connect and identify optimization opportunities
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Users className="w-8 h-8 text-purple-600 mb-2" />
                <CardTitle>Tool Integration</CardTitle>
                <CardDescription>
                  Connect Slack, Gmail, Google Drive, Notion, and Asana in one dashboard
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Clock className="w-8 h-8 text-blue-600 mb-2" />
                <CardTitle>Time Tracking</CardTitle>
                <CardDescription>
                  Monitor time saved and identify areas where you're losing productivity
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Shield className="w-8 h-8 text-red-600 mb-2" />
                <CardTitle>Privacy First</CardTitle>
                <CardDescription>
                  We only analyze metadata - your content stays private and secure
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="text-3xl font-bold text-gray-900 mb-6">
            Ready to Transform Your Productivity?
          </h3>
          <p className="text-xl text-gray-600 mb-8">
            Join thousands of professionals who have optimized their workflows with AI-powered insights.
          </p>
          <Button 
            size="lg"
            onClick={() => window.location.href = '/api/login'}
            className="bg-primary-blue hover:bg-blue-700 text-lg px-8 py-3"
          >
            Get Started for Free
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p>&copy; 2025 AI Workflow Auditor. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
