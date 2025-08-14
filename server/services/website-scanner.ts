import lighthouse from "lighthouse";
import * as chromeLauncher from "chrome-launcher";
import { storage } from "../storage";

interface LighthouseResult {
  performanceScore: number;
  accessibilityScore: number;
  seoScore: number;
  issues: Array<{
    type: string;
    severity: string;
    title: string;
    description: string;
    impact?: string;
    fixTime?: string;
  }>;
}

interface BrokenLink {
  url: string;
  status: number;
  statusText: string;
}

export async function scanWebsite(scanId: string, url: string) {
  try {
    // Update scan status to running
    await storage.updateScan(scanId, { 
      status: "running" 
    });

    const startTime = Date.now();

    // Run Lighthouse audit
    const lighthouseResults = await runLighthouseAudit(url);
    
    // Check for broken links
    const brokenLinks = await checkBrokenLinks(url);
    
    // Combine all results
    const allIssues = [
      ...lighthouseResults.issues,
      ...brokenLinks.map(link => ({
        type: "broken-link",
        severity: "critical",
        title: `Broken Link: ${link.url}`,
        description: `Link returns ${link.status} ${link.statusText}`,
        impact: "High",
        fixTime: "5 min"
      }))
    ];

    // Store issues in database
    for (const issue of allIssues) {
      await storage.createIssue({
        scanId,
        type: issue.type,
        severity: issue.severity,
        title: issue.title,
        description: issue.description,
        impact: issue.impact,
        fixTime: issue.fixTime,
      });
    }

    const duration = Math.round((Date.now() - startTime) / 1000);

    // Update scan with results
    const updatedScan = await storage.updateScan(scanId, {
      status: "completed",
      performanceScore: lighthouseResults.performanceScore,
      accessibilityScore: lighthouseResults.accessibilityScore,
      seoScore: lighthouseResults.seoScore,
      brokenLinksCount: brokenLinks.length,
      duration,
      completedAt: new Date(),
      results: {
        lighthouse: lighthouseResults,
        brokenLinks
      }
    });

    // Run AI analysis
    await runAIAnalysis(scanId, allIssues);

  } catch (error) {
    console.error("Scan failed:", error);
    await storage.updateScan(scanId, { 
      status: "failed" 
    });
  }
}

async function runLighthouseAudit(url: string): Promise<LighthouseResult> {
  const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless'] });
  
  try {
    const options = {
      logLevel: 'info' as const,
      output: 'json' as const,
      onlyCategories: ['performance', 'accessibility', 'seo'],
      port: chrome.port,
    };

    const runnerResult = await lighthouse(url, options);
    
    if (!runnerResult || !runnerResult.report) {
      throw new Error('Failed to run Lighthouse audit');
    }

    const report = JSON.parse(runnerResult.report);
    
    const performanceScore = Math.round((report.categories.performance?.score || 0) * 100);
    const accessibilityScore = Math.round((report.categories.accessibility?.score || 0) * 100);
    const seoScore = Math.round((report.categories.seo?.score || 0) * 100);

    // Extract issues from audit results
    const issues = extractIssuesFromLighthouse(report);

    return {
      performanceScore,
      accessibilityScore,
      seoScore,
      issues
    };
  } finally {
    await chrome.kill();
  }
}

function extractIssuesFromLighthouse(report: any) {
  const issues: Array<{
    type: string;
    severity: string;
    title: string;
    description: string;
    impact?: string;
    fixTime?: string;
  }> = [];

  // Extract performance issues
  const audits = report.audits;
  
  // LCP issues
  if (audits['largest-contentful-paint'] && audits['largest-contentful-paint'].score < 0.9) {
    issues.push({
      type: "performance",
      severity: "critical",
      title: "Largest Contentful Paint (LCP) Issue",
      description: `LCP time is ${audits['largest-contentful-paint'].displayValue}, which impacts user experience.`,
      impact: "High",
      fixTime: "15 min"
    });
  }

  // Image alt text issues
  if (audits['image-alt'] && audits['image-alt'].score < 1) {
    const details = audits['image-alt'].details;
    const count = details?.items?.length || 0;
    issues.push({
      type: "accessibility",
      severity: "critical",
      title: "Missing Alt Text on Images",
      description: `Found ${count} images without alternative text, violating WCAG 2.1 Level A guidelines.`,
      impact: "High",
      fixTime: "5 min"
    });
  }

  // CLS issues
  if (audits['cumulative-layout-shift'] && audits['cumulative-layout-shift'].score < 0.75) {
    issues.push({
      type: "performance",
      severity: "major",
      title: "Cumulative Layout Shift (CLS)",
      description: `CLS score is ${audits['cumulative-layout-shift'].displayValue}, causing visual instability.`,
      impact: "Medium",
      fixTime: "20 min"
    });
  }

  return issues;
}

async function checkBrokenLinks(url: string): Promise<BrokenLink[]> {
  // Simple broken link checker implementation
  // In a production environment, you'd use a more robust solution
  const brokenLinks: BrokenLink[] = [];
  
  try {
    const response = await fetch(url);
    if (!response.ok) {
      brokenLinks.push({
        url,
        status: response.status,
        statusText: response.statusText
      });
    }
  } catch (error) {
    brokenLinks.push({
      url,
      status: 0,
      statusText: "Connection failed"
    });
  }

  return brokenLinks;
}

async function runAIAnalysis(scanId: string, issues: any[]) {
  try {
    const { analyzeWithAI } = await import("./deepseek-ai");
    const aiAnalysis = await analyzeWithAI(issues);
    
    await storage.updateScan(scanId, {
      aiAnalysis
    });
  } catch (error) {
    console.error("AI analysis failed:", error);
  }
}
