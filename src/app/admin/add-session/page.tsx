
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { uploadSession } from "@/services/sessionService";
import { ArrowLeft, Loader2, PlayCircle, UploadCloud, Link2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export default function AddSession() {
  const router = useRouter();
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [instructorName, setInstructorName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    try {
      setLoading(true);
      // STRICT VALIDATIONS
      if (!title) {
        window.alert("Title is required");
        return;
      }
      if (!youtubeUrl && !file) {
        window.alert("Upload MP4 or provide YouTube link");
        return;
      }
      // BINARY NODE VALIDATION
      if (file) {
        if (file.type !== "video/mp4") {
          window.alert("Only MP4 files allowed for internal masterclasses.");
          return;
        }
        if (file.size > 500 * 1024 * 1024) {
          window.alert("Maximum file size is 500MB");
          return;
        }
      }

      // TRANSMIT TO HUB
      const result = await uploadSession({
        title,
        description,
        youtubeUrl,
        file,
        courseId: "general",
        instructorName: instructorName || "Academy Faculty",
        category: "Masterclass"
      });

      if (result.success) {
        toast({ title: "Node Anchored", description: "Masterclass successfully saved to durable hub." });
        setTitle("");
        setDescription("");
        setYoutubeUrl("");
        setFile(null);
        router.push("/admin/sessions");
      } else {
        window.alert(result.error);
      }
    } catch (error) {
      console.error(error);
      window.alert("Upload failed. Verify network stability.");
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
          <h1 className="text-3xl font-black italic uppercase tracking-tighter leading-none">Add Session</h1>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.3em]">Faculty Masterclass Ingestion</p>
        </div>
      </header>

      <main className="max-w-2xl mx-auto">
        <Card className="p-8 md:p-10 border-none rounded-[3rem] bg-card shadow-2xl space-y-8">
          <div className="space-y-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Session Designation</Label>
              <Input
                placeholder="e.g. Chapter 4: Wave Optics"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="h-14 bg-secondary border-none rounded-2xl font-bold px-6 focus-visible:ring-primary/20"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Instructor Name</Label>
              <Input
                placeholder="e.g. Dr. Viswam"
                value={instructorName}
                onChange={(e) => setInstructorName(e.target.value)}
                className="h-14 bg-secondary border-none rounded-2xl font-bold px-6 focus-visible:ring-primary/20"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Summary (Optional)</Label>
              <Textarea
                placeholder="Core concepts covered in this module..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="bg-secondary border-none rounded-[1.5rem] p-6 font-medium min-h-[120px] focus-visible:ring-primary/20"
              />
            </div>

            <div className="space-y-4 pt-4 border-t border-border">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">YouTube Intel Link</Label>
                <div className="relative group">
                  <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input
                    placeholder="https://youtube.com/watch?v=..."
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    className="h-14 bg-secondary border-none rounded-2xl font-bold pl-12 focus-visible:ring-primary/20"
                  />
                </div>
              </div>

              <div className="relative flex items-center py-2">
                <div className="flex-grow border-t border-border"></div>
                <span className="flex-shrink mx-4 text-[9px] text-muted-foreground font-black uppercase tracking-widest">or direct MP4 upload</span>
                <div className="flex-grow border-t border-border"></div>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Masterclass MP4 Node</Label>
                <div 
                  className={cn(
                    "h-32 border-2 border-dashed rounded-[2rem] flex flex-col items-center justify-center gap-2 cursor-pointer transition-all hover:bg-secondary/50",
                    file ? "bg-green-500/5 border-green-500/40" : "bg-secondary border-border"
                  )}
                  onClick={() => document.getElementById('file-upload')?.click()}
                >
                  <input
                    id="file-upload"
                    type="file"
                    accept="video/mp4"
                    className="hidden"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                  />
                  {file ? (
                    <div className="text-center">
                      <Check className="w-8 h-8 text-green-500 mx-auto mb-1" />
                      <p className="text-[10px] font-black uppercase text-green-600 truncate max-w-[200px]">{file.name}</p>
                    </div>
                  ) : (
                    <>
                      <UploadCloud className="w-8 h-8 text-muted-foreground" />
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Select Masterclass Node</p>
                    </>
                  )}
                </div>
              </div>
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
                "FORGE SESSION NODE"
              )}
            </Button>
          </div>
        </Card>
      </main>
    </div>
  );
}
