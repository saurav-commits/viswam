"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { uploadSession } from "@/services/sessionService";
import { uploadFileToCloudinary } from "@/lib/storage";
import { 
  ArrowLeft, 
  Loader2, 
  Video, 
  Link2, 
  Sparkles, 
  Radio,
  MonitorPlay,
  Globe,
  Camera,
  Check,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { countries } from "@/lib/countries";

export default function AddSession() {
  const router = useRouter();
  const { toast } = useToast();
  const thumbInputRef = useRef<HTMLInputElement>(null);
  
  const [activeTab, setActiveTab] = useState("youtube");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [meetingLink, setMeetingLink] = useState("");
  const [instructorName, setInstructorName] = useState("");
  const [targetCountry, setTargetCountry] = useState("Global");
  const [selectedThumb, setSelectedThumb] = useState<File | null>(null);
  
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleSubmit = async () => {
    if (!title) {
      window.alert("Session Designation is required.");
      return;
    }

    if (activeTab === 'youtube' && !youtubeUrl) {
      window.alert("YouTube link is required for async nodes.");
      return;
    }

    if (activeTab === 'live' && !meetingLink) {
      window.alert("Google Meet link is required for synchronous nodes.");
      return;
    }

    setLoading(true);
    setProgress(10);

    const interval = setInterval(() => {
      setProgress(prev => (prev < 90 ? prev + 15 : prev));
    }, 300);

    try {
      let thumbnailUrl = "";
      if (selectedThumb) {
        thumbnailUrl = await uploadFileToCloudinary(selectedThumb, 'sessions/thumbnails');
        setProgress(60);
      }

      const result = await uploadSession({
        title,
        description,
        youtubeUrl: activeTab === 'youtube' ? youtubeUrl : '',
        meetingLink: activeTab === 'live' ? meetingLink : '',
        thumbnail: thumbnailUrl,
        courseId: "general",
        instructorName: instructorName || "Academy Faculty",
        status: activeTab === 'live' ? 'live' : 'recorded',
        category: activeTab === 'live' ? 'Live Stream' : 'Masterclass',
        targetCountry
      });

      clearInterval(interval);

      if (result.success) {
        setProgress(100);
        toast({ title: "Node Anchored", description: "Masterclass successfully saved." });
        // Immediate redirection to main axis
        router.replace("/admin");
      } else {
        throw new Error(result.error);
      }
    } catch (error: any) {
      clearInterval(interval);
      setProgress(0);
      setLoading(false);
      window.alert("Ingestion Failed: " + error.message);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-body p-4 md:p-12 pb-32">
      <header className="max-w-2xl mx-auto flex items-center gap-6 mb-12">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-secondary h-12 w-12 shadow-sm">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="space-y-1">
          <h1 className="text-3xl font-black italic uppercase tracking-tighter leading-none">Forge Session</h1>
          <p className="text-[10px] text-primary font-black uppercase tracking-[0.3em]">Synchronous Hub Manager</p>
        </div>
      </header>

      <main className="max-w-2xl mx-auto">
        <Card className="p-6 md:p-10 border-none rounded-[3rem] bg-card shadow-2xl space-y-8 relative overflow-hidden">
          {loading && (
            <div className="absolute inset-0 z-50 bg-card/95 backdrop-blur-sm flex flex-col items-center justify-center p-12 space-y-6">
               <div className="w-full space-y-4">
                  <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-primary">
                    <span>Establishing Hub Link...</span>
                    <span>{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-3 bg-secondary" />
               </div>
               <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground animate-pulse text-center leading-relaxed">
                 Anchoring academic stream to durable axis.<br /> Redirection imminent.
               </p>
            </div>
          )}

          <div className={cn("space-y-8", loading && "opacity-20 pointer-events-none")}>
            
            {/* Custom Thumbnail Axis */}
            <div className="space-y-4">
               <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Session Cover Art (Optional)</Label>
               <div 
                 onClick={() => thumbInputRef.current?.click()}
                 className={cn(
                   "aspect-video bg-secondary rounded-[2rem] border-2 border-dashed border-border flex flex-col items-center justify-center cursor-pointer overflow-hidden group transition-all relative",
                   selectedThumb && "border-primary/40 bg-primary/5"
                 )}
               >
                 <input type="file" ref={thumbInputRef} className="hidden" accept="image/*" onChange={(e) => setSelectedThumb(e.target.files?.[0] || null)} />
                 {selectedThumb ? (
                   <>
                     <img src={URL.createObjectURL(selectedThumb)} className="w-full h-full object-cover" />
                     <button 
                       onClick={(e) => { e.stopPropagation(); setSelectedThumb(null); }}
                       className="absolute top-4 right-4 w-10 h-10 bg-black/60 backdrop-blur-md rounded-full flex items-center justify-center text-white"
                     >
                       <X className="w-4 h-4" />
                     </button>
                   </>
                 ) : (
                   <div className="text-center p-6">
                     <div className="w-16 h-16 bg-card rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm group-hover:scale-110 transition-transform">
                       <Camera className="text-muted-foreground group-hover:text-primary transition-colors" />
                     </div>
                     <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Upload from Gallery</p>
                   </div>
                 )}
               </div>
            </div>

            <Tabs defaultValue="youtube" onValueChange={setActiveTab} className="space-y-8">
              <TabsList className="bg-secondary p-1.5 rounded-2xl w-full grid grid-cols-2 h-14">
                <TabsTrigger value="youtube" className="rounded-xl font-bold text-[10px] uppercase tracking-widest gap-2">
                  <MonitorPlay className="w-4 h-4" /> Async (YouTube)
                </TabsTrigger>
                <TabsTrigger value="live" className="rounded-xl font-bold text-[10px] uppercase tracking-widest gap-2">
                  <Radio className="w-4 h-4" /> Live (Google Meet)
                </TabsTrigger>
              </TabsList>

              <div className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Session Title</Label>
                  <Input placeholder="e.g. Quantum Electrodynamics Live" value={title} onChange={(e) => setTitle(e.target.value)} className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Target Nationality Context</Label>
                  <Select value={targetCountry} onValueChange={setTargetCountry}>
                    <SelectTrigger className="h-14 bg-secondary border-none rounded-2xl font-bold px-6">
                      <SelectValue placeholder="Select Country" />
                    </SelectTrigger>
                    <SelectContent className="max-h-80 rounded-2xl">
                      <SelectItem value="Global" className="font-bold">Global Context</SelectItem>
                      {countries.map(c => (
                        <SelectItem key={c.name} value={c.name} className="font-bold">{c.emoji} {c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {activeTab === 'youtube' ? (
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">YouTube Node URL</Label>
                    <div className="relative group">
                       <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                       <Input placeholder="https://youtube.com/watch?v=..." value={youtubeUrl} onChange={(e) => setYoutubeUrl(e.target.value)} className="h-14 bg-secondary border-none rounded-2xl font-bold pl-12" />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Google Meet Link</Label>
                    <div className="relative group">
                       <Radio className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-red-500 animate-pulse" />
                       <Input placeholder="https://meet.google.com/abc-defg-hij" value={meetingLink} onChange={(e) => setMeetingLink(e.target.value)} className="h-14 bg-secondary border-none rounded-2xl font-bold pl-12" />
                    </div>
                    <p className="text-[9px] text-muted-foreground font-medium italic ml-1">* Synchronous meeting node will be highlighted on the student dashboard.</p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-6">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Faculty Name</Label>
                      <Input value={instructorName} onChange={(e) => setInstructorName(e.target.value)} placeholder="Instructor" className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Mode</Label>
                      <div className="h-14 bg-secondary/40 rounded-2xl flex items-center px-6 font-bold text-sm uppercase italic text-muted-foreground">
                        {activeTab === 'live' ? 'Synchronous' : 'Asynchronous'}
                      </div>
                   </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Module Summary</Label>
                  <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Learning objectives..." className="bg-secondary border-none rounded-[1.5rem] p-6 font-medium min-h-[100px]" />
                </div>

                <Button onClick={handleSubmit} disabled={loading} className="w-full h-16 rounded-full bg-primary text-white font-black uppercase tracking-widest shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-95">
                  <Sparkles className="w-5 h-5 mr-2" />
                  {activeTab === 'live' ? 'INITIATE LIVE CLOUD' : 'FORGE ASYNC NODE'}
                </Button>
              </div>
            </Tabs>
          </div>
        </Card>
      </main>
    </div>
  );
}