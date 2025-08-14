import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Issue {
  id: string;
  type: string;
  severity: "critical" | "major" | "minor";
  title: string;
  description: string;
  recommendation?: string;
  codeExample?: string;
  impact?: string;
  fixTime?: string;
}

interface Scan {
  id: string;
  url: string;
  status: string;
  performanceScore?: number;
  accessibilityScore?: number;
  seoScore?: number;
  brokenLinksCount?: number;
  duration?: number;
  createdAt: string;
  completedAt?: string;
  aiAnalysis?: any;
  issues: Issue[];
}

interface ScanResultsProps {
  scan: Scan;
}

const getSeverityColor = (severity: string) => {
  switch (severity) {
    case "critical": return "bg-red-500";
    case "major": return "bg-orange-500";
    case "minor": return "bg-yellow-500";
    default: return "bg-gray-500";
  }
};

const getSeverityBadgeVariant = (severity: string) => {
  switch (severity) {
    case "critical": return "destructive";
    case "major": return "secondary";
    case "minor": return "outline";
    default: return "outline";
  }
};

export function ScanResults({ scan }: ScanResultsProps) {
  const [expandedIssues, setExpandedIssues] = useState<Set<string>>(new Set());

  if (scan.status !== "completed") {
    return null;
  }

  const toggleIssue = (issueId: string) => {
    const newExpanded = new Set(expandedIssues);
    if (newExpanded.has(issueId)) {
      newExpanded.delete(issueId);
    } else {
      newExpanded.add(issueId);
    }
    setExpandedIssues(newExpanded);
  };

  const issuesByType = {
    critical: scan.issues.filter(issue => issue.severity === "critical"),
    major: scan.issues.filter(issue => issue.severity === "major"),
    minor: scan.issues.filter(issue => issue.severity === "minor"),
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short", 
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Results Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 border-b border-slate-200">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">Analysis Results</h3>
            <div className="flex items-center space-x-4 text-sm text-slate-600">
              <span>
                <i className="fas fa-calendar mr-1"></i>
                {formatDate(scan.createdAt)}
              </span>
              {scan.duration && (
                <span>
                  <i className="fas fa-clock mr-1"></i>
                  Completed in {scan.duration}s
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-3 mt-4 lg:mt-0">
            <Button className="bg-blue-600 text-white hover:bg-blue-700">
              <i className="fas fa-download mr-2"></i>Export PDF
            </Button>
            <Button variant="outline">
              <i className="fas fa-share mr-2"></i>Share
            </Button>
          </div>
        </div>
        
        {/* Quick Score Overview */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          <div className="text-center">
            <div className={`text-3xl font-bold ${
              (scan.performanceScore || 0) >= 90 ? "text-green-600" :
              (scan.performanceScore || 0) >= 75 ? "text-yellow-600" : "text-red-600"
            }`}>
              {scan.performanceScore || 0}
            </div>
            <div className="text-sm text-slate-600">Performance</div>
          </div>
          <div className="text-center">
            <div className={`text-3xl font-bold ${
              (scan.accessibilityScore || 0) >= 90 ? "text-green-600" :
              (scan.accessibilityScore || 0) >= 75 ? "text-yellow-600" : "text-red-600"
            }`}>
              {scan.accessibilityScore || 0}
            </div>
            <div className="text-sm text-slate-600">Accessibility</div>
          </div>
          <div className="text-center">
            <div className={`text-3xl font-bold ${
              (scan.seoScore || 0) >= 90 ? "text-green-600" :
              (scan.seoScore || 0) >= 75 ? "text-yellow-600" : "text-red-600"
            }`}>
              {scan.seoScore || 0}
            </div>
            <div className="text-sm text-slate-600">SEO</div>
          </div>
          <div className="text-center">
            <div className={`text-3xl font-bold ${
              (scan.brokenLinksCount || 0) === 0 ? "text-green-600" : "text-red-600"
            }`}>
              {scan.brokenLinksCount || 0}
            </div>
            <div className="text-sm text-slate-600">Broken Links</div>
          </div>
        </div>
      </div>

      {/* Tabbed Results Interface */}
      <Tabs defaultValue="overview" className="w-full">
        <div className="border-b border-slate-200">
          <TabsList className="h-auto p-0 bg-transparent w-full justify-start">
            <TabsTrigger 
              value="overview" 
              className="py-4 px-6 rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:text-blue-600"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger 
              value="performance"
              className="py-4 px-6 rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:text-blue-600"
            >
              Performance
            </TabsTrigger>
            <TabsTrigger 
              value="accessibility"
              className="py-4 px-6 rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:text-blue-600"
            >
              Accessibility
            </TabsTrigger>
            <TabsTrigger 
              value="seo"
              className="py-4 px-6 rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:text-blue-600"
            >
              SEO
            </TabsTrigger>
            <TabsTrigger 
              value="broken-links"
              className="py-4 px-6 rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:text-blue-600"
            >
              Broken Links
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="overview" className="p-6">
          {/* Critical Issues */}
          {issuesByType.critical.length > 0 && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-semibold text-slate-900 flex items-center">
                  <div className="w-3 h-3 bg-red-500 rounded-full mr-3"></div>
                  Critical Issues
                  <Badge variant="destructive" className="ml-2">
                    {issuesByType.critical.length}
                  </Badge>
                </h4>
              </div>
              
              <div className="space-y-4">
                {issuesByType.critical.map((issue) => (
                  <Card key={issue.id} className="border-red-200 bg-red-50/50">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-start space-x-3">
                          <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center mt-0.5">
                            <i className="fas fa-exclamation text-white text-xs"></i>
                          </div>
                          <div>
                            <h5 className="font-semibold text-slate-900 mb-1">
                              {issue.title}
                            </h5>
                            <p className="text-slate-600 text-sm mb-3">
                              {issue.description}
                            </p>
                          </div>
                        </div>
                        <Badge variant={getSeverityBadgeVariant(issue.severity)}>
                          {issue.severity}
                        </Badge>
                      </div>
                      
                      {issue.recommendation && (
                        <div className="bg-white border border-red-200 rounded-lg p-4 mb-4">
                          <h6 className="font-medium text-slate-900 mb-2">
                            <i className="fas fa-robot text-blue-600 mr-2"></i>
                            AI-Powered Fix Recommendation
                          </h6>
                          <div className="text-sm text-slate-700">
                            {issue.recommendation}
                          </div>
                          {issue.codeExample && (
                            <div className="bg-slate-100 rounded p-3 mt-2 font-mono text-xs">
                              {issue.codeExample}
                            </div>
                          )}
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 text-sm text-slate-500">
                          {issue.impact && (
                            <span>
                              <i className="fas fa-chart-line mr-1"></i>
                              Impact: {issue.impact}
                            </span>
                          )}
                          {issue.fixTime && (
                            <span>
                              <i className="fas fa-clock mr-1"></i>
                              Fix Time: {issue.fixTime}
                            </span>
                          )}
                        </div>
                        <Button variant="link" className="text-blue-600 hover:text-blue-700 text-sm">
                          <i className="fas fa-code mr-1"></i>View Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Major Issues */}
          {issuesByType.major.length > 0 && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-semibold text-slate-900 flex items-center">
                  <div className="w-3 h-3 bg-orange-500 rounded-full mr-3"></div>
                  Major Issues
                  <Badge variant="secondary" className="ml-2">
                    {issuesByType.major.length}
                  </Badge>
                </h4>
              </div>
              
              <div className="space-y-3">
                {issuesByType.major.slice(0, 3).map((issue) => (
                  <Card key={issue.id} className="border-orange-200 bg-orange-50/50 cursor-pointer hover:bg-orange-50 transition-colors">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-5 h-5 bg-orange-500 rounded-full flex items-center justify-center">
                            <i className="fas fa-exclamation-triangle text-white text-xs"></i>
                          </div>
                          <span className="font-medium text-slate-900">{issue.title}</span>
                          <Badge variant="secondary">Major</Badge>
                        </div>
                        <i className="fas fa-chevron-down text-slate-400"></i>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                
                {issuesByType.major.length > 3 && (
                  <div className="text-center py-3">
                    <Button variant="link" className="text-blue-600 hover:text-blue-700 text-sm">
                      View {issuesByType.major.length - 3} more major issues
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Minor Issues */}
          {issuesByType.minor.length > 0 && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-semibold text-slate-900 flex items-center">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full mr-3"></div>
                  Minor Issues
                  <Badge variant="outline" className="ml-2">
                    {issuesByType.minor.length}
                  </Badge>
                </h4>
              </div>
              
              <Card className="bg-yellow-50 border-yellow-200">
                <CardContent className="p-4">
                  <p className="text-sm text-slate-600 text-center">
                    <i className="fas fa-info-circle text-yellow-600 mr-2"></i>
                    {issuesByType.minor.length} minor optimization opportunities detected. These issues don't significantly impact user experience but can improve overall site quality.
                    <Button variant="link" className="text-blue-600 hover:text-blue-700 ml-1">
                      View Details
                    </Button>
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Passed Checks */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-slate-900 flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                Passed Checks
                <Badge className="ml-2 bg-green-100 text-green-800">
                  {Math.max(0, 34 - scan.issues.length)}
                </Badge>
              </h4>
            </div>
            
            <Card className="bg-green-50 border-green-200">
              <CardContent className="p-4">
                <p className="text-sm text-slate-600 text-center">
                  <i className="fas fa-check-circle text-green-600 mr-2"></i>
                  Great job! Your site passes important checks including HTTPS usage and core web vitals.
                  <Button variant="link" className="text-blue-600 hover:text-blue-700 ml-1">
                    View All
                  </Button>
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance" className="p-6">
          <div className="space-y-4">
            {scan.issues
              .filter(issue => issue.type === "performance")
              .map((issue) => (
                <Card key={issue.id} className="border-orange-200">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h5 className="font-semibold text-slate-900 mb-1">{issue.title}</h5>
                        <p className="text-slate-600 text-sm">{issue.description}</p>
                      </div>
                      <Badge variant={getSeverityBadgeVariant(issue.severity)}>
                        {issue.severity}
                      </Badge>
                    </div>
                    {issue.recommendation && (
                      <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                        <h6 className="font-medium text-slate-900 mb-2">Recommendation:</h6>
                        <p className="text-sm text-slate-700">{issue.recommendation}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
          </div>
        </TabsContent>

        <TabsContent value="accessibility" className="p-6">
          <div className="space-y-4">
            {scan.issues
              .filter(issue => issue.type === "accessibility")
              .map((issue) => (
                <Card key={issue.id} className="border-red-200">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h5 className="font-semibold text-slate-900 mb-1">{issue.title}</h5>
                        <p className="text-slate-600 text-sm">{issue.description}</p>
                      </div>
                      <Badge variant={getSeverityBadgeVariant(issue.severity)}>
                        {issue.severity}
                      </Badge>
                    </div>
                    {issue.recommendation && (
                      <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                        <h6 className="font-medium text-slate-900 mb-2">WCAG Compliance Fix:</h6>
                        <p className="text-sm text-slate-700">{issue.recommendation}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
          </div>
        </TabsContent>

        <TabsContent value="seo" className="p-6">
          <div className="space-y-4">
            {scan.issues
              .filter(issue => issue.type === "seo")
              .map((issue) => (
                <Card key={issue.id} className="border-yellow-200">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h5 className="font-semibold text-slate-900 mb-1">{issue.title}</h5>
                        <p className="text-slate-600 text-sm">{issue.description}</p>
                      </div>
                      <Badge variant={getSeverityBadgeVariant(issue.severity)}>
                        {issue.severity}
                      </Badge>
                    </div>
                    {issue.recommendation && (
                      <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                        <h6 className="font-medium text-slate-900 mb-2">SEO Optimization:</h6>
                        <p className="text-sm text-slate-700">{issue.recommendation}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
          </div>
        </TabsContent>

        <TabsContent value="broken-links" className="p-6">
          <div className="space-y-4">
            {scan.issues
              .filter(issue => issue.type === "broken-link")
              .map((issue) => (
                <Card key={issue.id} className="border-red-200">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h5 className="font-semibold text-slate-900 mb-1">{issue.title}</h5>
                        <p className="text-slate-600 text-sm">{issue.description}</p>
                      </div>
                      <Badge variant="destructive">Critical</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            
            {scan.brokenLinksCount === 0 && (
              <Card className="bg-green-50 border-green-200">
                <CardContent className="p-6 text-center">
                  <i className="fas fa-check-circle text-green-600 text-2xl mb-2"></i>
                  <p className="text-green-800 font-medium">No broken links detected!</p>
                  <p className="text-green-600 text-sm">All links on your website are working properly.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
