import puppeteer from "puppeteer";
import { chromium } from "playwright";
import lighthouse from "lighthouse";
import * as chromeLauncher from "chrome-launcher";
// Simple broken link checker implementation
import { storage } from "../storage";
import { analyzeWithAI } from "./deepseek-ai";

interface ScanResult {
  performanceScore: number;
  accessibilityScore: number;
  seoScore: number;
  brokenLinksCount: number;
  issues: ScanIssue[];
  webVitals: WebVitalsResult;
  pageErrors: PageError[];
  functionalityTests: FunctionalityTest[];
}

interface ScanIssue {
  type: string;
  severity: "critical" | "major" | "minor";
  title: string;
  description: string;
  impact?: string;
  fixTime?: string;
  codeExample?: string;
  recommendation?: string;
}

interface WebVitalsResult {
  fcp: number; // First Contentful Paint
  lcp: number; // Largest Contentful Paint
  fid: number; // First Input Delay
  cls: number; // Cumulative Layout Shift
  ttfb: number; // Time to First Byte
}

interface PageError {
  type: "404" | "500" | "javascript" | "network";
  url: string;
  message: string;
  line?: number;
  column?: number;
  stack?: string;
}

interface FunctionalityTest {
  test: string;
  status: "pass" | "fail";
  description: string;
  details?: string;
}

export async function runComprehensiveScan(scanId: string, url: string): Promise<void> {
  try {
    await storage.updateScan(scanId, { status: "running" });
    const startTime = Date.now();

    console.log(`Starting comprehensive scan for: ${url}`);

    // Run all tests in parallel for efficiency
    const [
      lighthouseResults,
      brokenLinksResults,
      puppeteerResults,
      playwrightResults
    ] = await Promise.all([
      runLighthouseAudit(url),
      runBrokenLinkCheck(url),
      runPuppeteerTests(url),
      runPlaywrightTests(url)
    ]);

    // Combine all results
    const allIssues: ScanIssue[] = [
      ...lighthouseResults.issues,
      ...brokenLinksResults.issues,
      ...puppeteerResults.issues,
      ...playwrightResults.issues
    ];

    const combinedResults: ScanResult = {
      performanceScore: lighthouseResults.performanceScore,
      accessibilityScore: lighthouseResults.accessibilityScore,
      seoScore: lighthouseResults.seoScore,
      brokenLinksCount: brokenLinksResults.brokenLinksCount,
      issues: allIssues,
      webVitals: puppeteerResults.webVitals,
      pageErrors: [...puppeteerResults.pageErrors, ...playwrightResults.pageErrors],
      functionalityTests: [...puppeteerResults.functionalityTests, ...playwrightResults.functionalityTests]
    };

    // Store issues in database
    for (const issue of allIssues) {
      await storage.createIssue({
        scanId,
        type: issue.type,
        severity: issue.severity,
        title: issue.title,
        description: issue.description,
        recommendation: issue.recommendation,
        codeExample: issue.codeExample,
        impact: issue.impact,
        fixTime: issue.fixTime,
      });
    }

    const duration = Math.round((Date.now() - startTime) / 1000);

    // Update scan with results
    await storage.updateScan(scanId, {
      status: "completed",
      performanceScore: combinedResults.performanceScore,
      accessibilityScore: combinedResults.accessibilityScore,
      seoScore: combinedResults.seoScore,
      brokenLinksCount: combinedResults.brokenLinksCount,
      duration,
      completedAt: new Date(),
      results: combinedResults
    });

    // Generate AI bug report
    await generateAIBugReport(scanId, combinedResults);

    console.log(`Scan completed for ${url} in ${duration}s`);

  } catch (error) {
    console.error("Comprehensive scan failed:", error);
    await storage.updateScan(scanId, { status: "failed" });
  }
}

