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
  AlertCircle 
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
 * A reusable file upload component that bridges Firebase Auth with Supabase Storage.
 * It ensures a user is active before allowing the upload to proceed.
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

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 1. Identity Check
    if (authLoading) return;
    if (!user) {
      toast({
        variant: "destructive",
        title: "Authentication Required",
        description: "You must be signed in to upload assets to the cloud."
      });
      return;
    }

    setIsUploading(true);
    setUploadedFile(file);

    try {
      // 2. Determine path (Organization: bucket/userId/timestamp_name)
      const timestamp = Date.now();
      const cleanFileName = file.name.replace(/[^a-zA-Z0-9.]/g, '_');
      const storagePath = `${user.uid}/${timestamp}_${cleanFileName}`;

      // 3. Trigger Supabase Storage Logic
      const publicUrl = await uploadFileToSupabase(bucketName, storagePath, file);

      // 4. Success Handling
      onUploadComplete(publicUrl);
      toast({
        title: "Asset Synchronized",
        description: `Successfully hosted ${file.name} in ${bucketName} bucket.`
      });
    } catch (error: any) {
      setUploadedFile(null);
      toast({
        variant: "destructive",
        title: "Cloud Upload Failed",
        description: error.message || "An unexpected error occurred during transmission."
      });
    } finally {
      setIsUploading(false);
    }
  };

  const triggerSelect = () => {
    if (isUploading) return;
    fileInputRef.current?.click();
  };

  return (
    <div className={cn("w-full space-y-2", className)}>
      <div 
        onClick={triggerSelect}
        className={cn(
          "relative group cursor-pointer border-2 border-dashed rounded-[1.5rem] p-8 transition-all duration-300 flex flex-col items-center justify-center text-center gap-4",
          isUploading ? "bg-primary/5 border-primary/30" : 
          uploadedFile ? "bg-green-500/5 border-green-500/30" : 
          "bg-secondary/50 border-border hover:border-primary/50 hover:bg-secondary"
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
          <div className="space-y-3 flex flex-col items-center">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
            <div>
              <p className="text-sm font-black uppercase tracking-widest text-primary">Encrypting & Sending</p>
              <p className="text-[10px] text-muted-foreground font-medium uppercase mt-1">Establishing link to Supabase: {bucketName}</p>
            </div>
          </div>
        ) : uploadedFile ? (
          <div className="space-y-3 flex flex-col items-center">
            <div className="w-12 h-12 bg-green-500/10 rounded-2xl flex items-center justify-center">
               <CheckCircle2 className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-black uppercase tracking-tight text-green-600">Upload Complete</p>
              <p className="text-[10px] text-muted-foreground font-bold truncate max-w-[200px] mt-1">{uploadedFile.name}</p>
            </div>
            <button 
              type="button"
              className="text-[9px] font-black text-primary uppercase tracking-widest hover:underline mt-2"
              onClick={(e) => { e.stopPropagation(); triggerSelect(); }}
            >
              Replace File
            </button>
          </div>
        ) : (
          <>
            <div className="w-16 h-16 bg-card rounded-[1.5rem] flex items-center justify-center shadow-sm group-hover:scale-110 group-hover:shadow-xl transition-all duration-500">
               <UploadCloud className="w-8 h-8 text-primary" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-black uppercase tracking-widest text-foreground">{label}</h4>
              <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-tight">
                Max 50MB • Secured by Firebase Auth
              </p>
            </div>
          </>
        )}

        {/* Auth State Overlay */}
        {!user && !authLoading && (
          <div className="absolute inset-0 bg-background/80 backdrop-blur-[2px] rounded-[1.5rem] flex flex-col items-center justify-center p-6 text-center gap-3 z-10 animate-in fade-in duration-300">
             <AlertCircle className="w-8 h-8 text-amber-500" />
             <p className="text-xs font-black uppercase tracking-tight text-foreground">Cloud Node Locked</p>
             <p className="text-[9px] text-muted-foreground font-medium max-w-[150px]">Please sign in to enable academic asset uploads.</p>
          </div>
        )}
      </div>
    </div>
  );
}
