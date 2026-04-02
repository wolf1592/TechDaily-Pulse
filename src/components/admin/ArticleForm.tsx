
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Article, Category, ArticleStatus, ArticleRevision } from '@/app/types/article';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { getCategories, getArticles } from '@/database/firestore';
import { 
  Loader2, Save, ArrowLeft, Sparkles, Globe, Search, 
  CheckCircle2, XCircle, History, Layout,
  Hash, ImageIcon, Wand2, MessageSquareOff,
  Library
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from '@/components/ui/switch';
import Image from 'next/image';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ArticleFormProps {
  initialData?: Article;
  onSubmit: (data: any) => Promise<void>;
}

export function ArticleForm({ initialData, onSubmit }: ArticleFormProps) {
  const [loading, setLoading] = useState(false);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiSummarizing, setAiSummarizing] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  
  const router = useRouter();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState<Omit<Article, 'id' | 'views'>>({
    title: initialData?.title || '',
    slug: initialData?.slug || '',
    excerpt: initialData?.excerpt || '',
    content: initialData?.content || '',
    category: initialData?.category || 'Software',
    author: initialData?.author || '',
    imageUrl: initialData?.imageUrl || '',
    imageAltText: initialData?.imageAltText || '',
    readTime: initialData?.readTime || '',
    isFeatured: initialData?.isFeatured || false,
    status: initialData?.status || 'draft',
    date: initialData?.date || new Date().toISOString(),
    publishedAt: initialData?.publishedAt || new Date().toISOString(),
    focusKeyword: initialData?.focusKeyword || '',
    seoTitle: initialData?.seoTitle || '',
    seoDescription: initialData?.seoDescription || '',
    commentsDisabled: initialData?.commentsDisabled || false,
    revisions: initialData?.revisions || [],
  });

  useEffect(() => {
    async function load() {
      const [cats, arts] = await Promise.all([
        getCategories(),
        getArticles()
      ]);
      setCategories(cats);
      const images = Array.from(new Set(arts.map(a => a.imageUrl).filter(Boolean)));
      setExistingImages(images);
    }
    load();
  }, []);

  const seoScore = useMemo(() => {
    let score = 0;
    const checks = {
      titleLength: formData.title.length >= 40 && formData.title.length <= 70,
      keywordInTitle: formData.focusKeyword && formData.title.toLowerCase().includes(formData.focusKeyword.toLowerCase()),
      excerptLength: formData.excerpt.length >= 120 && formData.excerpt.length <= 160,
      contentLength: formData.content.split(' ').length > 300,
      hasImageAlt: !!formData.imageAltText,
      keywordInContent: formData.focusKeyword && formData.content.toLowerCase().includes(formData.focusKeyword.toLowerCase()),
    };
    if (checks.titleLength) score += 20;
    if (checks.keywordInTitle) score += 20;
    if (checks.excerptLength) score += 20;
    if (checks.contentLength) score += 15;
    if (checks.hasImageAlt) score += 10;
    if (checks.keywordInContent) score += 15;
    return { score, checks };
  }, [formData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const newRevision: ArticleRevision = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      title: formData.title,
      content: formData.content,
    };
    const updatedRevisions = [newRevision, ...(formData.revisions || [])].slice(0, 10);
    try {
      await onSubmit({ 
        ...formData, 
        views: initialData?.views || 0,
        revisions: updatedRevisions 
      });
      router.push('/admin');
    } catch (error) {
      toast({ variant: "destructive", title: "Hata", description: "Makale kaydedilemedi." });
    } finally {
      setLoading(false);
    }
  };

  const handleAiGenerate = async () => {
    toast({ title: "Bilgi", description: "AI özellikleri statik dışa aktarma modunda devre dışıdır." });
  };

  const handleAiSummarize = async () => {
    toast({ title: "Bilgi", description: "AI özellikleri statik dışa aktarma modunda devre dışıdır." });
  };

  const generateSlug = () => {
    const slug = formData.title
      .toLowerCase()
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    setFormData({ ...formData, slug });
    toast({ title: "Başarılı", description: "URL uzantısı oluşturuldu." });
  };

  const restoreRevision = (rev: ArticleRevision) => {
    if (confirm('Bu sürüme geri dönmek istediğinize emin misiniz?')) {
      setFormData({ ...formData, title: rev.title, content: rev.content });
      toast({ title: "Başarılı", description: "Sürüm geri yüklendi." });
    }
  };

  return (
    <div className="space-y-6 max-w-7xl pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-6">
        <div className="flex items-center gap-4">
          <Button type="button" variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full hover:bg-primary/10"><ArrowLeft className="w-5 h-5" /></Button>
          <div>
            <h1 className="text-3xl font-black tracking-tight">{initialData ? 'Makaleyi Düzenle' : 'Yeni Makale'}</h1>
            <p className="text-muted-foreground text-sm font-medium">İçerik stratejinizi profesyonelce yönetin.</p>
          </div>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <Select value={formData.status} onValueChange={(v: ArticleStatus) => setFormData({...formData, status: v})}>
            <SelectTrigger className="w-[140px] font-bold rounded-full h-11"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">Taslak</SelectItem>
              <SelectItem value="published">Yayınlandı</SelectItem>
              <SelectItem value="scheduled">Planlandı</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={handleSubmit} size="lg" className="gap-2 shadow-xl shadow-primary/20 rounded-full h-11 px-8 font-black" disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {initialData ? 'Güncelle' : 'Yayınla'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          <Tabs defaultValue="editor" className="w-full">
            <TabsList className="bg-muted/50 p-1 mb-6 rounded-xl w-full sm:w-auto">
              <TabsTrigger value="editor" className="gap-2 flex-1 sm:flex-none"><Layout className="w-4 h-4" /> Editör</TabsTrigger>
              <TabsTrigger value="seo" className="gap-2 flex-1 sm:flex-none"><Globe className="w-4 h-4" /> SEO & SERP</TabsTrigger>
              <TabsTrigger value="history" className="gap-2 flex-1 sm:flex-none"><History className="w-4 h-4" /> Geçmiş</TabsTrigger>
            </TabsList>

            <TabsContent value="editor" className="space-y-6 animate-in slide-in-from-left-4 duration-300">
              <Card className="rounded-[2.5rem] border-none shadow-sm bg-card">
                <CardHeader><CardTitle className="text-xl font-black">Metin Editörü</CardTitle></CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Makale Başlığı</Label>
                      <span className={cn("text-[10px] font-black", formData.title.length > 70 ? "text-destructive" : "text-green-500")}>{formData.title.length}/70</span>
                    </div>
                    <div className="flex gap-2">
                      <Input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="Başlık girin..." required className="text-lg font-bold h-12 bg-secondary/20 border-none rounded-xl" />
                      <Button type="button" variant="outline" size="icon" onClick={generateSlug} className="rounded-xl h-12 w-12 shrink-0"><Wand2 className="w-4 h-4" /></Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">URL Uzantısı (Slug)</Label>
                    <Input value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})} required className="font-mono text-xs h-10 bg-secondary/20 border-none rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Kısa Özet</Label>
                      <Button type="button" variant="ghost" size="sm" className="h-6 text-[10px] font-black gap-1 text-primary hover:bg-primary/10" onClick={handleAiSummarize} disabled={aiSummarizing}><Sparkles className="w-3 h-3" /> AI ÖZETLE</Button>
                    </div>
                    <Textarea value={formData.excerpt} onChange={e => setFormData({...formData, excerpt: e.target.value, seoDescription: e.target.value})} className="h-24 bg-secondary/20 border-none rounded-2xl resize-none font-medium text-sm" placeholder="Özet girin..." required />
                  </div>
                  <div className="space-y-2 pt-4">
                    <div className="flex justify-between items-center mb-4">
                      <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Makale Gövdesi (HTML)</Label>
                      <Button type="button" variant="secondary" size="sm" className="gap-2 rounded-full font-bold" onClick={handleAiGenerate} disabled={aiGenerating}><Sparkles className="w-4 h-4 text-primary" /> AI ile İçerik Üret</Button>
                    </div>
                    <Textarea className="min-h-[600px] font-mono text-sm leading-relaxed bg-secondary/20 border-none rounded-2xl p-6" value={formData.content} onChange={e => setFormData({...formData, content: e.target.value})} required />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="seo" className="space-y-6 animate-in slide-in-from-left-4 duration-300">
              <Card className="rounded-[2.5rem] border-none shadow-sm overflow-hidden">
                <CardHeader className="bg-primary/5 border-b border-primary/10"><CardTitle className="flex items-center gap-2 text-xl font-black"><Globe className="w-5 h-5 text-primary" /> Google Önizleme</CardTitle></CardHeader>
                <CardContent className="pt-8 space-y-8">
                  <div className="p-8 bg-white dark:bg-zinc-900 rounded-3xl border shadow-inner max-w-2xl mx-auto space-y-1">
                    <p className="text-[10px] text-zinc-500">https://site.com/article/{formData.slug || '...' }</p>
                    <h4 className="text-[20px] text-[#1a0dab] dark:text-[#8ab4f8] font-medium">{formData.seoTitle || formData.title || 'Lütfen Bir Başlık Girin'}</h4>
                    <p className="text-[14px] text-zinc-600 dark:text-zinc-400 line-clamp-2">{formData.seoDescription || formData.excerpt || 'Makale özeti Google sonuçlarında böyle görünecek...'}</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t">
                    <div className="space-y-2">
                      <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Odak Anahtar Kelime</Label>
                      <Input value={formData.focusKeyword} onChange={e => setFormData({...formData, focusKeyword: e.target.value})} className="bg-secondary/20 border-none rounded-xl" />
                    </div>
                    <div className="space-y-2">
                      <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">SEO Başlığı</Label>
                      <Input value={formData.seoTitle} onChange={e => setFormData({...formData, seoTitle: e.target.value})} className="bg-secondary/20 border-none rounded-xl" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="history" className="animate-in slide-in-from-left-4 duration-300">
              <Card className="rounded-[2.5rem] border-none shadow-sm">
                <CardHeader><CardTitle className="flex items-center gap-2 text-xl font-black"><History className="w-5 h-5 text-primary" /> Sürüm Geçmişi</CardTitle></CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {formData.revisions?.map((rev, idx) => (
                      <div key={rev.id} className="flex items-center justify-between p-5 border rounded-[1.5rem] hover:bg-primary/5 transition-all group">
                        <div>
                          <p className="font-bold text-sm line-clamp-1">{rev.title}</p>
                          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-1">{new Date(rev.timestamp).toLocaleString('tr-TR')}</p>
                        </div>
                        <Button type="button" variant="outline" size="sm" className="rounded-full font-bold px-4" onClick={() => restoreRevision(rev)}>Geri Yükle</Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div className="lg:col-span-4 space-y-8">
          <Card className={cn("rounded-[2.5rem] border-none shadow-xl", seoScore.score > 80 ? "bg-green-500/5" : "bg-destructive/5")}>
            <CardHeader><CardTitle className="text-sm font-black uppercase tracking-widest">SEO Skoru: {seoScore.score}/100</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: 'Başlık Uzunluğu', check: seoScore.checks.titleLength },
                { label: 'Özet Uzunluğu', check: seoScore.checks.excerptLength },
                { label: 'İçerik Uzunluğu', check: seoScore.checks.contentLength },
                { label: 'Görsel Alt Etiketi', check: seoScore.checks.hasImageAlt },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between text-xs font-bold">
                  <span className="text-muted-foreground">{item.label}</span>
                  {item.check ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <XCircle className="w-4 h-4 text-destructive/40" />}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="rounded-[2.5rem] border-none shadow-sm">
            <CardHeader><CardTitle className="text-lg font-black">Yayın Bilgileri</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Kategori</Label>
                <Select value={formData.category} onValueChange={v => setFormData({...formData, category: v})}>
                  <SelectTrigger className="rounded-xl bg-secondary/20 border-none h-11"><SelectValue /></SelectTrigger>
                  <SelectContent>{categories.map(cat => <SelectItem key={cat.id} value={cat.name}>{cat.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center"><Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Görsel</Label><Button type="button" variant="ghost" size="sm" className="h-6 text-[10px] font-black" onClick={() => setLibraryOpen(true)}><Library className="w-3 h-3 mr-1" /> KÜTÜPHANE</Button></div>
                {formData.imageUrl && <div className="relative aspect-video rounded-2xl overflow-hidden border"><Image src={formData.imageUrl} alt="Önizleme" fill className="object-cover" unoptimized /></div>}
                <Input value={formData.imageUrl} onChange={e => setFormData({...formData, imageUrl: e.target.value})} placeholder="Görsel URL..." className="bg-secondary/20 border-none rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Yazar</Label><Input value={formData.author} onChange={e => setFormData({...formData, author: e.target.value})} className="bg-secondary/20 border-none rounded-xl" /></div>
                <div className="space-y-2"><Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Okuma Süresi</Label><Input value={formData.readTime} onChange={e => setFormData({...formData, readTime: e.target.value})} className="bg-secondary/20 border-none rounded-xl" /></div>
              </div>
              <div className="pt-4 space-y-3">
                <div className="flex items-center justify-between p-4 bg-primary/5 rounded-2xl border border-primary/10">
                  <Label htmlFor="feat" className="font-bold text-xs cursor-pointer">Manşette Göster</Label>
                  <Checkbox id="feat" checked={formData.isFeatured} onCheckedChange={v => setFormData({...formData, isFeatured: !!v})} />
                </div>
                <div className="flex items-center justify-between p-4 bg-destructive/5 rounded-2xl border border-destructive/10">
                  <Label htmlFor="comm" className="font-bold text-xs cursor-pointer">Yoruma Kapat</Label>
                  <Switch id="comm" checked={formData.commentsDisabled} onCheckedChange={v => setFormData({...formData, commentsDisabled: !!v})} />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={libraryOpen} onOpenChange={setLibraryOpen}>
        <DialogContent className="max-w-4xl rounded-[2.5rem] p-0 overflow-hidden border-none shadow-2xl">
          <div className="flex flex-col h-[70vh]">
            <DialogHeader className="p-8 border-b bg-muted/20"><DialogTitle className="text-2xl font-black">Medya Kütüphanesi</DialogTitle></DialogHeader>
            <div className="flex-grow overflow-y-auto p-8">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
                {existingImages.map((img, idx) => (
                  <div key={idx} className="relative aspect-square rounded-2xl overflow-hidden cursor-pointer border-4 border-transparent hover:border-primary transition-all" onClick={() => { setFormData({...formData, imageUrl: img}); setLibraryOpen(false); }}>
                    <Image src={img} alt="Library" fill className="object-cover" unoptimized />
                  </div>
                ))}
              </div>
            </div>
            <div className="p-6 border-t bg-muted/20 flex justify-end"><Button variant="outline" className="rounded-full px-8" onClick={() => setLibraryOpen(false)}>Kapat</Button></div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
