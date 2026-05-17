'use client';

import { useState, useRef } from 'react';
import { useUser } from '@/firebase';
import { uploadFileToCloudinary } from '@/lib/storage';
import { Button } from '@/components/ui/button';
import { 
  UploadCloud, 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  XCircle
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface CloudinaryFileUploaderProps {
  folderName: string;
  onUploadComplete: (url: string) => void;
  label?: string;
  accept?: string;
  className?: string;
}

export function CloudinaryFileUploader({
  folderName,
  onUploadComplete,
  label = "Select File",
  accept = "*/*",
  className
}: CloudinaryFileUploaderProps) {
  const { user, loading: authLoading } = useUser();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploadedFile(null);

    if (!user) {
      toast({ variant: "destructive", title: "Access Denied", description: "Sign in required." });
      return;
    }

    setIsUploading(true);

    try {
      const publicUrl = await uploadFileToCloudinary(file, folderName);
      setUploadedFile(file);
      onUploadComplete(publicUrl);
      toast({ title: "Upload Successful", description: "File is now live on Cloudinary." });
    } catch (err: any) {
      setError(err.message);
      toast({ variant: "destructive", title: "Upload Error", description: err.message });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className={cn("w-full", className)}>
      <div 
        onClick={() => !isUploading && fileInputRef.current?.click()}
        className={cn(
          "relative min-h-[160px] border-2 border-dashed rounded-[2rem] p-6 transition-all duration-300 flex flex-col items-center justify-center text-center cursor-pointer",
          isUploading ? "bg-primary/5 border-primary/40" : 
          uploadedFile ? "bg-green-500/5 border-green-500/40" : 
          "bg-secondary/40 border-border hover:border-primary/50"
        )}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept={accept} 
          onChange={handleFileChange} 
          disabled={isUploading}
        />

        {isUploading ? (
          <div className="space-y-4 flex flex-col items-center">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <p className="text-sm font-black uppercase tracking-widest text-primary">Uploading to Cloudinary</p>
          </div>
        ) : uploadedFile ? (
          <div className="space-y-3 flex flex-col items-center">
            <CheckCircle2 className="w-10 h-10 text-green-600" />
            <p className="text-sm font-black uppercase text-green-600">Asset Ready</p>
          </div>
        ) : (
          <>
            <UploadCloud className="w-10 h-10 text-primary mb-4" />
            <h4 className="text-sm font-black uppercase tracking-widest">{label}</h4>
          </>
        )}
      </div>
    </div>
  );
}
