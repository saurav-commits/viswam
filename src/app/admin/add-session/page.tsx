
"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { uploadSession } from "@/services/sessionService";
import { ArrowLeft, Loader2, PlayCircle, Link2, FileVideo, Check, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function AddSession() {
  const router = useRouter();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [instructorName, setInstructorName] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    try {
      if (!title) {
        window.alert("Session Designation is required.");
        return;
      }
      if (!youtubeUrl && !selectedFile) {
        window.alert("Please provide a YouTube Link or an MP4 file.");
        return;
      }

      setLoading(true);
      const result = await uploadSession({
        title,
        description,
        youtubeUrl,
        file: selectedFile,
        courseId: "general",
        instructorName: instructorName || "Academy Faculty",
        category: "Masterclass"
      });

      if (result.success) {
        toast({ title: "Node Anchored", description: "Academic session successfully saved to durable hub." });
        setTitle("");
        setDescription("");
        setYoutubeUrl("");
        setSelectedFile(null);
        router.push("/admin/sessions");
      } else {
        window.alert(result.error);
      }
    } catch (error) {
      console.error(error);
      window.alert("Ingestion failed. Check node connectivity.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-body p-6 md:p-12">
      <header className="max-w-2xl mx-auto flex items-center gap-6 mb-12">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-secondary h-12 w-12 shadow-sm">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="space-y-1">
          <h1 className="text-3xl font-black italic uppercase tracking-tighter leading-none text-foreground">Forge Session</h1>
          <p className="text-[10px] text-primary font-black uppercase tracking-[0.3em]">Unrestricted Academic Ingestion</p>
        </div>
      </header>

      <main className="max-w-2xl mx-auto">
        <Card className="p-8 md:p-10 border-none rounded-[3rem] bg-card shadow-2xl space-y-8 border border-border/50">
          <div className="space-y-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Session Title</Label>
              <Input
                placeholder="e.g. Chapter 4: Wave Optics"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="h-14 bg-secondary border-none rounded-2xl font-bold px-6"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Faculty Name</Label>
                  <Input
                    placeholder="e.g. Dr. Viswam"
                    value={instructorName}
                    onChange={(e) => setInstructorName(e.target.value)}
                    className="h-14 bg-secondary border-none rounded-2xl font-bold px-6"
                  />
               </div>
               <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Category</Label>
                  <Input
                    placeholder="e.g. Masterclass"
                    className="h-14 bg-secondary border-none rounded-2xl font-bold px-6"
                    defaultValue="Masterclass"
                  />
               </div>
            </div>

            <div className="space-y-4">
               <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Source Node (Select One)</Label>
               
               <div className="grid grid-cols-1 gap-4">
                  <div className="relative group">
                    <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    <Input
                      placeholder="Paste YouTube Link..."
                      value={youtubeUrl}
                      onChange={(e) => setYoutubeUrl(e.target.value)}
                      className="h-14 bg-secondary border-none rounded-2xl font-bold pl-12"
                      disabled={!!selectedFile}
                    />
                  </div>

                  <div className="relative flex items-center">
                    <div className="flex-grow border-t border-border"></div>
                    <span className="flex-shrink mx-4 text-[9px] text-muted-foreground font-black uppercase tracking-widest italic">or binary upload</span>
                    <div className="flex-grow border-t border-border"></div>
                  </div>

                  <div 
                    onClick={() => !loading && fileInputRef.current?.click()}
                    className={cn(
                      "h-32 border-2 border-dashed rounded-[2rem] flex flex-col items-center justify-center transition-all cursor-pointer group",
                      selectedFile ? "bg-green-500/5 border-green-500/30" : "bg-secondary border-border hover:border-primary/50",
                      youtubeUrl ? "opacity-50 cursor-not-allowed" : ""
                    )}
                  >
                     <input 
                       type="file" 
                       ref={fileInputRef} 
                       className="hidden" 
                       accept="video/mp4" 
                       onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                       disabled={!!youtubeUrl}
                     />
                     {selectedFile ? (
                        <div className="text-center">
                           <Check className="w-8 h-8 text-green-500 mx-auto mb-1" />
                           <p className="text-[10px] font-black uppercase text-green-600 truncate max-w-[200px]">{selectedFile.name}</p>
                        </div>
                     ) : (
                        <>
                          <FileVideo className="w-8 h-8 text-muted-foreground group-hover:text-primary transition-colors" />
                          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Select MP4 Masterclass</p>
                        </>
                     )}
                  </div>
               </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Summary (Optional)</Label>
              <Textarea
                placeholder="Core concepts covered in this module..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="bg-secondary border-none rounded-[1.5rem] p-6 font-medium min-h-[100px]"
              />
            </div>

            <Button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full h-16 rounded-full bg-primary text-white font-black uppercase tracking-widest shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-95"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  ANCHORING HUB...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  FORGE SESSION NODE
                </>
              )}
            </Button>
          </div>
        </Card>
      </main>
    </div>
  );
}
