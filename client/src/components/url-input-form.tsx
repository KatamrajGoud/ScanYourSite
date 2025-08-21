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
      return apiRequest("/api/scans", {
        method: "POST",
        body: JSON.stringify({ url }),
      });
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
    <div className="w-full">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="relative">
          <Input
            type="url"
            placeholder="Enter your website URL (e.g., example.com)"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="h-16 px-6 text-lg bg-white/90 backdrop-blur border-2 border-slate-200 rounded-2xl swiss-shadow focus:border-blue-400 focus:swiss-shadow-lg transition-all duration-200 placeholder:text-slate-400"
            disabled={createScanMutation.isPending}
            required
          />
          <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
            <i className="fas fa-globe text-slate-400 text-lg"></i>
          </div>
        </div>

        <Button 
          type="submit" 
          disabled={createScanMutation.isPending}
          className="w-full h-16 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white text-lg font-semibold rounded-2xl swiss-shadow-lg hover:swiss-shadow-xl transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
        >
          {createScanMutation.isPending ? (
            <>
              <div className="animate-pulse-soft mr-3">
                <i className="fas fa-cog fa-spin text-xl"></i>
              </div>
              Running Analysis...
            </>
          ) : (
            <>
              <i className="fas fa-play mr-3 text-xl"></i>
              Test Run
            </>
          )}
        </Button>
      </form>

      <p className="text-center text-slate-500 mt-6 font-light">
        Comprehensive AI-powered analysis including performance, accessibility, SEO, and bug detection
      </p>
    </div>
  );
}