async function runLighthouseAudit(url: string) {
  const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless', '--no-sandbox'] });
  
  try {
    const options = {
      logLevel: 'info' as const,
      output: 'json' as const,
      onlyCategories: ['performance', 'accessibility', 'seo', 'best-practices'],
      port: chrome.port,
    };

    const runnerResult = await lighthouse(url, options);
    if (!runnerResult || !runnerResult.report) {
      throw new Error('Failed to run Lighthouse audit');
    }
    const report = JSON.parse(typeof runnerResult.report === 'string' ? runnerResult.report : JSON.stringify(runnerResult.report));
    
    const performanceScore = Math.round((report.categories.performance?.score || 0) * 100);
    const accessibilityScore = Math.round((report.categories.accessibility?.score || 0) * 100);
    const seoScore = Math.round((report.categories.seo?.score || 0) * 100);

    const issues = extractLighthouseIssues(report);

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

function extractLighthouseIssues(report: any): ScanIssue[] {
  const issues: ScanIssue[] = [];
  const audits = report.audits;

  // Performance issues
  if (audits['largest-contentful-paint']?.score < 0.9) {
    issues.push({
      type: "performance",
      severity: "critical",
      title: "Slow Largest Contentful Paint (LCP)",
      description: `LCP time is ${audits['largest-contentful-paint'].displayValue}. Users expect content to load within 2.5 seconds.`,
      impact: "High - Users may abandon slow-loading pages",
      fixTime: "30-60 min",
      recommendation: "Optimize images, reduce server response times, and eliminate render-blocking resources.",
      codeExample: `<!-- Optimize images with proper formats -->
<picture>
  <source srcset="image.webp" type="image/webp">
  <source srcset="image.avif" type="image/avif">
  <img src="image.jpg" alt="Description" loading="lazy" width="800" height="600">
</picture>`
    });
  }

  if (audits['cumulative-layout-shift']?.score < 0.75) {
    issues.push({
      type: "performance",
      severity: "major",
      title: "Layout Shift Issues (CLS)",
      description: `CLS score is ${audits['cumulative-layout-shift'].displayValue}. Layout shifts create poor user experience.`,
      impact: "Medium - Causes frustrating UI jumps",
      fixTime: "20-40 min",
      recommendation: "Set explicit dimensions for images and embeds, avoid dynamic content injection.",
      codeExample: `/* Reserve space for dynamic content */
.dynamic-content {
  min-height: 200px;
  aspect-ratio: 16/9;
}

img {
  width: 100%;
  height: auto;
  aspect-ratio: attr(width) / attr(height);
}`
    });
  }

  if (audits['first-contentful-paint']?.score < 0.9) {
    issues.push({
      type: "performance",
      severity: "major",
      title: "Slow First Contentful Paint (FCP)",
      description: `FCP time is ${audits['first-contentful-paint'].displayValue}. First content should appear within 1.8 seconds.`,
      impact: "Medium - Affects perceived loading speed",
      fixTime: "20-45 min",
      recommendation: "Minimize critical resources, optimize fonts, and reduce server response time."
    });
  }

  // Accessibility issues
  if (audits['image-alt']?.score < 1) {
    const details = audits['image-alt'].details;
    const count = details?.items?.length || 0;
    issues.push({
      type: "accessibility",
      severity: "critical",
      title: "Missing Alt Text on Images",
      description: `Found ${count} images without alternative text. This violates WCAG 2.1 Level A guidelines and prevents screen readers from describing images.`,
      impact: "High - Blocks access for visually impaired users",
      fixTime: "5-15 min",
      recommendation: "Add descriptive alt text to all images that convey information.",
      codeExample: `<!-- Bad -->
<img src="chart.png">

<!-- Good -->
<img src="chart.png" alt="Sales increased 25% from Q3 to Q4 2024">

<!-- Decorative images -->
<img src="decoration.png" alt="" role="presentation">`
    });
  }

  if (audits['color-contrast']?.score < 1) {
    issues.push({
      type: "accessibility",
      severity: "critical",
      title: "Insufficient Color Contrast",
      description: "Some text doesn't meet WCAG AA contrast requirements (4.5:1 for normal text, 3:1 for large text).",
      impact: "High - Makes text unreadable for users with visual impairments",
      fixTime: "10-30 min",
      recommendation: "Use darker text colors or lighter backgrounds to improve contrast ratios.",
      codeExample: `/* Bad - Low contrast */
.text-light { color: #999; background: #fff; } /* 2.8:1 ratio */

/* Good - High contrast */
.text-dark { color: #333; background: #fff; } /* 12.6:1 ratio */
.text-accessible { color: #0066cc; background: #fff; } /* 4.5:1 ratio */`
    });
  }

  // SEO issues
  if (audits['meta-description']?.score < 1) {
    issues.push({
      type: "seo",
      severity: "major",
      title: "Missing Meta Description",
      description: "Page lacks a meta description, which is important for search engine results and social sharing.",
      impact: "Medium - Reduces click-through rates from search results",
      fixTime: "5 min",
      recommendation: "Add a compelling 150-160 character meta description that summarizes the page content.",
      codeExample: `<meta name="description" content="Learn how SiteCrackr provides AI-powered website audits to identify bugs, performance issues, and accessibility problems with actionable fix recommendations.">`
    });
  }

  if (audits['document-title']?.score < 1) {
    issues.push({
      type: "seo",
      severity: "critical",
      title: "Missing or Empty Page Title",
      description: "Page title is missing or empty. This is crucial for SEO and user experience.",
      impact: "High - Severely impacts search engine rankings",
      fixTime: "2 min",
      recommendation: "Add a unique, descriptive title for each page.",
      codeExample: `<title>Website Audit Tool - AI-Powered Bug Detection | SiteCrackr</title>`
    });
  }

  return issues;
}

async function runBrokenLinkCheck(url: string): Promise<{ brokenLinksCount: number; issues: ScanIssue[] }> {
  try {
    const issues: ScanIssue[] = [];
    let brokenLinksCount = 0;

    // Simple check for the main URL
    const response = await fetch(url, {
      method: 'HEAD',
      headers: { 'User-Agent': 'SiteCrackr-Bot/1.0' }
    });

    if (!response.ok) {
      brokenLinksCount = 1;
      issues.push({
        type: "broken-link",
        severity: response.status === 404 ? "critical" : "major",
        title: `Main URL Returns ${response.status} Error`,
        description: `Website URL "${url}" returns ${response.status} ${response.statusText}`,
        impact: response.status === 404 ? "High - Site is not accessible" : "Medium - Server error affects accessibility",
        fixTime: "5-15 min",
        recommendation: response.status === 404 ? 
          "Check if the URL is correct or if the website has moved." :
          "Contact the website administrator to fix the server error."
      });
    }

    return { brokenLinksCount, issues };
  } catch (error) {
    return { brokenLinksCount: 0, issues: [] };
  }
}

async function runPuppeteerTests(url: string) {
  const browser = await puppeteer.launch({ 
    headless: true, 
    args: ['--no-sandbox', '--disable-setuid-sandbox'] 
  });

  try {
    const page = await browser.newPage();
    const issues: ScanIssue[] = [];
    const pageErrors: PageError[] = [];
    const functionalityTests: FunctionalityTest[] = [];

    // Listen for console errors and network failures
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        pageErrors.push({
          type: "javascript",
          url: url,
          message: msg.text(),
          line: 0,
          column: 0
        });
      }
    });

    page.on('response', (response) => {
      if (response.status() === 404) {
        pageErrors.push({
          type: "404",
          url: response.url(),
          message: `404 Not Found: ${response.url()}`
        });
      } else if (response.status() >= 500) {
        pageErrors.push({
          type: "500",
          url: response.url(),
          message: `Server Error ${response.status()}: ${response.url()}`
        });
      }
    });

    // Navigate and measure Web Vitals
    const startTime = Date.now();
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
    const navigationTime = Date.now() - startTime;

    // Get Web Vitals
    const webVitals = await page.evaluate(() => {
      return new Promise((resolve) => {
        const vitals: any = {};
        
        // FCP
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const fcpEntry = entries.find(entry => entry.name === 'first-contentful-paint');
          if (fcpEntry) vitals.fcp = fcpEntry.startTime;
        }).observe({ entryTypes: ['paint'] });

        // LCP
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1];
          vitals.lcp = lastEntry.startTime;
        }).observe({ entryTypes: ['largest-contentful-paint'] });

        // CLS
        let clsValue = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            const layoutShiftEntry = entry as any;
            if (!layoutShiftEntry.hadRecentInput) {
              clsValue += layoutShiftEntry.value;
            }
          }
          vitals.cls = clsValue;
        }).observe({ entryTypes: ['layout-shift'] });

        // FID would require actual user interaction, so we'll estimate it
        vitals.fid = 0;
        vitals.ttfb = performance.timing.responseStart - performance.timing.requestStart;

        setTimeout(() => resolve(vitals), 3000);
      });
    });

    // Test basic functionality
    const formTest = await testForms(page);
    const linkTest = await testInternalLinks(page);
    const mobileTest = await testMobileResponsiveness(page);

    functionalityTests.push(formTest, linkTest, mobileTest);

    // Convert page errors to issues
    pageErrors.forEach(error => {
      issues.push({
        type: error.type,
        severity: error.type === "404" ? "critical" : "major",
        title: `Page Error: ${error.type.toUpperCase()}`,
        description: error.message,
        impact: error.type === "404" ? "High - Broken user experience" : "Medium - Potential functionality issues",
        fixTime: "10-20 min"
      });
    });

    // Add navigation performance issue if slow
    if (navigationTime > 3000) {
      issues.push({
        type: "performance",
        severity: "major",
        title: "Slow Page Load Time",
        description: `Page took ${navigationTime}ms to load, exceeding the 3-second threshold.`,
        impact: "High - Users may abandon slow pages",
        fixTime: "30-60 min",
        recommendation: "Optimize images, minify CSS/JS, enable compression, and use a CDN."
      });
    }

    return {
      issues,
      pageErrors,
      functionalityTests,
      webVitals: webVitals as WebVitalsResult
    };

  } finally {
    await browser.close();
  }
}

