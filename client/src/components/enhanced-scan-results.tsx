import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Progress } from "@/components/ui/progress";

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

interface WebVitals {
  fcp?: number;
  lcp?: number;
  cls?: number;
  fid?: number;
  ttfb?: number;
}

interface PageError {
  type: "404" | "500" | "javascript" | "network";
  url: string;
  message: string;
}

interface FunctionalityTest {
  test: string;
  status: "pass" | "fail";
  description: string;
  details?: string;
}

interface BugReport {
  executiveSummary: string;
  criticalPath: string[];
  fixPriority: Array<{
    priority: number;
    title: string;
    severity: string;
    impact: string;
    estimatedTime: string;
    recommendation: string;
  }>;
  estimatedFixTime: string;
  riskAssessment: Array<{
    category: string;
    level: string;
    description: string;
  }>;
}

interface AIAnalysis {
  summary: string;
  prioritizedFixes: Array<{
    issue: string;
    explanation: string;
    severity: string;
    businessImpact?: string;
    steps: string[];
    codeExample?: string;
    resources: string[];
    estimatedTime?: string;
    riskLevel?: string;
  }>;
  rootCauses: Array<{
    cause: string;
    affectedIssues: string[];
    impact: string;
    solution?: string;
  }>;
  bugReport?: BugReport;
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
  issues: Issue[];
  results?: {
    webVitals?: WebVitals;
    pageErrors?: PageError[];
    functionalityTests?: FunctionalityTest[];
  };
  aiAnalysis?: AIAnalysis;
}

interface EnhancedScanResultsProps {
  scan: Scan;
}

