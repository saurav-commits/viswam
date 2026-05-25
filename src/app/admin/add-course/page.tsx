
"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { uploadCourse } from "@/services/courseService";
import { uploadFileToCloudinary } from "@/lib/storage";
import { 
  ArrowLeft, 
  Loader2, 
  BookOpen, 
  Camera, 
  Globe, 
  Check, 
  Sparkles 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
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

export default function AddCourse() {
  const router = useRouter();
  const { toast } = useToast();
  const thumbInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedThumb, setSelectedThumb] = useState<File | null>(null);
  const [genre, setGenre] = useState("Physics");
  const [teacher, setTeacher] = useState("");
  const [price, setPrice] = useState("2500");
  const [targetCountry, setTargetCountry] = useState("Global");
  
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleSubmit = async () => {
    if (!title || !selectedThumb) {
      window.alert("Course Title and Cover Art are mandatory nodes.");
      return;
    }

    setLoading(true);
    setProgress(10);

    const interval = setInterval(() => {
      setProgress(prev => (prev < 95 ? prev + 15 : prev));
    }, 300);

    try {
      const thumbnailUrl = await uploadFileToCloudinary(selectedThumb, 'courses/thumbnails');
      setProgress(70);

      const result = await uploadCourse({
        title,
        description,
        thumbnail: thumbnailUrl,
        teacher: teacher || "Academy Faculty",
        price: price.startsWith('₹') ? price : `₹${price}`,
        genre,
        targetCountry
      });

      clearInterval(interval);

      if (result.success) {
        setProgress(100);
        toast({ title: "Curriculum Published", description: "Redirecting to Axis..." });
        // Immediate redirection to main Admin panel axis
        router.replace("/admin");
      } else {
        throw new Error(result.error);
      }
    } catch (error: any) {
      clearInterval(interval);
      setLoading(false);
      setProgress(0);
      window.alert("Ingestion Failure: " + error.message);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-body p-6 md:p-12">
      <header className="max-w-2xl mx-auto flex items-center gap-6 mb-12">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-secondary h-12 w-12 shadow-sm">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="space-y-1">
          <h1 className="text-3xl font-black italic uppercase tracking-tighter leading-none">Forge Track</h1>
          <p className="text-[10px] text-primary font-black uppercase tracking-[0.3em]">Curriculum Architecture Hub</p>
        </div>
      </header>

      <main className="max-w-2xl mx-auto">
        <Card className="p-8 md:p-10 border-none rounded-[3rem] bg-card shadow-2xl space-y-8 overflow-hidden relative">
          {loading && (
            <div className="absolute inset-0 z-50 bg-card/90 backdrop-blur-sm flex flex-col items-center justify-center p-12 space-y-6">
               <div className="w-full space-y-4">
                  <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-primary">
                    <span>Anchoring Logic...</span>
                    <span>{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-3 bg-secondary" />
               </div>
               <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground animate-pulse text-center">
                 Transmitting binary nodes to durable hub.<br /> Redirection imminent.
               </p>
            </div>
          )}

          <div className={cn("space-y-6", loading && "opacity-20 pointer-events-none")}>
            <div 
              onClick={() => thumbInputRef.current?.click()}
              className={cn(
                "aspect-video bg-secondary rounded-[2rem] border-2 border-dashed border-border flex flex-col items-center justify-center cursor-pointer overflow-hidden group transition-all",
                selectedThumb && "border-primary/50 bg-primary/5"
              )}
            >
              <input type="file" ref={thumbInputRef} className="hidden" accept="image/*" onChange={(e) => setSelectedThumb(e.target.files?.[0] || null)} />
              {selectedThumb ? (
                <img src={URL.createObjectURL(selectedThumb)} className="w-full h-full object-cover" />
              ) : (
                <div className="text-center">
                  <Camera className="mx-auto mb-2 text-muted-foreground group-hover:text-primary transition-colors" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Select Track Cover Art</p>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Track Title</Label>
                <div className="relative group">
                  <BookOpen className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary" />
                  <Input
                    placeholder="e.g. Modern Physics NEET"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="h-14 bg-secondary border-none rounded-2xl font-bold pl-12"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Target Nationality</Label>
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
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Faculty</Label>
                    <Input value={teacher} onChange={(e) => setTeacher(e.target.value)} placeholder="Instructor Name" className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
                 </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Genre</Label>
                    <Input value={genre} onChange={(e) => setGenre(e.target.value)} className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
                 </div>
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Price (INR)</Label>
                    <Input value={price} onChange={(e) => setPrice(e.target.value)} type="number" className="h-14 bg-secondary border-none rounded-2xl font-bold px-6" />
                 </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Summary</Label>
                <Textarea
                  placeholder="Core concepts..."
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
                {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Sparkles className="w-5 h-5 mr-2" />}
                FORGE CURRICULUM NODE
              </Button>
            </div>
          </div>
        </Card>
      </main>
    </div>
  );
}
