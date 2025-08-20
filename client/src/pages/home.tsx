import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import FileUpload from "@/components/file-upload";
import ComparisonResults from "@/components/comparison-results";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Download } from "lucide-react";
import { ComparisonResult } from "@shared/schema";

interface UploadedFile {
  id: string;
  name: string;
  platform: string;
}

interface ComparisonResponse extends ComparisonResult {
  id: string;
}

export default function Home() {
  const [projectAFile, setProjectAFile] = useState<UploadedFile | null>(null);
  const [projectBFile, setProjectBFile] = useState<UploadedFile | null>(null);
  const [projectAName, setProjectAName] = useState("Project A");
  const [projectBName, setProjectBName] = useState("Project B");
  const [searchQuery, setSearchQuery] = useState("");
  const [methodFilter, setMethodFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const { toast } = useToast();

  // Compare routes mutation
  const compareMutation = useMutation({
    mutationFn: async (): Promise<ComparisonResponse> => {
      if (!projectAFile || !projectBFile) {
        throw new Error("Both files are required");
      }
      
      const response = await apiRequest("POST", "/api/compare", {
        projectAFileId: projectAFile.id,
        projectBFileId: projectBFile.id,
      });
      return response.json();
    },
    onSuccess: (data: ComparisonResponse) => {
      queryClient.setQueryData(["/api/comparison"], data);
      toast({
        title: "Success",
        description: "Routes compared successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Get latest comparison
  const { data: comparisonData, isLoading } = useQuery<ComparisonResponse>({
    queryKey: ["/api/comparison"],
    enabled: false, // Will be populated by mutation success
  });

  const handleAnalyzeRoutes = () => {
    if (!projectAFile || !projectBFile) {
      toast({
        title: "Error", 
        description: "Please upload both project routes files",
        variant: "destructive",
      });
      return;
    }
    compareMutation.mutate();
  };

  const handleExportCSV = async () => {
    if (!comparisonData?.id) return;
    
    try {
      const response = await fetch(`/api/export/csv/${comparisonData.id}`);
      if (!response.ok) throw new Error("Export failed");
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `routes-comparison-${comparisonData.id}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Success",
        description: "CSV exported successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to export CSV",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">R</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">Rails Routes Comparator</h1>
                <p className="text-sm text-slate-600">Compare any two Rails application routes.rb files</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                variant="outline" 
                size="sm"
                data-testid="button-documentation"
              >
                Documentation
              </Button>
              <Button 
                size="sm"
                onClick={handleExportCSV}
                disabled={!comparisonData}
                data-testid="button-export"
              >
                <Download className="w-4 h-4 mr-2" />
                Export Results
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* File Upload Section */}
        <Card className="mb-8" data-testid="card-upload">
          <CardHeader>
            <CardTitle>Upload Routes Files</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="Project A Name"
                    value={projectAName}
                    onChange={(e) => setProjectAName(e.target.value)}
                    className="flex-1"
                    data-testid="input-project-a-name"
                  />
                </div>
                <FileUpload
                  platform={projectAName}
                  onUpload={setProjectAFile}
                  uploadedFile={projectAFile}
                  data-testid="upload-project-a"
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="Project B Name"
                    value={projectBName}
                    onChange={(e) => setProjectBName(e.target.value)}
                    className="flex-1"
                    data-testid="input-project-b-name"
                  />
                </div>
                <FileUpload
                  platform={projectBName}
                  onUpload={setProjectBFile}
                  uploadedFile={projectBFile}
                  data-testid="upload-project-b"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-center">
              <Button
                onClick={handleAnalyzeRoutes}
                disabled={!projectAFile || !projectBFile || compareMutation.isPending}
                data-testid="button-analyze"
              >
                {compareMutation.isPending ? "Analyzing..." : "Analyze & Compare Routes"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Comparison Results */}
        {comparisonData && (
          <>
            {/* Filter and Search */}
            <Card className="mb-6" data-testid="card-filters">
              <CardContent className="pt-4">
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                  <div className="flex-1 relative">
                    <Input
                      type="text"
                      placeholder="Search routes..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                      data-testid="input-search"
                    />
                    <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                    </svg>
                  </div>
                  <div className="flex gap-2">
                    <Select value={methodFilter} onValueChange={setMethodFilter} data-testid="select-method">
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Methods</SelectItem>
                        <SelectItem value="GET">GET</SelectItem>
                        <SelectItem value="POST">POST</SelectItem>
                        <SelectItem value="PATCH">PATCH</SelectItem>
                        <SelectItem value="DELETE">DELETE</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={typeFilter} onValueChange={setTypeFilter} data-testid="select-type">
                      <SelectTrigger className="w-36">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="resource">Resources</SelectItem>
                        <SelectItem value="custom">Custom Routes</SelectItem>
                        <SelectItem value="namespace">Namespaces</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <ComparisonResults
              data={comparisonData}
              searchQuery={searchQuery}
              methodFilter={methodFilter}
              typeFilter={typeFilter}
            />
          </>
        )}

        {isLoading && (
          <div className="flex justify-center items-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-slate-600">Loading comparison results...</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
