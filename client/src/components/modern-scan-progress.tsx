import { useQuery } from "@tanstack/react-query";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";

interface ScanProgressProps {
  scanId: string | null;
}

export function ModernScanProgress({ scanId }: ScanProgressProps) {
  const { data: scan } = useQuery({
    queryKey: ["/api/scans", scanId],
    enabled: !!scanId,
    refetchInterval: (data) => {
      return data?.status === "completed" || data?.status === "failed" ? false : 2000;
    },
  });

  if (!scanId || !scan || scan.status === "completed" || scan.status === "failed") {
    return null;
  }

  const getProgressValue = (status: string) => {
    switch (status) {
      case "pending": return 10;
      case "running": return 65;
      case "analyzing": return 85;
      default: return 10;
    }
  };

  const getStatusMessage = (status: string) => {
    switch (status) {
      case "pending": return "Initializing scan...";
      case "running": return "Running comprehensive analysis...";
      case "analyzing": return "Processing AI recommendations...";
      default: return "Starting analysis...";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending": return "fas fa-clock";
      case "running": return "fas fa-cog fa-spin";
      case "analyzing": return "fas fa-brain";
      default: return "fas fa-play";
    }
  };

  const progressValue = getProgressValue(scan.status);

  return (
    <div className="max-w-3xl mx-auto">
      <Card className="gradient-card swiss-shadow border-0">
        <CardContent className="p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse-soft">
              <i className={`${getStatusIcon(scan.status)} text-white text-2xl`}></i>
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">
              Analyzing Website
            </h3>
            <p className="text-slate-600 font-medium">
              {getStatusMessage(scan.status)}
            </p>
          </div>

          <div className="space-y-4">
            <Progress value={progressValue} className="h-3" />
            
            <div className="flex justify-between text-sm text-slate-500">
              <span>Progress</span>
              <span>{progressValue}% complete</span>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-100">
            <div className="text-center">
              <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-2">
                <i className="fas fa-tachometer-alt text-green-600"></i>
              </div>
              <p className="text-xs text-slate-500">Performance</p>
            </div>
            <div className="text-center">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-2">
                <i className="fas fa-universal-access text-blue-600"></i>
              </div>
              <p className="text-xs text-slate-500">Accessibility</p>
            </div>
            <div className="text-center">
              <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center mx-auto mb-2">
                <i className="fas fa-search text-purple-600"></i>
              </div>
              <p className="text-xs text-slate-500">SEO</p>
            </div>
            <div className="text-center">
              <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center mx-auto mb-2">
                <i className="fas fa-robot text-orange-600"></i>
              </div>
              <p className="text-xs text-slate-500">AI Analysis</p>
            </div>
          </div>

          <div className="text-center mt-6">
            <p className="text-xs text-slate-400">
              This usually takes 30-60 seconds
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}