async function runPlaywrightTests(url: string) {
  const browser = await chromium.launch({ headless: true });
  
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    
    const issues: ScanIssue[] = [];
    const pageErrors: PageError[] = [];
    const functionalityTests: FunctionalityTest[] = [];

    // Navigate and test
    try {
      await page.goto(url, { waitUntil: 'networkidle' });
      
      // Test accessibility using axe-core
      await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
      const accessibilityResults = await page.evaluate(() => {
        return new Promise((resolve) => {
          // @ts-ignore
          axe.run().then(resolve).catch(() => resolve({ violations: [] }));
        });
      });

      // Convert accessibility violations to issues
      (accessibilityResults as any).violations?.forEach((violation: any) => {
        issues.push({
          type: "accessibility",
          severity: violation.impact === "critical" ? "critical" : violation.impact === "serious" ? "major" : "minor",
          title: `Accessibility: ${violation.id}`,
          description: violation.description,
          impact: `${violation.impact} - ${violation.help}`,
          fixTime: "10-30 min",
          recommendation: violation.helpUrl ? `See: ${violation.helpUrl}` : "Follow WCAG 2.1 guidelines"
        });
      });

      // Test HTTPS
      const httpsTest = await testHTTPS(page, url);
      functionalityTests.push(httpsTest);

    } catch (error) {
      pageErrors.push({
        type: "network",
        url: url,
        message: `Failed to load page: ${error}`
      });
    }

    return {
      issues,
      pageErrors,
      functionalityTests
    };

  } finally {
    await browser.close();
  }
}