export function EnhancedScanResults({ scan }: EnhancedScanResultsProps) {
  const [activeTab, setActiveTab] = useState("overview");

  if (scan.status !== "completed") {
    return null;
  }

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case "critical": return "text-red-600 bg-red-50 border-red-200";
      case "major": return "text-orange-600 bg-orange-50 border-orange-200";
      case "minor": return "text-yellow-600 bg-yellow-50 border-yellow-200";
      default: return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  const getRiskLevelColor = (level: string) => {
    switch (level.toLowerCase()) {
      case "high": return "text-red-700 bg-red-100";
      case "medium": return "text-yellow-700 bg-yellow-100";
      case "low": return "text-green-700 bg-green-100";
      default: return "text-gray-700 bg-gray-100";
    }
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

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-600";
    if (score >= 75) return "text-yellow-600";
    return "text-red-600";
  };

  const criticalIssues = scan.issues.filter(issue => issue.severity === "critical");
  const majorIssues = scan.issues.filter(issue => issue.severity === "major");
  const minorIssues = scan.issues.filter(issue => issue.severity === "minor");

  const webVitals = scan.results?.webVitals;
  const pageErrors = scan.results?.pageErrors || [];
  const functionalityTests = scan.results?.functionalityTests || [];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Enhanced Results Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 border-b border-slate-200">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
          <div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">
              <i className="fas fa-robot text-blue-600 mr-2"></i>
              AI-Powered Bug Report
            </h3>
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
              <i className="fas fa-download mr-2"></i>Export Report
            </Button>
            <Button variant="outline">
              <i className="fas fa-share mr-2"></i>Share
            </Button>
          </div>
        </div>

        {/* Enhanced Score Overview */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="text-center">
            <div className={`text-3xl font-bold ${getScoreColor(scan.performanceScore || 0)}`}>
              {scan.performanceScore || 0}
            </div>
            <div className="text-sm text-slate-600">Performance</div>
            <Progress value={scan.performanceScore || 0} className="mt-2" />
          </div>
          <div className="text-center">
            <div className={`text-3xl font-bold ${getScoreColor(scan.accessibilityScore || 0)}`}>
              {scan.accessibilityScore || 0}
            </div>
            <div className="text-sm text-slate-600">Accessibility</div>
            <Progress value={scan.accessibilityScore || 0} className="mt-2" />
          </div>
          <div className="text-center">
            <div className={`text-3xl font-bold ${getScoreColor(scan.seoScore || 0)}`}>
              {scan.seoScore || 0}
            </div>
            <div className="text-sm text-slate-600">SEO</div>
            <Progress value={scan.seoScore || 0} className="mt-2" />
          </div>
          <div className="text-center">
            <div className={`text-3xl font-bold ${
              (scan.brokenLinksCount || 0) === 0 ? "text-green-600" : "text-red-600"
            }`}>
              {scan.brokenLinksCount || 0}
            </div>
            <div className="text-sm text-slate-600">Broken Links</div>
          </div>
          <div className="text-center">
            <div className={`text-3xl font-bold ${
              functionalityTests.filter(t => t.status === "pass").length === functionalityTests.length ? 
              "text-green-600" : "text-yellow-600"
            }`}>
              {functionalityTests.filter(t => t.status === "pass").length}/{functionalityTests.length}
            </div>
            <div className="text-sm text-slate-600">Tests Passed</div>
          </div>
        </div>
      </div>

      {/* Enhanced Tabbed Interface */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="border-b border-slate-200">
          <TabsList className="h-auto p-0 bg-transparent w-full justify-start">
            <TabsTrigger value="overview" className="py-4 px-6 rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:text-blue-600">
              <i className="fas fa-chart-line mr-2"></i>AI Bug Report
            </TabsTrigger>
            <TabsTrigger value="issues" className="py-4 px-6 rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:text-blue-600">
              <i className="fas fa-exclamation-triangle mr-2"></i>Issues ({scan.issues.length})
            </TabsTrigger>
            <TabsTrigger value="performance" className="py-4 px-6 rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:text-blue-600">
              <i className="fas fa-tachometer-alt mr-2"></i>Web Vitals
            </TabsTrigger>
            <TabsTrigger value="functionality" className="py-4 px-6 rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:text-blue-600">
              <i className="fas fa-cogs mr-2"></i>Functionality
            </TabsTrigger>
            <TabsTrigger value="errors" className="py-4 px-6 rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:text-blue-600">
              <i className="fas fa-bug mr-2"></i>Page Errors ({pageErrors.length})
            </TabsTrigger>
          </TabsList>
        </div>

        {/* AI Bug Report Overview */}
        <TabsContent value="overview" className="p-6">
          {scan.aiAnalysis?.bugReport && (
            <div className="space-y-6">
              {/* Executive Summary */}
              <Card className="border-blue-200 bg-blue-50/50">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold flex items-center">
                    <i className="fas fa-brain text-blue-600 mr-2"></i>
                    AI Executive Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-700">{scan.aiAnalysis.bugReport.executiveSummary}</p>
                  <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-blue-200">
                    <div>
                      <span className="text-sm font-medium text-slate-600">Estimated Fix Time</span>
                      <div className="text-lg font-semibold text-blue-600">
                        {scan.aiAnalysis.bugReport.estimatedFixTime}
                      </div>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-slate-600">Critical Path Items</span>
                      <div className="text-lg font-semibold text-red-600">
                        {scan.aiAnalysis.bugReport.criticalPath.length}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Risk Assessment */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-semibold flex items-center">
                    <i className="fas fa-exclamation-circle text-red-600 mr-2"></i>
                    Risk Assessment
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {scan.aiAnalysis.bugReport.riskAssessment.map((risk, index) => (
                      <div key={index} className="flex items-start space-x-3 p-3 rounded-lg border">
                        <Badge className={getRiskLevelColor(risk.level)}>
                          {risk.level.toUpperCase()}
                        </Badge>
                        <div>
                          <h4 className="font-medium text-slate-900">{risk.category}</h4>
                          <p className="text-sm text-slate-600 mt-1">{risk.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Priority Fix List */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-semibold flex items-center">
                    <i className="fas fa-list-ol text-green-600 mr-2"></i>
                    Prioritized Fix Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {scan.aiAnalysis.bugReport.fixPriority.slice(0, 5).map((fix) => (
                      <div key={fix.priority} className="flex items-start space-x-4 p-4 rounded-lg border">
                        <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                          {fix.priority}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <h4 className="font-medium text-slate-900">{fix.title}</h4>
                            <Badge className={getSeverityColor(fix.severity)}>
                              {fix.severity}
                            </Badge>
                          </div>
                          <p className="text-sm text-slate-600 mb-2">{fix.recommendation}</p>
                          <div className="flex items-center space-x-4 text-xs text-slate-500">
                            <span>
                              <i className="fas fa-chart-line mr-1"></i>
                              Impact: {fix.impact}
                            </span>
                            <span>
                              <i className="fas fa-clock mr-1"></i>
                              Time: {fix.estimatedTime}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* AI Analysis Summary */}
              {scan.aiAnalysis.summary && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg font-semibold flex items-center">
                      <i className="fas fa-magic text-purple-600 mr-2"></i>
                      AI Analysis Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-700">{scan.aiAnalysis.summary}</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </TabsContent>

        {/* Issues Tab with AI Recommendations */}
        <TabsContent value="issues" className="p-6">
          <div className="space-y-6">
            {/* Critical Issues */}
            {criticalIssues.length > 0 && (
              <div>
                <h4 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
                  <div className="w-3 h-3 bg-red-500 rounded-full mr-3"></div>
                  Critical Issues
                  <Badge variant="destructive" className="ml-2">{criticalIssues.length}</Badge>
                </h4>
                <Accordion type="single" collapsible className="space-y-3">
                  {criticalIssues.map((issue) => (
                    <AccordionItem key={issue.id} value={issue.id} className="border border-red-200 rounded-lg">
                      <AccordionTrigger className="px-4 py-3 hover:no-underline">
                        <div className="flex items-center space-x-3 text-left">
                          <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                            <i className="fas fa-exclamation text-white text-xs"></i>
                          </div>
                          <div>
                            <h5 className="font-semibold text-slate-900">{issue.title}</h5>
                            <p className="text-sm text-slate-600 mt-1">{issue.description}</p>
                          </div>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="px-4 pb-4">
                        {issue.recommendation && (
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                            <h6 className="font-medium text-slate-900 mb-2 flex items-center">
                              <i className="fas fa-robot text-blue-600 mr-2"></i>
                              AI-Powered Fix Recommendation
                            </h6>
                            <p className="text-sm text-slate-700 mb-3">{issue.recommendation}</p>
                            {issue.codeExample && (
                              <div className="bg-slate-900 text-green-400 rounded p-3 font-mono text-xs overflow-x-auto">
                                <pre>{issue.codeExample}</pre>
                              </div>
                            )}
                          </div>
                        )}
                        <div className="flex items-center justify-between text-sm text-slate-500">
                          <div className="flex items-center space-x-4">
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
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            )}

            {/* Major Issues Summary */}
            {majorIssues.length > 0 && (
              <Card className="border-orange-200 bg-orange-50/30">
                <CardContent className="p-4">
                  <h4 className="font-semibold text-slate-900 mb-2 flex items-center">
                    <div className="w-3 h-3 bg-orange-500 rounded-full mr-3"></div>
                    Major Issues
                    <Badge variant="secondary" className="ml-2">{majorIssues.length}</Badge>
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {majorIssues.slice(0, 6).map((issue) => (
                      <div key={issue.id} className="text-sm text-slate-700 flex items-start space-x-2">
                        <i className="fas fa-exclamation-triangle text-orange-500 mt-0.5"></i>
                        <span>{issue.title}</span>
                      </div>
                    ))}
                  </div>
                  {majorIssues.length > 6 && (
                    <p className="text-sm text-slate-500 mt-2">
                      ...and {majorIssues.length - 6} more major issues
                    </p>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Minor Issues Summary */}
            {minorIssues.length > 0 && (
              <Card className="border-yellow-200 bg-yellow-50/30">
                <CardContent className="p-4">
                  <h4 className="font-semibold text-slate-900 mb-2 flex items-center">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full mr-3"></div>
                    Minor Issues
                    <Badge variant="outline" className="ml-2">{minorIssues.length}</Badge>
                  </h4>
                  <p className="text-sm text-slate-600">
                    {minorIssues.length} minor optimization opportunities that can improve overall site quality.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Web Vitals Tab */}
        <TabsContent value="performance" className="p-6">
          {webVitals && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-slate-600">
                    First Contentful Paint (FCP)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-900">
                    {webVitals.fcp ? `${Math.round(webVitals.fcp)}ms` : "N/A"}
                  </div>
                  <p className="text-sm text-slate-500 mt-1">Time to first visible content</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-slate-600">
                    Largest Contentful Paint (LCP)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-900">
                    {webVitals.lcp ? `${Math.round(webVitals.lcp)}ms` : "N/A"}
                  </div>
                  <p className="text-sm text-slate-500 mt-1">Loading performance</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-slate-600">
                    Cumulative Layout Shift (CLS)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-900">
                    {webVitals.cls ? webVitals.cls.toFixed(3) : "N/A"}
                  </div>
                  <p className="text-sm text-slate-500 mt-1">Visual stability</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-slate-600">
                    Time to First Byte (TTFB)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-900">
                    {webVitals.ttfb ? `${Math.round(webVitals.ttfb)}ms` : "N/A"}
                  </div>
                  <p className="text-sm text-slate-500 mt-1">Server response time</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-slate-600">
                    First Input Delay (FID)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-900">
                    {webVitals.fid ? `${Math.round(webVitals.fid)}ms` : "N/A"}
                  </div>
                  <p className="text-sm text-slate-500 mt-1">Interactivity</p>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        {/* Functionality Tests Tab */}
        <TabsContent value="functionality" className="p-6">
          <div className="space-y-4">
            {functionalityTests.map((test, index) => (
              <Card key={index} className={`border-l-4 ${
                test.status === "pass" ? "border-l-green-500 bg-green-50/30" : "border-l-red-500 bg-red-50/30"
              }`}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        test.status === "pass" ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
                      }`}>
                        <i className={`fas ${test.status === "pass" ? "fa-check" : "fa-times"}`}></i>
                      </div>
                      <div>
                        <h4 className="font-medium text-slate-900">{test.test}</h4>
                        <p className="text-sm text-slate-600">{test.description}</p>
                      </div>
                    </div>
                    <Badge variant={test.status === "pass" ? "default" : "destructive"}>
                      {test.status.toUpperCase()}
                    </Badge>
                  </div>
                  {test.details && (
                    <p className="text-xs text-slate-500 mt-2 ml-11">{test.details}</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Page Errors Tab */}
        <TabsContent value="errors" className="p-6">
          {pageErrors.length === 0 ? (
            <Card className="bg-green-50 border-green-200">
              <CardContent className="p-6 text-center">
                <i className="fas fa-check-circle text-green-600 text-3xl mb-3"></i>
                <h4 className="font-medium text-green-900 mb-2">No Page Errors Detected</h4>
                <p className="text-green-700">Your website loaded successfully without any errors.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {pageErrors.map((error, index) => (
                <Card key={index} className="border-red-200 bg-red-50/30">
                  <CardContent className="p-4">
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                        <i className={`fas ${
                          error.type === "404" ? "fa-unlink" : 
                          error.type === "500" ? "fa-server" : 
                          error.type === "javascript" ? "fa-code" : "fa-wifi"
                        } text-red-600 text-sm`}></i>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h4 className="font-medium text-slate-900">{error.type.toUpperCase()} Error</h4>
                          <Badge variant="destructive">{error.type}</Badge>
                        </div>
                        <p className="text-sm text-slate-600 mb-1">{error.message}</p>
                        <p className="text-xs text-slate-500">{error.url}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}