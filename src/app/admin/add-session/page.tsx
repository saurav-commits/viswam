
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { uploadSession } from "@/services/sessionService";
import { 
  ArrowLeft, 
  Loader2, 
  Video, 
  Link2, 
  Sparkles, 
  Radio,
  MonitorPlay,
  Globe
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
  
  const [activeTab, setActiveTab] = useState("youtube");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [instructorName, setInstructorName] = useState("");
  const [targetCountry, setTargetCountry] = useState("Global");
  
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleSubmit = async () => {
    if (!title) {
      window.alert("Session Designation is required.");
      return;
    }

    setLoading(true);
    setProgress(10);

    const interval = setInterval(() => {
      setProgress(prev => (prev < 95 ? prev + 15 : prev));
    }, 300);

    try {
      const result = await uploadSession({
        title,
        description,
        youtubeUrl: activeTab === 'youtube' ? youtubeUrl : '',
        meetingLink: activeTab === 'live' ? `https://meet.google.com/${Math.random().toString(36).substring(7)}` : '',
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
      window.alert("Ingestion Failed: " + error.message);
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
          <h1 className="text-3xl font-black italic uppercase tracking-tighter leading-none">Forge Session</h1>
          <p className="text-[10px] text-primary font-black uppercase tracking-[0.3em]">Masterclass Ingestion Hub</p>
        </div>
      </header>

      <main className="max-w-2xl mx-auto">
        <Card className="p-8 md:p-10 border-none rounded-[3rem] bg-card shadow-2xl space-y-8 relative overflow-hidden">
          {loading && (
            <div className="absolute inset-0 z-50 bg-card/90 backdrop-blur-sm flex flex-col items-center justify-center p-12 space-y-6">
               <div className="w-full space-y-4">
                  <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-primary">
                    <span>Establishing Hub Link...</span>
                    <span>{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-3 bg-secondary" />
               </div>
               <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground animate-pulse text-center">
                 Anchoring academic stream to durable axis.<br /> Redirection imminent.
               </p>
            </div>
          )}

          <div className={cn("space-y-8", loading && "opacity-20 pointer-events-none")}>
            <Tabs defaultValue="youtube" onValueChange={setActiveTab} className="space-y-8">
              <TabsList className="bg-secondary p-1.5 rounded-2xl w-full grid grid-cols-2 h-14">
                <TabsTrigger value="youtube" className="rounded-xl font-bold text-[10px] uppercase tracking-widest gap-2">
                  <MonitorPlay className="w-4 h-4" /> YouTube
                </TabsTrigger>
                <TabsTrigger value="live" className="rounded-xl font-bold text-[10px] uppercase tracking-widest gap-2">
                  <Radio className="w-4 h-4" /> Live Class
                </TabsTrigger>
              </TabsList>

              <div className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Session Title</Label>
                  <Input placeholder="e.g. Quantum Electrodynamics" value={title} onChange={(e) => setTitle(e.target.value)} className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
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
                       <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                       <Input placeholder="https://youtube.com/watch?v=..." value={youtubeUrl} onChange={(e) => setYoutubeUrl(e.target.value)} className="h-14 bg-secondary border-none rounded-2xl font-bold pl-12" />
                    </div>
                  </div>
                ) : (
                  <div className="p-6 bg-primary/5 border border-primary/10 rounded-2xl text-center space-y-2">
                     <Radio className="w-8 h-8 text-primary mx-auto animate-pulse" />
                     <p className="text-xs font-bold text-primary uppercase tracking-widest">Synchronous Meeting Protocol</p>
                     <p className="text-[9px] text-muted-foreground font-medium italic">Forging will generate an encrypted meeting link.</p>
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
                  <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Objectives..." className="bg-secondary border-none rounded-[1.5rem] p-6 font-medium min-h-[100px]" />
                </div>

                <Button onClick={handleSubmit} disabled={loading} className="w-full h-16 rounded-full bg-primary text-white font-black uppercase tracking-widest shadow-xl shadow-primary/20 transition-all hover:scale-[1.02]">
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
