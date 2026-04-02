
"use client";

import React, { useEffect, useState } from 'react';
import { useParams, notFound } from 'next/navigation';
import { getPageBySlug, sendContactMessage } from '@/database/firestore';
import { StaticPage } from '@/app/types/article';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Mail, MapPin, Send, Twitter, Globe } from 'lucide-react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

export default function DynamicStaticPageClient() {
  const { slug } = useParams();
  const [page, setPage] = useState<StaticPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    async function load() {
      if (!slug) return;
      const data = await getPageBySlug(slug as string);
      setPage(data);
      setLoading(false);
    }
    load();
  }, [slug]);

  const handleContactSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSending(true);
    const formData = new FormData(e.currentTarget);
    try {
      await sendContactMessage({
        name: formData.get('name') as string,
        email: formData.get('email') as string,
        subject: formData.get('subject') as string,
        message: formData.get('message') as string,
      });
      toast({ title: "Mesajınız Gönderildi", description: "En kısa sürede size dönüş yapacağız." });
      (e.target as HTMLFormElement).reset();
    } catch (e) {
      toast({ variant: "destructive", title: "Hata", description: "Mesaj gönderilemedi." });
    } finally {
      setSending(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>;
  if (!page || page.status === 'draft') return notFound();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-grow">
        <div className="bg-primary/5 py-24 border-b">
          <div className="max-w-4xl mx-auto px-4 text-center space-y-6">
            <h1 className="text-5xl md:text-7xl font-black tracking-tight uppercase">{page.title}</h1>
            <div className="w-24 h-1.5 bg-primary mx-auto rounded-full" />
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
            <div className={cn(page.template === 'default' ? "lg:col-span-8 lg:col-start-3" : "lg:col-span-8")}>
              <div className="prose prose-slate dark:prose-invert max-w-none text-lg leading-relaxed font-medium" dangerouslySetInnerHTML={{ __html: page.content }} />
              {page.template === 'about' && (
                <div className="mt-20 space-y-24">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                    {page.stats?.map((stat) => (
                      <div key={stat.id} className="text-center p-8 bg-secondary/30 rounded-[2.5rem] border border-border/50">
                        <p className="text-4xl font-black text-primary mb-2">{stat.value}</p>
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{stat.label}</p>
                      </div>
                    ))}
                  </div>
                  <section>
                    <div className="flex items-center gap-3 mb-12"><div className="w-2 h-8 bg-primary rounded-full" /><h2 className="text-3xl font-black uppercase tracking-tight">Ekibimiz</h2></div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                      {page.team?.map((member) => (
                        <div key={member.id} className="group relative overflow-hidden rounded-[2.5rem] bg-card border shadow-sm">
                          <div className="aspect-square relative overflow-hidden"><Image src={member.imageUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${member.name}`} alt={member.name} fill className="object-cover group-hover:scale-110 transition-transform duration-700" /></div>
                          <div className="p-6 text-center">
                            <h4 className="text-xl font-black mb-1">{member.name}</h4>
                            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4">{member.role}</p>
                            <Button variant="outline" size="sm" className="rounded-full gap-2"><Twitter className="w-3.5 h-3.5" /> Takip Et</Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              )}
              {page.template === 'contact' && (
                <div className="mt-16 bg-card p-10 rounded-[3rem] border shadow-xl">
                  <div className="flex items-center gap-3 mb-10"><div className="w-2 h-8 bg-primary rounded-full" /><h2 className="text-2xl font-black uppercase tracking-tight">Bize Ulaşın</h2></div>
                  <form onSubmit={handleContactSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2"><Label>Adınız</Label><Input name="name" required className="bg-secondary/30 border-none rounded-xl h-12" /></div>
                    <div className="space-y-2"><Label>E-posta</Label><Input type="email" name="email" required className="bg-secondary/30 border-none rounded-xl h-12" /></div>
                    <div className="md:col-span-2 space-y-2"><Label>Konu</Label><Input name="subject" required className="bg-secondary/30 border-none rounded-xl h-12" /></div>
                    <div className="md:col-span-2 space-y-2"><Label>Mesaj</Label><Textarea name="message" required className="bg-secondary/30 border-none rounded-2xl h-40" /></div>
                    <Button type="submit" disabled={sending} className="md:col-span-2 h-14 rounded-full font-black text-lg gap-2">{sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />} MESAJI GÖNDER</Button>
                  </form>
                </div>
              )}
            </div>
            {page.template !== 'default' && (
              <div className="lg:col-span-4 space-y-8">
                {page.template === 'contact' && (
                  <><div className="bg-primary text-white p-10 rounded-[3rem] shadow-2xl">
                    <h3 className="text-2xl font-black mb-6 uppercase">İletişim</h3>
                    <div className="space-y-6">
                      <div className="flex items-center gap-4"><Mail className="w-5 h-5" /><div><p className="text-[10px] font-black uppercase opacity-60">E-posta</p><p className="font-bold">{page.contactEmail || 'info@site.com'}</p></div></div>
                      <div className="flex items-center gap-4"><MapPin className="w-5 h-5" /><div><p className="text-[10px] font-black uppercase opacity-60">Konum</p><p className="font-bold">İstanbul, Türkiye</p></div></div>
                    </div>
                  </div>{page.mapEmbed && <div className="rounded-[3rem] overflow-hidden border shadow-xl h-80" dangerouslySetInnerHTML={{ __html: page.mapEmbed }} />}</>
                )}
                {page.template === 'about' && (
                  <div className="sticky top-24 p-10 bg-secondary/30 rounded-[3rem] border space-y-6"><Globe className="w-12 h-12 text-primary" /><h3 className="text-2xl font-black uppercase">Vizyonumuz</h3><p className="font-medium text-muted-foreground leading-relaxed">Teknoloji dünyasındaki gelişmeleri en doğru ve tarafsız şekilde ulaştırmak için buradayız.</p></div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
