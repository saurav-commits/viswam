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
  ChevronDown,
  AlertCircle,
  WifiOff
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
  const [linkStatus, setLinkStatus] = useState<'active' | 'offline'>('active');
  const [showErrorBanner, setShowErrorBanner] = useState(false);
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
    setShowErrorBanner(false);

    try {
      // 3. Make the network request (via server action which wraps our AI flow)
      const response = await resolveDoubt({
        query: userMessage.text,
        mediaUri: currentMedia?.url,
        mediaType: currentMedia?.type
      });

      // Clear network failure indicators
      setLinkStatus('active');
      setShowErrorBanner(false);

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'ai',
        text: response
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error: any) {
      console.error("Link Terminal Execution Failure:", error);
      
      // Trigger error states
      setLinkStatus('offline');
      setShowErrorBanner(true);

      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'ai',
        text: "System connection lost. Please check your configuration or try again."
      };
      setMessages(prev => [...prev, errorMsg]);
      
      toast({ variant: 'destructive', title: 'Expert Node Offline', description: 'Failed to establish AI link.' });
    } finally {
      setIsLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-end p-4 md:p-8 pointer-events-none">
      <div className="w-full max-w-[450px] h-[600px] max-h-[80vh] bg-card border-none rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden pointer-events-auto animate-in slide-in-from-bottom-4 duration-500 ring-1 ring-border">
        
        {/* Header */}
        <div className="bg-primary p-6 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center shadow-inner">
              <BrainCircuit className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-black italic uppercase tracking-tighter text-lg leading-none">24/7 Expert Hub</h3>
              <div className="flex items-center gap-1.5 mt-1.5">
                <div className={cn(
                  "w-2 h-2 rounded-full",
                  linkStatus === 'active' ? "bg-green-400 animate-pulse" : "bg-red-500"
                )} />
                <span className={cn(
                  "text-[9px] font-black uppercase tracking-widest",
                  linkStatus === 'active' ? "text-white/70" : "text-red-200"
                )}>
                  ● AI LINK {linkStatus === 'active' ? 'ACTIVE' : 'OFFLINE'}
                </span>
              </div>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} className="rounded-full bg-white/10 hover:bg-white/20 text-white">
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Error Banner */}
        {showErrorBanner && (
          <div className="bg-red-600 p-3 flex items-center justify-center gap-3 animate-in slide-in-from-top duration-300">
             <WifiOff className="w-4 h-4 text-white" />
             <p className="text-[10px] font-black text-white uppercase tracking-widest">Connection to academic engine interrupted</p>
          </div>
        )}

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
        <div className="p-6 bg-card border-t border-border space-y-4 shrink-0">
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
                id="studentInput"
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