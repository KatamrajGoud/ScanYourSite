import { useQuery } from "@tanstack/react-query";

interface ScanProgressProps {
  scanId: string | null;
}

interface AnalysisStep {
  id: string;
  title: string;
  status: "completed" | "running" | "pending";
  progress: number;
}

export function ScanProgress({ scanId }: ScanProgressProps) {
  const { data: scan } = useQuery({
    queryKey: ["/api/scans", scanId],
    enabled: !!scanId,
    refetchInterval: 2000, // Poll every 2 seconds
  });

  if (!scanId || !scan) {
    return null;
  }

  const getAnalysisSteps = (): AnalysisStep[] => {
    const status = scan.status;
    
    return [
      {
        id: "broken-links",
        title: "Broken Link Detection",
        status: "completed",
        progress: 100,
      },
      {
        id: "performance",
        title: "Performance Audit", 
        status: status === "running" ? "running" : status === "completed" ? "completed" : "pending",
        progress: status === "running" ? 75 : status === "completed" ? 100 : 0,
      },
      {
        id: "accessibility",
        title: "Accessibility Check",
        status: status === "completed" ? "completed" : "pending",
        progress: status === "completed" ? 100 : 0,
      },
      {
        id: "ai-analysis",
        title: "AI Analysis",
        status: status === "completed" && scan.aiAnalysis ? "completed" : "pending",
        progress: status === "completed" && scan.aiAnalysis ? 100 : 0,
      },
    ];
  };

  const steps = getAnalysisSteps();

  if (scan.status === "completed") {
    return null;
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 mb-8">
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <i className="fas fa-cog animate-spin text-blue-600 text-2xl"></i>
        </div>
        <h3 className="text-xl font-semibold text-slate-900 mb-2">Analyzing Website</h3>
        <p className="text-slate-600">{scan.url}</p>
      </div>
      
      <div className="max-w-2xl mx-auto space-y-4">
        {steps.map((step) => (
          <div key={step.id} className="flex items-center space-x-4">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
              step.status === "completed" ? "bg-blue-600" : 
              step.status === "running" ? "bg-blue-600 animate-pulse" : 
              "bg-slate-200"
            }`}>
              {step.status === "completed" ? (
                <i className="fas fa-check text-white text-sm"></i>
              ) : step.status === "running" ? (
                <i className="fas fa-cog animate-spin text-white text-sm"></i>
              ) : (
                <i className="fas fa-circle text-slate-400 text-sm"></i>
              )}
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-center mb-1">
                <span className={`font-medium ${
                  step.status === "pending" ? "text-slate-500" : "text-slate-900"
                }`}>
                  {step.title}
                </span>
                <span className={`text-sm ${
                  step.status === "pending" ? "text-slate-400" : "text-slate-500"
                }`}>
                  {step.status === "completed" ? "Completed" : 
                   step.status === "running" ? "In Progress..." : 
                   "Pending"}
                </span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-300 ${
                    step.status === "pending" ? "bg-slate-300" : "bg-blue-600"
                  }`}
                  style={{ width: `${step.progress}%` }}
                ></div>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="text-center mt-6">
        <p className="text-sm text-slate-500">
          <i className="fas fa-clock mr-1"></i>
          Estimated time: 30-60 seconds
        </p>
      </div>
    </div>
  );
}
