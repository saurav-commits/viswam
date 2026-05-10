
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Upload, 
  FileText, 
  Sparkles, 
  Plus, 
  Trash2, 
  Check, 
  Loader2,
  Image as ImageIcon,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useFirestore, useUser } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { parseExamContent, ExamParserOutput } from '@/ai/flows/exam-parser-flow';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function ExamGeneratorPage() {
  const router = useRouter();
  const db = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [generatedData, setGeneratedData] = useState<ExamParserOutput | null>(null);
  const [duration, setDuration] = useState('60');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzing(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        const result = await parseExamContent({ imageUri: base64 });
        setGeneratedData(result);
        setIsAnalyzing(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error(error);
      toast({ variant: 'destructive', title: 'Analysis Failed', description: 'Could not parse the material.' });
      setIsAnalyzing(false);
    }
  };

  const handleManualText = async (text: string) => {
    if (!text) return;
    setIsAnalyzing(true);
    try {
      const result = await parseExamContent({ content: text });
      setGeneratedData(result);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to process text.' });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveExam = async () => {
    if (!db || !generatedData) return;
    setIsSaving(true);
    try {
      const examData = {
        title: generatedData.title,
        questions: generatedData.questions,
        durationMinutes: parseInt(duration),
        totalMarks: generatedData.questions.length * 4, // JEE style 4 marks per q
        status: 'published',
        createdAt: new Date().toISOString()
      };
      await addDoc(collection(db, 'exams'), examData);
      toast({ title: 'Exam Published', description: 'Available for students now.' });
      router.push('/admin');
    } catch (error) {
      toast({ variant: 'destructive', title: 'Failed to save', description: 'Something went wrong.' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F2F5] text-slate-900 font-body pb-24">
      <header className="max-w-4xl mx-auto pt-12 px-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full bg-white shadow-sm">
            <ArrowLeft className="w-6 h-6" />
          </Button>
          <div className="space-y-0.5">
            <h1 className="text-2xl font-black text-slate-800">Exam Forge</h1>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">AI Content Parser</p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 mt-12 space-y-12">
        {!generatedData ? (
          <section className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card className="bg-white border-none rounded-[2.5rem] p-12 text-center space-y-8 shadow-xl shadow-slate-200">
              <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto">
                {isAnalyzing ? <Loader2 className="w-10 h-10 text-blue-600 animate-spin" /> : <Sparkles className="w-10 h-10 text-blue-600" />}
              </div>
              <div className="space-y-3">
                <h2 className="text-3xl font-black text-slate-900">Upload Study Material</h2>
                <p className="text-slate-500 font-medium max-w-sm mx-auto">Upload images of question papers, handwritten notes, or paste text to generate an interactive exam.</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="flex flex-col items-center justify-center p-8 rounded-[2rem] border-4 border-dashed border-slate-100 hover:border-blue-200 hover:bg-blue-50/30 transition-all cursor-pointer group">
                  <ImageIcon className="w-8 h-8 text-slate-300 group-hover:text-blue-500 mb-2 transition-colors" />
                  <span className="font-bold text-slate-400 group-hover:text-blue-600">Upload Images</span>
                  <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                </label>
                <div className="flex flex-col gap-4">
                   <Textarea 
                     placeholder="Or paste questions here..." 
                     className="min-h-[140px] rounded-[2rem] bg-slate-50 border-none p-6"
                     onKeyDown={(e) => {
                       if (e.key === 'Enter' && e.ctrlKey) {
                         handleManualText(e.currentTarget.value);
                       }
                     }}
                   />
                   <Button 
                     onClick={(e) => {
                       const textarea = e.currentTarget.previousElementSibling as HTMLTextAreaElement;
                       handleManualText(textarea.value);
                     }}
                     className="h-14 rounded-2xl bg-slate-900 text-white font-bold"
                   >
                     Parse Text
                   </Button>
                </div>
              </div>
            </Card>
          </section>
        ) : (
          <section className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-[10px] font-black uppercase tracking-widest text-blue-500">Exam Settings</Label>
                <Input 
                  value={generatedData.title}
                  onChange={(e) => setGeneratedData({...generatedData, title: e.target.value})}
                  className="text-3xl font-black h-14 bg-transparent border-none p-0 focus-visible:ring-0"
                />
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-white rounded-2xl p-3 flex items-center gap-3 shadow-sm">
                   <Label className="text-[10px] font-black uppercase text-slate-400">Duration (Min)</Label>
                   <Input 
                     type="number" 
                     value={duration} 
                     onChange={(e) => setDuration(e.target.value)}
                     className="w-16 h-8 text-center font-bold border-none bg-slate-100 rounded-lg"
                   />
                </div>
              </div>
            </div>

            <div className="space-y-6">
              {generatedData.questions.map((q, idx) => (
                <Card key={idx} className="bg-white border-none rounded-[2rem] overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-8 space-y-6">
                    <div className="flex justify-between items-start gap-4">
                      <div className="bg-slate-900 text-white w-10 h-10 rounded-xl flex items-center justify-center font-black shrink-0">
                        {idx + 1}
                      </div>
                      <Textarea 
                        value={q.text} 
                        onChange={(e) => {
                          const newQs = [...generatedData.questions];
                          newQs[idx].text = e.target.value;
                          setGeneratedData({...generatedData, questions: newQs});
                        }}
                        className="flex-1 bg-transparent border-none font-bold text-lg min-h-[60px] resize-none"
                      />
                      <Button variant="ghost" size="icon" className="text-slate-300 hover:text-red-500">
                        <Trash2 className="w-5 h-5" />
                      </Button>
                    </div>

                    {q.type === 'mcq' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-14">
                        {q.options?.map((opt, oIdx) => (
                          <div key={oIdx} className="relative">
                             <Input 
                               value={opt}
                               className={cn(
                                 "h-12 bg-slate-50 border-none rounded-xl font-medium pl-10",
                                 q.correctAnswer === String.fromCharCode(65 + oIdx) && "bg-green-50 text-green-700 ring-1 ring-green-200"
                               )}
                               onChange={(e) => {
                                 const newQs = [...generatedData.questions];
                                 newQs[idx].options![oIdx] = e.target.value;
                                 setGeneratedData({...generatedData, questions: newQs});
                               }}
                             />
                             <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-black text-slate-300">
                               {String.fromCharCode(65 + oIdx)}
                             </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="flex gap-4 pt-8">
              <Button 
                variant="outline" 
                className="flex-1 h-16 rounded-full border-2 border-slate-200 text-slate-600 font-black uppercase tracking-widest hover:bg-white"
                onClick={() => setGeneratedData(null)}
              >
                Discard & Reset
              </Button>
              <Button 
                className="flex-1 h-16 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-widest shadow-xl shadow-blue-200"
                onClick={handleSaveExam}
                disabled={isSaving}
              >
                {isSaving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Check className="w-5 h-5 mr-2" />}
                Publish Exam
              </Button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
