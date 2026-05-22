'use client';

import { useState, useRef } from 'react';
import { useUser } from '@/firebase';
import { uploadFileToCloudinary, validateImage } from '@/lib/storage';
import { Button } from '@/components/ui/button';
import { 
  UploadCloud, 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  XCircle,
  FileIcon
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface CloudinaryFileUploaderProps {
  folderName: string;
  onUploadComplete: (url: string) => void;
  label?: string;
  accept?: string;
  className?: string;
  type?: 'image' | 'file';
}

export function CloudinaryFileUploader({
  folderName,
  onUploadComplete,
  label = "Select Asset",
  accept = "*/*",
  className,
  type = 'image'
}: CloudinaryFileUploaderProps) {
  const { user } = useUser();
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
      toast({ variant: "destructive", title: "Access Denied", description: "Sign in required for asset anchoring." });
      return;
    }

    // 1. Validation
    if (type === 'image') {
      try {
        validateImage(file);
      } catch (err: any) {
        setError(err.message);
        toast({ variant: "destructive", title: "Validation Error", description: err.message });
        return;
      }
    }

    // 2. Upload
    setIsUploading(true);
    try {
      const publicUrl = await uploadFileToCloudinary(file, folderName);
      setUploadedFile(file);
      onUploadComplete(publicUrl);
      toast({ title: "Node Anchored", description: "Asset successfully transmitted to Cloudinary hub." });
    } catch (err: any) {
      setError(err.message);
      toast({ variant: "destructive", title: "Transmission Failed", description: err.message });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className={cn("w-full", className)}>
      <div 
        onClick={() => !isUploading && fileInputRef.current?.click()}
        className={cn(
          "relative min-h-[160px] border-2 border-dashed rounded-[2rem] p-8 transition-all duration-500 flex flex-col items-center justify-center text-center cursor-pointer group",
          isUploading ? "bg-primary/5 border-primary/40 animate-pulse" : 
          uploadedFile ? "bg-green-500/5 border-green-500/40" : 
          error ? "bg-destructive/5 border-destructive/40" :
          "bg-secondary/40 border-border hover:border-primary/50 hover:bg-secondary/60"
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
            <div className="relative">
              <Loader2 className="w-14 h-14 text-primary animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <UploadCloud className="w-5 h-5 text-primary opacity-40" />
              </div>
            </div>
            <div>
              <p className="text-sm font-black uppercase tracking-[0.2em] text-primary">Transmitting Binary</p>
              <p className="text-[10px] text-muted-foreground font-bold uppercase mt-1">Durable Cloud Hub</p>
            </div>
          </div>
        ) : uploadedFile ? (
          <div className="space-y-4 flex flex-col items-center">
            <div className="w-16 h-16 bg-green-500/10 rounded-2xl flex items-center justify-center shadow-inner scale-in-center">
               <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
            <div className="max-w-[200px]">
              <p className="text-sm font-black uppercase tracking-tight text-green-600">Asset Synchronized</p>
              <p className="text-[9px] text-muted-foreground font-bold truncate mt-1">{uploadedFile.name}</p>
            </div>
            {type === 'image' && (
              <div className="w-12 h-12 rounded-lg overflow-hidden border border-border">
                <img src={URL.createObjectURL(uploadedFile)} className="w-full h-full object-cover" />
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="w-16 h-16 bg-card rounded-[1.5rem] flex items-center justify-center shadow-md group-hover:scale-110 group-hover:shadow-xl transition-all duration-500 mb-4">
               {type === 'image' ? <UploadCloud className="w-8 h-8 text-primary" /> : <FileIcon className="w-8 h-8 text-primary" />}
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-black uppercase tracking-widest text-foreground group-hover:text-primary transition-colors">{label}</h4>
              <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-tight opacity-60 px-6">
                JPG, PNG, WebP • Max 5MB
              </p>
            </div>
            {error && (
              <div className="mt-4 flex items-center gap-2 text-destructive text-[10px] font-bold uppercase tracking-tight bg-destructive/10 px-4 py-1.5 rounded-full">
                <AlertCircle className="w-3.5 h-3.5" /> {error}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
