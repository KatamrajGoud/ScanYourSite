import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

interface HistoryScan {
  id: string;
  url: string;
  performanceScore?: number;
  accessibilityScore?: number;
  seoScore?: number;
  brokenLinksCount?: number;
  duration?: number;
  createdAt: string;
}

export function ScanHistory() {
  const { data: scans, isLoading } = useQuery<HistoryScan[]>({
    queryKey: ["/api/scans"],
  });

  if (isLoading) {
    return (
      <div className="mt-12">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-slate-900">Recent Scans</h3>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-slate-200 rounded mb-2"></div>
                <div className="h-3 bg-slate-200 rounded mb-4 w-1/2"></div>
                <div className="grid grid-cols-4 gap-4 mb-4">
                  {[1, 2, 3, 4].map((j) => (
                    <div key={j} className="text-center">
                      <div className="h-6 bg-slate-200 rounded mb-1"></div>
                      <div className="h-3 bg-slate-200 rounded"></div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const getScoreColor = (score?: number) => {
    if (!score) return "text-slate-400";
    if (score >= 90) return "text-green-600";
    if (score >= 75) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className="mt-12">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-slate-900">Recent Scans</h3>
        <Button variant="outline">
          View All History
        </Button>
      </div>
      
      {!scans || scans.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <i className="fas fa-history text-slate-300 text-4xl mb-4"></i>
            <h4 className="text-lg font-medium text-slate-500 mb-2">No scans yet</h4>
            <p className="text-slate-400">Start your first website analysis to see results here.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {scans.slice(0, 4).map((scan) => (
            <Card key={scan.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-medium text-slate-900 mb-1 truncate">
                      {scan.url.replace(/^https?:\/\//, "").replace(/^www\./, "")}
                    </h4>
                    <p className="text-sm text-slate-500">
                      {formatDate(scan.createdAt)}
                    </p>
                  </div>
                  <button className="text-slate-400 hover:text-slate-600">
                    <i className="fas fa-ellipsis-h"></i>
                  </button>
                </div>
                
                <div className="grid grid-cols-4 gap-4 mb-4">
                  <div className="text-center">
                    <div className={`text-lg font-semibold ${getScoreColor(scan.performanceScore)}`}>
                      {scan.performanceScore || 0}
                    </div>
                    <div className="text-xs text-slate-500">Perf</div>
                  </div>
                  <div className="text-center">
                    <div className={`text-lg font-semibold ${getScoreColor(scan.accessibilityScore)}`}>
                      {scan.accessibilityScore || 0}
                    </div>
                    <div className="text-xs text-slate-500">A11y</div>
                  </div>
                  <div className="text-center">
                    <div className={`text-lg font-semibold ${getScoreColor(scan.seoScore)}`}>
                      {scan.seoScore || 0}
                    </div>
                    <div className="text-xs text-slate-500">SEO</div>
                  </div>
                  <div className="text-center">
                    <div className={`text-lg font-semibold ${
                      (scan.brokenLinksCount || 0) === 0 ? "text-green-600" : "text-red-600"
                    }`}>
                      {scan.brokenLinksCount || 0}
                    </div>
                    <div className="text-xs text-slate-500">Issues</div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    <i className="fas fa-clock mr-1"></i>
                    {scan.duration ? `${scan.duration}s` : "N/A"}
                  </span>
                  <Link href={`/scan/${scan.id}`}>
                    <Button variant="link" className="text-blue-600 hover:text-blue-700 text-sm p-0">
                      View Report
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
