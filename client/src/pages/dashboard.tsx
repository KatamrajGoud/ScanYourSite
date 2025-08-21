import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { UrlInputForm } from "@/components/url-input-form";
import { ModernScanProgress } from "@/components/modern-scan-progress";
import { EnhancedScanResults } from "@/components/enhanced-scan-results";
import { ScanHistory } from "@/components/scan-history";
import { Card, CardContent } from "@/components/ui/card";

export default function Dashboard() {
  const [currentScanId, setCurrentScanId] = useState<string | null>(null);
  const [hasScanned, setHasScanned] = useState(false);

  // Get all scans
  const { data: scans = [] } = useQuery({
    queryKey: ['/api/scans'],
    refetchInterval: currentScanId ? 2000 : false, // Poll while scanning
  });

  const currentScan = currentScanId 
    ? scans.find((scan: any) => scan.id === currentScanId)
    : null;

  // Clear currentScanId when scan is completed
  useEffect(() => {
    if (currentScan && (currentScan.status === "completed" || currentScan.status === "failed")) {
      setHasScanned(true);
      setTimeout(() => {
        setCurrentScanId(null);
      }, 1000);
    }
  }, [currentScan]);

  const handleScanStart = (scanId: string) => {
    setCurrentScanId(scanId);
    setHasScanned(false);
  };

  const totalIssues = scans.reduce((total: number, scan: any) => total + (scan.issues?.length || 0), 0);
  const completedScans = scans.filter((scan: any) => scan.status === "completed").length;

  return (
    <div className="min-h-screen bg-white">
      <Header />
      
      {/* Hero Section */}
      <div className="gradient-hero py-24">
        <div className="max-w-4xl mx-auto px-6 sm:px-8 text-center">
          <div className="animate-float">
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-slate-900 mb-8 tracking-tight leading-none">
              Test Your Website
              <br />
              <span className="bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent">
                In Seconds
              </span>
            </h1>
          </div>
          
          <p className="text-xl md:text-2xl text-slate-600 mb-16 max-w-3xl mx-auto font-light leading-relaxed">
            Get instant AI-powered website analysis with detailed bug reports and actionable fix recommendations
          </p>

          {/* Centered URL Input */}
          <div className="max-w-2xl mx-auto mb-20">
            <UrlInputForm onScanStart={handleScanStart} />
          </div>
        </div>
      </div>

      {/* Scan Progress */}
      {currentScanId && (
        <div className="py-12 bg-white border-t border-slate-100">
          <ModernScanProgress scanId={currentScanId} />
        </div>
      )}

      {/* Results Section - Only show after scan completion */}
      {currentScan && currentScan.status === "completed" && (
        <div className="py-12 bg-slate-50">
          <div className="max-w-7xl mx-auto px-6 sm:px-8">
            <EnhancedScanResults scan={currentScan} />
          </div>
        </div>
      )}

      {/* Statistics Cards - Only show with real data after first scan */}
      {hasScanned && scans.length > 0 && (
        <div className="py-20 bg-white">
          <div className="max-w-6xl mx-auto px-6 sm:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-slide-up">
              <Card className="gradient-card swiss-shadow hover:swiss-shadow-lg transition-all duration-300 border-0">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <i className="fas fa-globe text-white text-2xl"></i>
                  </div>
                  <h3 className="text-3xl font-bold text-slate-900 mb-3">{scans.length}</h3>
                  <p className="text-slate-600 font-medium">Sites Analyzed</p>
                </CardContent>
              </Card>

              <Card className="gradient-card swiss-shadow hover:swiss-shadow-lg transition-all duration-300 border-0">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <i className="fas fa-bug text-white text-2xl"></i>
                  </div>
                  <h3 className="text-3xl font-bold text-slate-900 mb-3">{totalIssues}</h3>
                  <p className="text-slate-600 font-medium">Issues Detected</p>
                </CardContent>
              </Card>

              <Card className="gradient-card swiss-shadow hover:swiss-shadow-lg transition-all duration-300 border-0">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <i className="fas fa-file-chart-line text-white text-2xl"></i>
                  </div>
                  <h3 className="text-3xl font-bold text-slate-900 mb-3">{completedScans}</h3>
                  <p className="text-slate-600 font-medium">Reports Generated</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      )}

      {/* Recent Scans Section - Only show if there are completed scans */}
      {scans.length > 0 && (
        <div className="py-20 bg-slate-50">
          <div className="max-w-7xl mx-auto px-6 sm:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-slate-900 mb-6 tracking-tight">
                Recent Analysis
              </h2>
              <p className="text-lg text-slate-600 max-w-2xl mx-auto font-light">
                Track your website improvements and performance over time
              </p>
            </div>
            <ScanHistory />
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}