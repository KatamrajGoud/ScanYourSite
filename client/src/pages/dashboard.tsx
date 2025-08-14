import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { UrlInputForm } from "@/components/url-input-form";
import { ScanProgress } from "@/components/scan-progress";
import { EnhancedScanResults } from "@/components/enhanced-scan-results";
import { ScanHistory } from "@/components/scan-history";
import { Card, CardContent } from "@/components/ui/card";

export default function Dashboard() {
  const [currentScanId, setCurrentScanId] = useState<string | null>(null);

  const { data: currentScan } = useQuery({
    queryKey: ["/api/scans", currentScanId],
    enabled: !!currentScanId,
    refetchInterval: (data) => {
      // Stop polling when scan is completed
      return data?.status === "completed" ? false : 2000;
    },
  });

  const handleScanStart = (scanId: string) => {
    setCurrentScanId(scanId);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <UrlInputForm onScanStart={handleScanStart} />

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-search text-blue-600 text-xl"></i>
                </div>
                <span className="text-3xl font-bold text-slate-900">2,847</span>
              </div>
              <h3 className="font-semibold text-slate-900 mb-1">Sites Analyzed</h3>
              <p className="text-slate-600 text-sm">Comprehensive audits completed</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-bug text-green-600 text-xl"></i>
                </div>
                <span className="text-3xl font-bold text-slate-900">18,394</span>
              </div>
              <h3 className="font-semibold text-slate-900 mb-1">Issues Detected</h3>
              <p className="text-slate-600 text-sm">With AI-powered fix suggestions</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-download text-purple-600 text-xl"></i>
                </div>
                <span className="text-3xl font-bold text-slate-900">1,629</span>
              </div>
              <h3 className="font-semibold text-slate-900 mb-1">PDF Reports</h3>
              <p className="text-slate-600 text-sm">Professional reports exported</p>
            </CardContent>
          </Card>
        </div>

        <ScanProgress scanId={currentScanId} />

        {currentScan && currentScan.status === "completed" && (
          <div className="mb-12">
            <EnhancedScanResults scan={currentScan} />
          </div>
        )}

        <ScanHistory />
      </main>

      <Footer />
    </div>
  );
}
