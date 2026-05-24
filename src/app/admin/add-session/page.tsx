
"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { uploadSession } from "@/services/sessionService";
import { createGoogleMeetLink } from "@/lib/google-meet";
import { 
  ArrowLeft, 
  Loader2, 
  Video, 
  Link2, 
  FileVideo, 
  Check, 
  Sparkles, 
  Radio,
  MonitorPlay,
  PlayCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export default function AddSession() {
  const router = useRouter();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [activeTab, setActiveTab] = useState("youtube");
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

      setLoading(false);
      let payload: any = {
        title,
        description,
        courseId: "general",
        instructorName: instructorName || "Academy Faculty",
      };

      if (activeTab === "youtube") {
        if (!youtubeUrl) return window.alert("YouTube URL is required.");
        payload.youtubeUrl = youtubeUrl;
        payload.category = "Masterclass";
        payload.status = "recorded";
      } else if (activeTab === "binary") {
        if (!selectedFile) return window.alert("MP4 file is required.");
        payload.file = selectedFile;
        payload.category = "Internal Masterclass";
        payload.status = "recorded";
      } else if (activeTab === "live") {
        setLoading(true);
        const meet = await createGoogleMeetLink(title);
        payload.meetingLink = meet.meetingUrl;
        payload.category = "Live Stream";
        payload.status = "live";
      }

      setLoading(true);
      const result = await uploadSession(payload);

      if (result.success) {
        toast({ title: "Node Anchored", description: "Academic session successfully saved to durable hub." });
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
          <Tabs defaultValue="youtube" onValueChange={setActiveTab} className="space-y-8">
            <TabsList className="bg-secondary p-1.5 rounded-2xl w-full grid grid-cols-3 h-14">
              <TabsTrigger value="youtube" className="rounded-xl font-bold text-[10px] uppercase tracking-widest gap-2">
                <MonitorPlay className="w-4 h-4" /> YouTube
              </TabsTrigger>
              <TabsTrigger value="binary" className="rounded-xl font-bold text-[10px] uppercase tracking-widest gap-2">
                <FileVideo className="w-4 h-4" /> MP4
              </TabsTrigger>
              <TabsTrigger value="live" className="rounded-xl font-bold text-[10px] uppercase tracking-widest gap-2">
                <Radio className="w-4 h-4" /> Live Class
              </TabsTrigger>
            </TabsList>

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
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Mode</Label>
                    <div className="h-14 bg-secondary rounded-2xl flex items-center px-6 font-bold text-sm uppercase tracking-tighter text-muted-foreground italic">
                      {activeTab === 'live' ? 'Synchronous Intel' : 'Asynchronous Node'}
                    </div>
                 </div>
              </div>

              <TabsContent value="youtube" className="mt-0 space-y-4">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">YouTube Source</Label>
                <div className="relative group">
                  <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input
                    placeholder="Paste YouTube Link..."
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    className="h-14 bg-secondary border-none rounded-2xl font-bold pl-12"
                  />
                </div>
              </TabsContent>

              <TabsContent value="binary" className="mt-0 space-y-4">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Binary Ingestion (MP4)</Label>
                <div 
                  onClick={() => !loading && fileInputRef.current?.click()}
                  className={cn(
                    "h-32 border-2 border-dashed rounded-[2rem] flex flex-col items-center justify-center transition-all cursor-pointer group",
                    selectedFile ? "bg-green-500/5 border-green-500/30" : "bg-secondary border-border hover:border-primary/50"
                  )}
                >
                   <input type="file" ref={fileInputRef} className="hidden" accept="video/mp4" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} />
                   {selectedFile ? (
                      <div className="text-center">
                         <Check className="w-8 h-8 text-green-500 mx-auto mb-1" />
                         <p className="text-[10px] font-black uppercase text-green-600 truncate max-w-[200px]">{selectedFile.name}</p>
                      </div>
                   ) : (
                      <>
                        <FileVideo className="w-8 h-8 text-muted-foreground group-hover:text-primary transition-colors" />
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">Select Masterclass Video</p>
                      </>
                   )}
                </div>
              </TabsContent>

              <TabsContent value="live" className="mt-0 space-y-4">
                <div className="p-6 bg-primary/5 border border-primary/10 rounded-2xl text-center space-y-3">
                   <Radio className="w-10 h-10 text-primary mx-auto animate-pulse" />
                   <p className="text-xs font-bold text-primary uppercase tracking-widest">Google Meet Synchronous Node</p>
                   <p className="text-[10px] text-muted-foreground font-medium italic leading-relaxed">
                     Forging a Live Class will automatically generate a Google Meet link and notify all enrolled students.
                   </p>
                </div>
              </TabsContent>

              <div className="space-y-2 pt-4">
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
                    {activeTab === 'live' ? 'START LIVE CLASS' : 'FORGE SESSION NODE'}
                  </>
                )}
              </Button>
            </div>
          </Tabs>
        </Card>
      </main>
    </div>
  );
}
