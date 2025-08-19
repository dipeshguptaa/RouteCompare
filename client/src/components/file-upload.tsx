import { useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Upload, File, CheckCircle } from "lucide-react";

interface FileUploadProps {
  platform: 'desidime' | 'pepper';
  onUpload: (file: { id: string; name: string; platform: string }) => void;
  uploadedFile?: { id: string; name: string; platform: string } | null;
  'data-testid'?: string;
}

export default function FileUpload({ platform, onUpload, uploadedFile, 'data-testid': testId }: FileUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const { toast } = useToast();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('platform', platform);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Upload failed');
      }

      return response.json();
    },
    onSuccess: (data) => {
      onUpload(data);
      toast({
        title: "Success",
        description: `${platform} routes.rb uploaded successfully`,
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

  const handleFileSelect = (file: File) => {
    if (!file.name.endsWith('.rb')) {
      toast({
        title: "Error",
        description: "Please select a .rb file",
        variant: "destructive",
      });
      return;
    }

    uploadMutation.mutate(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const colorClass = platform === 'desidime' ? 'blue' : 'orange';

  if (uploadedFile) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-4" data-testid={`${testId}-success`}>
        <div className="flex items-center">
          <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
          <div className="flex-1">
            <p className="text-sm font-medium text-green-800">{uploadedFile.name}</p>
            <p className="text-xs text-green-600">Uploaded successfully</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onUpload(null as any)}
            data-testid={`button-remove-${platform}`}
          >
            Remove
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
        isDragOver || uploadMutation.isPending
          ? `border-${colorClass}-500 bg-${colorClass}-50`
          : `border-slate-300 hover:border-${colorClass}-500`
      }`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={handleClick}
      data-testid={testId}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".rb"
        onChange={handleFileChange}
        className="hidden"
        data-testid={`input-file-${platform}`}
      />
      
      <div className="space-y-2">
        <div className={`mx-auto w-12 h-12 bg-${colorClass}-50 rounded-lg flex items-center justify-center`}>
          {uploadMutation.isPending ? (
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          ) : (
            <Upload className={`w-6 h-6 text-${colorClass}-600`} />
          )}
        </div>
        <div>
          <p className="text-sm text-slate-600">
            {uploadMutation.isPending 
              ? `Uploading ${platform} routes.rb...`
              : `Drop your ${platform} routes.rb file here`
            }
          </p>
          <p className="text-xs text-slate-500">or click to browse</p>
        </div>
      </div>
    </div>
  );
}
