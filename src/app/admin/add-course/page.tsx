"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { uploadCourse } from "@/services/courseService";
import { ArrowLeft, Loader2, BookOpen, Camera, User, DollarSign, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

export default function AddCourse() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [teacher, setTeacher] = useState("");
  const [price, setPrice] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    try {
      setLoading(true);
      // VALIDATION
      if (!title) {
        window.alert("Course title is required");
        return;
      }
      // UPLOAD COURSE
      const result = await uploadCourse({
        title,
        description,
        thumbnail,
        teacher,
        price
      });

      if (result.success) {
        window.alert("Course uploaded successfully");
        setTitle("");
        setDescription("");
        setThumbnail("");
        setTeacher("");
        setPrice("");
        router.push("/admin/courses");
      } else {
        window.alert(result.error);
      }
    } catch (error) {
      console.error("Course upload failed:", error);
      window.alert("Course upload failed");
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
          <h1 className="text-3xl font-black italic uppercase tracking-tighter leading-none">Add Course</h1>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.3em]">Curriculum Architecture Hub</p>
        </div>
      </header>

      <main className="max-w-2xl mx-auto">
        <Card className="p-8 md:p-10 border-none rounded-[3rem] bg-card shadow-2xl space-y-8">
          <div className="space-y-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Course Title</Label>
              <div className="relative group">
                <BookOpen className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input
                  placeholder="e.g. Advanced Quantum Mechanics"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="h-14 bg-secondary border-none rounded-2xl font-bold pl-12"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Curriculum Summary</Label>
              <Textarea
                placeholder="Briefly describe the learning track objectives..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="bg-secondary border-none rounded-[1.5rem] p-6 font-medium min-h-[120px]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Thumbnail URL</Label>
                <div className="relative group">
                  <Camera className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input
                    placeholder="https://image-hub.com/..."
                    value={thumbnail}
                    onChange={(e) => setThumbnail(e.target.value)}
                    className="h-14 bg-secondary border-none rounded-2xl font-bold pl-12"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Lead Instructor</Label>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input
                    placeholder="Faculty Name"
                    value={teacher}
                    onChange={(e) => setTeacher(e.target.value)}
                    className="h-14 bg-secondary border-none rounded-2xl font-bold pl-12"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary ml-1">Enrollment Price (INR)</Label>
              <div className="relative group">
                <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input
                  type="number"
                  placeholder="2500"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="h-14 bg-secondary border-none rounded-2xl font-bold pl-12"
                />
              </div>
            </div>

            <Button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full h-16 rounded-full bg-primary text-white font-black uppercase tracking-widest shadow-xl shadow-primary/20 transition-all hover:scale-[1.02]"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  ANCHORING TRACK...
                </>
              ) : (
                "FORGE COURSE NODE"
              )}
            </Button>
          </div>
        </Card>
      </main>
    </div>
  );
}
