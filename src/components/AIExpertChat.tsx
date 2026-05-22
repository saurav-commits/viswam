'use client';

import { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  X, 
  BrainCircuit, 
  Loader2, 
  Paperclip, 
  Image as ImageIcon,
  FileText,
  User,
  Sparkles,
  ChevronDown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { resolveDoubt } from '@/ai/flows/doubt-resolver';
import { useToast } from '@/hooks/use-toast';

interface Message {
  id: string;
  role: 'user' | 'ai';
  text: string;
  mediaUrl?: string;
  mediaType?: string;
}

export function AIExpertChat({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<{ url: string; type: string; file: File } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      toast({ variant: 'destructive', title: 'File too large', description: 'Maximum size is 10MB' });
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      setSelectedMedia({
        url: ev.target?.result as string,
        type: file.type,
        file: file
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSend = async () => {
    if ((!input.trim() && !selectedMedia) || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input || (selectedMedia?.type.includes('image') ? 'Analyzing this image...' : 'Analyzing this document...'),
      mediaUrl: selectedMedia?.url,
      mediaType: selectedMedia?.type
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    const currentMedia = selectedMedia;
    setSelectedMedia(null);
    setIsLoading(true);

    try {
      const response = await resolveDoubt({
        query: userMessage.text,
        mediaUri: currentMedia?.url,
        mediaType: currentMedia?.type
      });

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'ai',
        text: response
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Expert Node Offline', description: 'Failed to establish AI link. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-end p-4 md:p-8 pointer-events-none">
      <div className="w-full max-w-[450px] h-[600px] max-h-[80vh] bg-card border-none rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden pointer-events-auto animate-in slide-in-from-bottom-4 duration-500 ring-1 ring-border">
        {/* Header */}
        <div className="bg-primary p-6 text-white flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center shadow-inner">
              <BrainCircuit className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-black italic uppercase tracking-tighter text-lg leading-none">24/7 Expert Hub</h3>
              <div className="flex items-center gap-1.5 mt-1.5">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-[9px] font-black uppercase tracking-widest opacity-70">AI Link Active</span>
              </div>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} className="rounded-full bg-white/10 hover:bg-white/20 text-white">
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Chat Area */}
        <ScrollArea className="flex-1 p-6 bg-secondary/20">
          <div className="space-y-6">
            {messages.length === 0 && (
              <div className="py-20 text-center space-y-4 opacity-40">
                <Sparkles className="w-12 h-12 mx-auto text-primary" />
                <p className="text-sm font-bold uppercase tracking-widest px-10">How can our expert logic engine assist your studies today?</p>
              </div>
            )}
            
            {messages.map((msg) => (
              <div key={msg.id} className={cn("flex flex-col", msg.role === 'user' ? "items-end" : "items-start")}>
                <div className={cn(
                  "max-w-[85%] p-5 rounded-[1.8rem] text-sm font-medium shadow-sm",
                  msg.role === 'user' ? "bg-primary text-white rounded-tr-none" : "bg-card border border-border rounded-tl-none text-foreground"
                )}>
                  {msg.mediaUrl && (
                    <div className="mb-4 rounded-xl overflow-hidden border border-white/20 shadow-md">
                      {msg.mediaType?.includes('image') ? (
                        <img src={msg.mediaUrl} alt="Visual Context" className="w-full h-auto object-contain max-h-[200px]" />
                      ) : (
                        <div className="bg-secondary p-4 flex items-center gap-3">
                          <FileText className="w-6 h-6 text-primary" />
                          <span className="text-[10px] font-black uppercase">Document Node Attached</span>
                        </div>
                      )}
                    </div>
                  )}
                  <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                </div>
                <div className="flex items-center gap-2 mt-2 px-2">
                   {msg.role === 'ai' && <BrainCircuit className="w-3 h-3 text-primary" />}
                   <span className="text-[8px] font-black uppercase text-muted-foreground tracking-[0.2em]">
                     {msg.role === 'user' ? 'Student' : 'AI EXPERT'}
                   </span>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex flex-col items-start">
                <div className="bg-card border border-border p-5 rounded-[1.8rem] rounded-tl-none flex items-center gap-3">
                   <Loader2 className="w-4 h-4 animate-spin text-primary" />
                   <span className="text-xs font-bold text-muted-foreground animate-pulse">Forging logical response...</span>
                </div>
              </div>
            )}
            <div ref={scrollRef} />
          </div>
        </ScrollArea>

        {/* Input Area */}
        <div className="p-6 bg-card border-t border-border space-y-4">
          {selectedMedia && (
            <div className="flex items-center gap-3 bg-primary/5 p-3 rounded-2xl border border-primary/20 animate-in fade-in zoom-in-95">
              {selectedMedia.type.includes('image') ? <ImageIcon className="w-5 h-5 text-primary" /> : <FileText className="w-5 h-5 text-primary" />}
              <span className="flex-1 text-[10px] font-black uppercase truncate text-primary">{selectedMedia.file.name}</span>
              <button onClick={() => setSelectedMedia(null)} className="p-1 hover:bg-primary/10 rounded-full">
                <X className="w-4 h-4 text-primary" />
              </button>
            </div>
          )}
          
          <div className="flex items-center gap-3">
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*,application/pdf" onChange={handleFileSelect} />
            <Button 
              type="button" 
              variant="secondary" 
              size="icon" 
              onClick={() => fileInputRef.current?.click()}
              className="h-14 w-14 rounded-2xl bg-secondary shrink-0 hover:bg-primary hover:text-white transition-all shadow-sm"
              disabled={isLoading}
            >
              <Paperclip className="w-6 h-6" />
            </Button>
            <div className="relative flex-1">
              <Input 
                placeholder="Query expert systems..."
                className="h-14 bg-secondary border-none rounded-2xl px-6 text-base font-bold focus-visible:ring-2 focus-visible:ring-primary/20 transition-all shadow-inner"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                disabled={isLoading}
              />
            </div>
            <Button 
              onClick={handleSend}
              disabled={(!input.trim() && !selectedMedia) || isLoading}
              className="h-14 w-14 rounded-2xl bg-primary text-white shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all shrink-0"
            >
              <Send className="w-6 h-6" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