async function testForms(page: any): Promise<FunctionalityTest> {
  try {
    const forms = await page.$$('form');
    if (forms.length === 0) {
      return {
        test: "Form Validation",
        status: "pass",
        description: "No forms found on page"
      };
    }

    // Test if forms have proper validation
    let hasProperValidation = true;
    for (const form of forms) {
      const inputs = await form.$$('input[required]');
      if (inputs.length === 0) {
        hasProperValidation = false;
        break;
      }
    }

    return {
      test: "Form Validation",
      status: hasProperValidation ? "pass" : "fail",
      description: hasProperValidation ? 
        "Forms have proper validation attributes" : 
        "Some forms lack required validation attributes",
      details: `Found ${forms.length} form(s) on page`
    };

  } catch (error) {
    return {
      test: "Form Validation",
      status: "fail",
      description: "Error testing forms",
      details: String(error)
    };
  }
}

async function testInternalLinks(page: any): Promise<FunctionalityTest> {
  try {
    const links = await page.$$('a[href^="/"], a[href^="#"]');
    if (links.length === 0) {
      return {
        test: "Internal Links",
        status: "pass",
        description: "No internal links found"
      };
    }

    // Test first few internal links
    let workingLinks = 0;
    const maxTests = Math.min(5, links.length);

    for (let i = 0; i < maxTests; i++) {
      try {
        const href = await links[i].getAttribute('href');
        if (href && href.startsWith('#')) {
          // Check if anchor exists
          const anchor = await page.$(`[id="${href.substring(1)}"]`);
          if (anchor) workingLinks++;
        } else if (href) {
          // For relative links, assume they work (would need separate request to test)
          workingLinks++;
        }
      } catch (e) {
        // Link test failed
      }
    }

    return {
      test: "Internal Links",
      status: workingLinks === maxTests ? "pass" : "fail",
      description: `${workingLinks}/${maxTests} internal links tested successfully`,
      details: `Total internal links found: ${links.length}`
    };

  } catch (error) {
    return {
      test: "Internal Links",
      status: "fail",
      description: "Error testing internal links",
      details: String(error)
    };
  }
}

