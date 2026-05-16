'use client';

import { useState, useRef } from 'react';
import { useUser } from '@/firebase';
import { uploadFileToSupabase } from '@/lib/storage';
import { Button } from '@/components/ui/button';
import { 
  UploadCloud, 
  Loader2, 
  CheckCircle2, 
  FileIcon,
  AlertCircle,
  XCircle
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface SupabaseFileUploaderProps {
  bucketName: 'exams' | 'courses' | 'materials' | 'sessions' | 'avatars';
  onUploadComplete: (url: string) => void;
  label?: string;
  accept?: string;
  className?: string;
}

/**
 * Reusable File Uploader Component
 * Logic: Validates Firebase session -> Uploads to Supabase -> Returns URL to parent
 */
export function SupabaseFileUploader({
  bucketName,
  onUploadComplete,
  label = "Select File",
  accept = "*/*",
  className
}: SupabaseFileUploaderProps) {
  const { user, loading: authLoading } = useUser();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset states
    setError(null);
    setUploadedFile(null);

    // 1. Security Check (Frontend Gatekeeping)
    if (!user) {
      const msg = "Please sign in to upload assets.";
      setError(msg);
      toast({ variant: "destructive", title: "Access Denied", description: msg });
      return;
    }

    setIsUploading(true);

    try {
      // 2. Call Utility
      const publicUrl = await uploadFileToSupabase(bucketName, file);

      // 3. Update UI on Success
      setUploadedFile(file);
      onUploadComplete(publicUrl);
      toast({
        title: "Upload Successful",
        description: `${file.name} is now hosted in the ${bucketName} hub.`
      });
    } catch (err: any) {
      const errorMsg = err.message || "Upload failed during network transmission.";
      setError(errorMsg);
      toast({
        variant: "destructive",
        title: "Transmission Error",
        description: errorMsg
      });
    } finally {
      setIsUploading(false);
    }
  };

  const triggerClick = () => {
    if (isUploading) return;
    fileInputRef.current?.click();
  };

  return (
    <div className={cn("w-full max-w-md", className)}>
      <div 
        onClick={triggerClick}
        className={cn(
          "relative min-h-[160px] border-2 border-dashed rounded-[2rem] p-6 transition-all duration-300 flex flex-col items-center justify-center text-center cursor-pointer group",
          isUploading ? "bg-primary/5 border-primary/40" : 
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
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <div>
              <p className="text-sm font-black uppercase tracking-widest text-primary">Encrypting & Sending</p>
              <p className="text-[10px] text-muted-foreground font-bold uppercase mt-1">Bucket: {bucketName}</p>
            </div>
          </div>
        ) : uploadedFile ? (
          <div className="space-y-3 flex flex-col items-center">
            <div className="w-14 h-14 bg-green-500/10 rounded-2xl flex items-center justify-center shadow-inner">
               <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
            <div className="max-w-[200px]">
              <p className="text-sm font-black uppercase tracking-tight text-green-600">Asset Synchronized</p>
              <p className="text-[10px] text-muted-foreground font-bold truncate mt-1">{uploadedFile.name}</p>
            </div>
            <p className="text-[9px] font-black text-primary uppercase tracking-widest hover:underline mt-2">Replace Asset</p>
          </div>
        ) : (
          <>
            <div className="w-16 h-16 bg-card rounded-[1.5rem] flex items-center justify-center shadow-md group-hover:scale-110 group-hover:shadow-xl transition-all duration-500 mb-4">
               <UploadCloud className="w-8 h-8 text-primary" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-black uppercase tracking-widest text-foreground">{label}</h4>
              <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-tight">
                Max 50MB • Secured by Firebase Session
              </p>
            </div>
            {error && (
              <div className="mt-4 flex items-center gap-2 text-destructive text-[10px] font-bold uppercase tracking-tight bg-destructive/10 px-3 py-1 rounded-full">
                <XCircle className="w-3 h-3" /> {error}
              </div>
            )}
          </>
        )}

        {/* Lock Overlay for Guests */}
        {!user && !authLoading && (
          <div className="absolute inset-0 bg-background/90 backdrop-blur-[2px] rounded-[2rem] flex flex-col items-center justify-center p-6 text-center gap-3 z-10 animate-in fade-in duration-300">
             <AlertCircle className="w-8 h-8 text-amber-500" />
             <p className="text-xs font-black uppercase tracking-tight text-foreground">Secure Hub Locked</p>
             <p className="text-[10px] text-muted-foreground font-bold leading-relaxed uppercase">Please authenticate via Firebase to enable cloud uploads.</p>
          </div>
        )}
      </div>
    </div>
  );
}
