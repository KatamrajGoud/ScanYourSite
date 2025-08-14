import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface UrlInputFormProps {
  onScanStart: (scanId: string) => void;
}

export function UrlInputForm({ onScanStart }: UrlInputFormProps) {
  const [url, setUrl] = useState("");
  const { toast } = useToast();

  const createScanMutation = useMutation({
    mutationFn: async (url: string) => {
      const response = await apiRequest("POST", "/api/scans", { url });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Scan Started",
        description: "Your website analysis has begun. This may take 30-60 seconds.",
      });
      onScanStart(data.id);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to start scan. Please check the URL and try again.",
        variant: "destructive",
      });
    },
  });

  const validateUrl = (url: string): boolean => {
    try {
      new URL(url);
      return url.startsWith("http://") || url.startsWith("https://");
    } catch {
      return false;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!url.trim()) {
      toast({
        title: "Error",
        description: "Please enter a website URL.",
        variant: "destructive",
      });
      return;
    }

    if (!validateUrl(url)) {
      toast({
        title: "Invalid URL",
        description: "Please enter a valid URL starting with http:// or https://",
        variant: "destructive",
      });
      return;
    }

    createScanMutation.mutate(url);
  };

  return (
    <div className="text-center mb-12">
      <h2 className="text-4xl font-bold text-slate-900 mb-4">
        AI-Powered Website Analysis
      </h2>
      <p className="text-xl text-slate-600 mb-8 max-w-3xl mx-auto">
        Get detailed reports on bugs, performance issues, and accessibility problems with AI-driven fix recommendations
      </p>
      
      <form onSubmit={handleSubmit} className="max-w-2xl mx-auto">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <Input
              type="url"
              placeholder="Enter website URL (e.g., https://example.com)"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full px-4 py-3 text-lg"
              disabled={createScanMutation.isPending}
            />
          </div>
          <Button
            type="submit"
            size="lg"
            className="bg-blue-600 text-white px-8 py-3 hover:bg-blue-700 font-semibold text-lg shadow-lg hover:shadow-xl"
            disabled={createScanMutation.isPending}
          >
            {createScanMutation.isPending ? (
              <>
                <i className="fas fa-spinner animate-spin mr-2"></i>
                Starting...
              </>
            ) : (
              <>
                <i className="fas fa-play mr-2"></i>
                Test Run
              </>
            )}
          </Button>
        </div>
        <p className="text-sm text-slate-500 mt-3">
          <i className="fas fa-shield-alt mr-1"></i>
          No registration required • Free unlimited basic scans
        </p>
      </form>
    </div>
  );
}