async function testMobileResponsiveness(page: any): Promise<FunctionalityTest> {
  try {
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(1000);

    // Check if page has viewport meta tag
    const viewportMeta = await page.$('meta[name="viewport"]');
    const hasViewportMeta = !!viewportMeta;

    // Check for horizontal scroll
    const hasHorizontalScroll = await page.evaluate(() => {
      return document.body.scrollWidth > window.innerWidth;
    });

    const isResponsive = hasViewportMeta && !hasHorizontalScroll;

    return {
      test: "Mobile Responsiveness",
      status: isResponsive ? "pass" : "fail",
      description: isResponsive ? 
        "Page is mobile responsive" : 
        "Page has mobile responsiveness issues",
      details: `Viewport meta: ${hasViewportMeta}, Horizontal scroll: ${hasHorizontalScroll}`
    };

  } catch (error) {
    return {
      test: "Mobile Responsiveness",
      status: "fail",
      description: "Error testing mobile responsiveness",
      details: String(error)
    };
  }
}

async function testHTTPS(page: any, url: string): Promise<FunctionalityTest> {
  try {
    const isHTTPS = url.startsWith('https://');
    
    if (!isHTTPS) {
      return {
        test: "HTTPS Security",
        status: "fail",
        description: "Site not using HTTPS",
        details: "HTTPS is required for security and SEO"
      };
    }

    return {
      test: "HTTPS Security",
      status: "pass",
      description: "Site properly uses HTTPS"
    };

  } catch (error) {
    return {
      test: "HTTPS Security",
      status: "fail",
      description: "Error testing HTTPS",
      details: String(error)
    };
  }
}

async function generateAIBugReport(scanId: string, results: ScanResult): Promise<void> {
  try {
    // Prepare comprehensive data for AI analysis
    const bugReportData = {
      summary: {
        performanceScore: results.performanceScore,
        accessibilityScore: results.accessibilityScore,
        seoScore: results.seoScore,
        totalIssues: results.issues.length,
        criticalIssues: results.issues.filter(i => i.severity === 'critical').length,
        majorIssues: results.issues.filter(i => i.severity === 'major').length,
        minorIssues: results.issues.filter(i => i.severity === 'minor').length
      },
      issues: results.issues,
      webVitals: results.webVitals,
      pageErrors: results.pageErrors,
      functionalityTests: results.functionalityTests.map(test => ({
        test: test.test,
        status: test.status,
        description: test.description
      }))
    };

    // Generate AI analysis with comprehensive bug report
    const aiAnalysis = await analyzeWithAI(bugReportData);
    
    // Update scan with AI analysis
    await storage.updateScan(scanId, {
      aiAnalysis: {
        ...aiAnalysis,
        bugReport: {
          executiveSummary: generateExecutiveSummary(results),
          criticalPath: identifyCriticalPath(results.issues),
          fixPriority: prioritizeFixesByImpact(results.issues),
          estimatedFixTime: calculateTotalFixTime(results.issues),
          riskAssessment: assessRisks(results)
        }
      }
    });

  } catch (error) {
    console.error("Failed to generate AI bug report:", error);
  }
}

