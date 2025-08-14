interface AIAnalysis {
  summary: string;
  prioritizedFixes: Array<{
    issue: string;
    explanation: string;
    severity: string;
    steps: string[];
    codeExample?: string;
    resources: string[];
  }>;
  rootCauses: Array<{
    cause: string;
    affectedIssues: string[];
    impact: string;
  }>;
}

export async function analyzeWithAI(issues: any[]): Promise<AIAnalysis> {
  const apiKey = process.env.DEEPSEEK_API_KEY || process.env.VITE_DEEPSEEK_API_KEY || "default_key";
  
  if (!apiKey || apiKey === "default_key") {
    console.warn("No DeepSeek API key provided, returning mock analysis");
    return generateMockAnalysis(issues);
  }

  const prompt = createAnalysisPrompt(issues);

  try {
    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          {
            role: "system",
            content: `You are a world-class web QA expert. You receive structured JSON containing audit results. 
For each bug:
  1. Explain the problem in plain English.
  2. Rate the severity (Critical, Major, Minor).
  3. Suggest prioritized fixes with code examples.
  4. Link to relevant docs.
Return your analysis as a structured JSON object.`
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 2000
      })
    });

    if (!response.ok) {
      throw new Error(`DeepSeek API error: ${response.statusText}`);
    }

    const data = await response.json();
    const aiResponse = data.choices[0]?.message?.content;

    if (!aiResponse) {
      throw new Error("No response from DeepSeek API");
    }

    // Parse the AI response
    const analysis = JSON.parse(aiResponse);
    return analysis;

  } catch (error) {
    console.error("DeepSeek AI analysis failed:", error);
    return generateMockAnalysis(issues);
  }
}

function createAnalysisPrompt(issues: any[]): string {
  return `Analyze the following website audit issues and provide detailed, actionable fix recommendations:

${JSON.stringify(issues, null, 2)}

Please provide:
1. A summary of the overall website health
2. Prioritized fix recommendations for each issue with step-by-step instructions
3. Code examples where applicable
4. Root cause analysis grouping related issues
5. Impact assessment for each fix

Return the analysis as a JSON object with the following structure:
{
  "summary": "Overall assessment...",
  "prioritizedFixes": [
    {
      "issue": "Issue title",
      "explanation": "Plain English explanation",
      "severity": "Critical|Major|Minor",
      "steps": ["Step 1", "Step 2", ...],
      "codeExample": "Optional code snippet",
      "resources": ["Link 1", "Link 2", ...]
    }
  ],
  "rootCauses": [
    {
      "cause": "Root cause description",
      "affectedIssues": ["Issue 1", "Issue 2"],
      "impact": "Impact description"
    }
  ]
}`;
}

function generateMockAnalysis(issues: any[]): AIAnalysis {
  return {
    summary: `Analyzed ${issues.length} issues. Major performance and accessibility concerns detected that require immediate attention.`,
    prioritizedFixes: issues.map(issue => ({
      issue: issue.title,
      explanation: `${issue.description} This issue affects user experience and should be addressed promptly.`,
      severity: issue.severity,
      steps: [
        "Identify the root cause of the issue",
        "Implement the recommended fix",
        "Test the changes thoroughly",
        "Monitor performance after deployment"
      ],
      codeExample: issue.type === "accessibility" ? 
        `<img src="image.jpg" alt="Descriptive text about the image content">` :
        `/* Optimize performance by reducing resource size */`,
      resources: [
        "https://web.dev/performance/",
        "https://www.w3.org/WAI/WCAG21/quickref/"
      ]
    })),
    rootCauses: [
      {
        cause: "Unoptimized images and resources",
        affectedIssues: issues.filter(i => i.type === "performance").map(i => i.title),
        impact: "Significantly impacts page load times and user experience"
      },
      {
        cause: "Missing accessibility attributes",
        affectedIssues: issues.filter(i => i.type === "accessibility").map(i => i.title),
        impact: "Prevents users with disabilities from accessing content"
      }
    ]
  };
}
