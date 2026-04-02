
"use client";

import React, { useEffect, useState } from 'react';
import { getMessages, markMessageRead, deleteMessage } from '@/database/firestore';
import { ContactMessage } from '@/app/types/article';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, MailOpen, Trash2, User } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function InboxPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMsg, setSelectedMsg] = useState<ContactMessage | null>(null);
  const { toast } = useToast();

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getMessages();
      setMessages(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleRead = async (msg: ContactMessage) => {
    setSelectedMsg(msg);
    if (!msg.read) {
      await markMessageRead(msg.id);
      setMessages(messages.map(m => m.id === msg.id ? { ...m, read: true } : m));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Silmek istediğinize emin misiniz?')) return;
    try {
      await deleteMessage(id);
      setMessages(messages.filter(m => m.id !== id));
      if (selectedMsg?.id === id) setSelectedMsg(null);
      toast({ title: "Mesaj silindi" });
    } catch (e) {
      toast({ variant: "destructive", title: "Hata" });
    }
  };

  if (loading) return <div className="p-12 text-center"><Loader2 className="w-10 h-10 animate-spin mx-auto text-primary" /></div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black">Gelen Kutusu</h1>
          <p className="text-muted-foreground font-medium">Ziyaretçilerinizden gelen mesajlar.</p>
        </div>
        <Badge className="bg-primary text-white px-4 py-1.5 rounded-full font-black text-[10px] uppercase">
          {messages.filter(m => !m.read).length} YENİ MESAJ
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <ScrollArea className="h-[calc(100vh-250px)]">
            <div className="space-y-3 pr-4">
              {messages.map((msg) => (
                <Card 
                  key={msg.id} 
                  className={cn(
                    "cursor-pointer transition-all border-none rounded-2xl group",
                    selectedMsg?.id === msg.id ? "bg-primary text-white shadow-xl" : "bg-card hover:bg-secondary/50",
                    !msg.read && selectedMsg?.id !== msg.id && "border-l-4 border-l-primary"
                  )}
                  onClick={() => handleRead(msg)}
                >
                  <CardContent className="p-5 flex items-center justify-between">
                    <div className="flex flex-col gap-1 overflow-hidden">
                      <div className="flex items-center gap-2">
                        {!msg.read && <div className="w-2 h-2 rounded-full bg-primary" />}
                        <span className="font-bold text-sm truncate">{msg.name}</span>
                      </div>
                      <span className={cn("text-[10px] font-black uppercase opacity-60", selectedMsg?.id === msg.id ? "text-white" : "text-primary")}>
                        {msg.subject}
                      </span>
                    </div>
                    <div className="flex flex-col items-end shrink-0">
                      <span className="text-[9px] font-bold opacity-50">
                        {msg.date ? format(new Date(msg.date), 'HH:mm', { locale: tr }) : '--:--'}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </div>

        <div className="lg:col-span-7">
          {selectedMsg ? (
            <Card className="rounded-[2.5rem] border-none shadow-xl bg-card overflow-hidden">
              <div className="p-8 bg-primary/5 border-b flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center shadow-lg"><User className="w-6 h-6" /></div>
                  <div>
                    <h3 className="text-xl font-black">{selectedMsg.name}</h3>
                    <p className="text-xs font-bold text-muted-foreground">{selectedMsg.email}</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(selectedMsg.id)} className="text-destructive"><Trash2 className="w-5 h-5" /></Button>
              </div>
              <CardContent className="p-8 space-y-6">
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase text-muted-foreground">KONU</span>
                  <h4 className="text-lg font-bold">{selectedMsg.subject}</h4>
                </div>
                <div className="p-6 bg-secondary/20 rounded-3xl text-base leading-relaxed font-medium">
                  {selectedMsg.message}
                </div>
                <Button asChild className="rounded-full px-8 font-black"><a href={`mailto:${selectedMsg.email}`}>CEVAPLA</a></Button>
              </CardContent>
            </Card>
          ) : (
            <div className="h-full flex items-center justify-center text-muted-foreground/30"><div className="text-center"><MailOpen className="w-20 h-20 mx-auto mb-4" /><p className="text-xl font-black uppercase">Mesaj Seçin</p></div></div>
          )}
        </div>
      </div>
    </div>
  );
}