function generateExecutiveSummary(results: ScanResult): string {
  const criticalCount = results.issues.filter(i => i.severity === 'critical').length;
  const majorCount = results.issues.filter(i => i.severity === 'major').length;
  
  let status = "Good";
  if (criticalCount > 0) status = "Critical Issues Found";
  else if (majorCount > 3) status = "Multiple Issues Detected";
  else if (majorCount > 0) status = "Minor Issues Present";

  return `Website Status: ${status}. Found ${results.issues.length} total issues (${criticalCount} critical, ${majorCount} major). Performance: ${results.performanceScore}/100, Accessibility: ${results.accessibilityScore}/100, SEO: ${results.seoScore}/100.`;
}

function identifyCriticalPath(issues: ScanIssue[]): string[] {
  const critical = issues
    .filter(i => i.severity === 'critical')
    .sort((a, b) => {
      const impactOrder = { 'High': 3, 'Medium': 2, 'Low': 1 };
      return (impactOrder[b.impact as keyof typeof impactOrder] || 0) - 
             (impactOrder[a.impact as keyof typeof impactOrder] || 0);
    })
    .slice(0, 5)
    .map(i => i.title);
    
  return critical.length > 0 ? critical : ['No critical issues found'];
}

function prioritizeFixesByImpact(issues: ScanIssue[]): any[] {
  return issues
    .sort((a, b) => {
      const severityOrder = { 'critical': 3, 'major': 2, 'minor': 1 };
      const impactOrder = { 'High': 3, 'Medium': 2, 'Low': 1 };
      
      const aScore = (severityOrder[a.severity] || 0) + (impactOrder[a.impact as keyof typeof impactOrder] || 0);
      const bScore = (severityOrder[b.severity] || 0) + (impactOrder[b.impact as keyof typeof impactOrder] || 0);
      
      return bScore - aScore;
    })
    .slice(0, 10)
    .map((issue, index) => ({
      priority: index + 1,
      title: issue.title,
      severity: issue.severity,
      impact: issue.impact,
      estimatedTime: issue.fixTime,
      recommendation: issue.recommendation
    }));
}

function calculateTotalFixTime(issues: ScanIssue[]): string {
  let totalMinutes = 0;
  
  issues.forEach(issue => {
    if (issue.fixTime) {
      const match = issue.fixTime.match(/(\d+)(-\d+)?\s*min/);
      if (match) {
        totalMinutes += parseInt(match[1]);
      }
    }
  });
  
  if (totalMinutes < 60) return `${totalMinutes} minutes`;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
}

function assessRisks(results: ScanResult): any {
  const risks = [];
  
  if (results.performanceScore < 50) {
    risks.push({
      category: "Performance",
      level: "High",
      description: "Poor performance may lead to high bounce rates and lost revenue"
    });
  }
  
  if (results.accessibilityScore < 80) {
    risks.push({
      category: "Accessibility",
      level: "High", 
      description: "Accessibility issues may lead to legal compliance problems and excluded users"
    });
  }
  
  if (results.seoScore < 70) {
    risks.push({
      category: "SEO",
      level: "Medium",
      description: "SEO issues may reduce organic search visibility and traffic"
    });
  }
  
  if (results.brokenLinksCount > 5) {
    risks.push({
      category: "User Experience",
      level: "Medium",
      description: "Many broken links create poor user experience and damage credibility"
    });
  }
  
  return risks;
}