
'use client';

import { useMemo } from 'react';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, where, orderBy, doc, updateDoc, writeBatch } from 'firebase/firestore';
import { 
  Bell, 
  Check, 
  Info, 
  CheckCircle2, 
  AlertTriangle, 
  Megaphone,
  X,
  Inbox
} from 'lucide-react';
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle, 
  SheetTrigger 
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

export function NotificationCenter() {
  const { user } = useUser();
  const db = useFirestore();

  const notificationsQuery = useMemo(() => {
    if (!db || !user?.uid) return null;
    return query(
      collection(db, 'notifications'),
      where('userId', 'in', [user.uid, 'all']),
      orderBy('timestamp', 'desc')
    );
  }, [db, user?.uid]);

  const { data: notifications, loading } = useCollection(db ? notificationsQuery : null);

  const unreadCount = useMemo(() => {
    return notifications?.filter(n => n.status === 'unread').length || 0;
  }, [notifications]);

  const handleMarkAsRead = async (id: string) => {
    if (!db) return;
    try {
      await updateDoc(doc(db, 'notifications', id), { status: 'read' });
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkAllRead = async () => {
    if (!db || !notifications) return;
    const batch = writeBatch(db);
    notifications.forEach(n => {
      if (n.status === 'unread') {
        batch.update(doc(db, 'notifications', n.id), { status: 'read' });
      }
    });
    await batch.commit();
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative h-11 w-11 rounded-full bg-secondary text-muted-foreground hover:bg-muted">
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-2.5 right-2.5 w-4 h-4 bg-primary text-white text-[10px] font-black rounded-full flex items-center justify-center ring-2 ring-background animate-in zoom-in">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md p-0 bg-background border-l border-border rounded-l-[3rem] shadow-2xl overflow-hidden flex flex-col">
        <SheetHeader className="p-8 border-b border-border bg-card">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <SheetTitle className="text-2xl font-black italic uppercase tracking-tight">Inbox</SheetTitle>
              <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Your activities & updates</p>
            </div>
            {unreadCount > 0 && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleMarkAllRead}
                className="text-[10px] font-black uppercase tracking-widest text-primary hover:text-primary/80"
              >
                Clear All
              </Button>
            )}
          </div>
        </SheetHeader>

        <ScrollArea className="flex-1">
          <div className="p-4 space-y-2">
            {loading ? (
              <div className="py-20 text-center space-y-4">
                <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto" />
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Loading Alerts...</p>
              </div>
            ) : !notifications || notifications.length === 0 ? (
              <div className="py-32 text-center space-y-4 opacity-20">
                <Inbox className="w-16 h-16 mx-auto" />
                <p className="text-lg font-black uppercase italic tracking-tighter">Everything is up to date</p>
              </div>
            ) : (
              notifications.map((notif: any) => (
                <div 
                  key={notif.id}
                  onClick={() => handleMarkAsRead(notif.id)}
                  className={cn(
                    "p-6 rounded-[2rem] border transition-all cursor-pointer group relative",
                    notif.status === 'unread' 
                      ? "bg-primary/5 border-primary/20 shadow-sm" 
                      : "bg-card border-border hover:bg-secondary/50"
                  )}
                >
                  <div className="flex gap-4">
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                      notif.type === 'success' ? "bg-green-500/10 text-green-600" :
                      notif.type === 'announcement' ? "bg-primary/10 text-primary" :
                      notif.type === 'warning' ? "bg-amber-500/10 text-amber-600" : "bg-secondary text-muted-foreground"
                    )}>
                      {notif.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> :
                       notif.type === 'announcement' ? <Megaphone className="w-5 h-5" /> :
                       notif.type === 'warning' ? <AlertTriangle className="w-5 h-5" /> : <Info className="w-5 h-5" />}
                    </div>
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-black text-sm truncate uppercase tracking-tight">{notif.title}</h4>
                        <span className="text-[9px] font-bold text-muted-foreground uppercase whitespace-nowrap">
                          {formatDistanceToNow(new Date(notif.timestamp), { addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                        {notif.message}
                      </p>
                    </div>
                    {notif.status === 'unread' && (
                      <div className="absolute top-6 right-6 w-2 h-2 bg-primary rounded-full" />
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
