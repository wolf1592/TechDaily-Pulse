
"use client";

import React, { useEffect, useState, Suspense, useMemo } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { getArticles, deleteArticle, seedInitialData, updateArticle, getCategories, createArticle } from '@/database/firestore';
import { Article, Category } from '@/app/types/article';
import { ARTICLES } from '@/lib/mock-data';
import { Button } from '@/components/ui/button';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  Edit, Trash2, Plus, ExternalLink, Database, Loader2, FileText, 
  Users, CheckCircle2, Clock, FileEdit, Search, Zap, 
  Download, FilterX, Eye, Flame, Trash, CheckSquare, 
  ChevronDown, MoreHorizontal, X, Activity, TrendingUp, 
  ArrowUpRight, AlertCircle, Save, Gauge, Server, 
  Github, Newspaper, MousePointer2
} from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { Checkbox } from '@/components/ui/checkbox';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

const visitorData = [
  { name: 'Pzt', visitors: 450, pageViews: 1200 },
  { name: 'Sal', visitors: 520, pageViews: 1450 },
  { name: 'Çar', visitors: 480, pageViews: 1300 },
  { name: 'Per', visitors: 610, pageViews: 1800 },
  { name: 'Cum', visitors: 590, pageViews: 1700 },
  { name: 'Cmt', visitors: 750, pageViews: 2200 },
  { name: 'Paz', visitors: 820, pageViews: 2500 },
];

function AdminDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category');
  
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  
  const [quickTitle, setQuickTitle] = useState('');
  const [quickNotes, setQuickNotes] = useState('');
  const [isSavingDraft, setIsSavingDraft] = useState(false);

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>(categoryParam || 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [liveVisitors, setLiveVisitors] = useState(12);

  const { toast } = useToast();

  useEffect(() => {
    setIsMounted(true);
    loadData();
    const interval = setInterval(() => {
      setLiveVisitors(prev => Math.max(5, prev + Math.floor(Math.random() * 5) - 2));
    }, 5000);
    return () => clearInterval(interval);
  }, [categoryFilter, statusFilter]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [articlesData, categoriesData] = await Promise.all([
        getArticles(undefined, categoryFilter === 'all' ? undefined : categoryFilter),
        getCategories()
      ]);
      
      let filtered = articlesData;
      if (statusFilter !== 'all') {
        filtered = articlesData.filter(a => a.status === statusFilter);
      }
      
      setArticles(filtered);
      setCategories(categoriesData);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const topArticles = useMemo(() => 
    [...articles].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 3)
  , [articles]);

  const needsUpdate = useMemo(() => 
    articles.filter(a => (a.views < 500) || !a.focusKeyword).slice(0, 3)
  , [articles]);

  const handleQuickDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle) return;
    setIsSavingDraft(true);
    try {
      await createArticle({
        title: quickTitle,
        excerpt: quickNotes,
        content: '<p>Taslak içerik...</p>',
        category: 'Software',
        author: 'Admin',
        imageUrl: '',
        readTime: '1 dk',
        status: 'draft',
        date: new Date().toISOString(),
        focusKeyword: '',
        commentsDisabled: false,
        isFeatured: false
      });
      setQuickTitle('');
      setQuickNotes('');
      toast({ title: "Başarılı", description: "Hızlı taslak kaydedildi." });
      loadData();
    } catch (err) {
      toast({ variant: "destructive", title: "Hata", description: "Taslak kaydedilemedi." });
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleSeed = async () => {
    if (!confirm('Örnek veriler yüklenecek. Devam edilsin mi?')) return;
    setSeeding(true);
    try {
      await seedInitialData(ARTICLES);
      toast({ title: "Başarılı", description: "Örnek veriler yüklendi." });
      loadData();
    } catch (error: any) {
      toast({ variant: "destructive", title: "Hata", description: error.message });
    } finally {
      setSeeding(false);
    }
  };

  const handleExport = () => {
    setExporting(true);
    try {
      const dataStr = JSON.stringify(articles, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      const exportFileDefaultName = `articles-export-${new Date().toISOString()}.json`;
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
      toast({ title: "Başarılı", description: "Veriler JSON olarak dışa aktarıldı." });
    } catch (e) {
      toast({ variant: "destructive", title: "Hata", description: "Dışa aktarma başarısız." });
    } finally {
      setExporting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bu makaleyi silmek istediğinize emin misiniz?')) return;
    try {
      await deleteArticle(id);
      setArticles(articles.filter(a => a.id !== id));
      toast({ title: "Başarılı", description: "Makale silindi." });
    } catch (error) {
      toast({ variant: "destructive", title: "Hata", description: "Hata oluştu." });
    }
  };

  const handleBulkDelete = async () => {
    if (!confirm(`${selectedIds.length} makaleyi silmek istediğinize emin misiniz?`)) return;
    try {
      await Promise.all(selectedIds.map(id => deleteArticle(id)));
      setArticles(articles.filter(a => !selectedIds.includes(a.id)));
      setSelectedIds([]);
      toast({ title: "Başarılı", description: "Seçili makaleler silindi." });
    } catch (error) {
      toast({ variant: "destructive", title: "Hata", description: "Toplu silme başarısız." });
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredArticles.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredArticles.map(a => a.id));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const filteredArticles = articles.filter(a => 
    a.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setCategoryFilter('all');
    router.push('/admin');
  };

  const totalViews = articles.reduce((sum, art) => sum + (art.views || 0), 0);

  if (!isMounted || (loading && articles.length === 0)) return (
    <div className="flex flex-col items-center justify-center p-24 gap-4">
      <Loader2 className="w-10 h-10 animate-spin text-primary" />
      <p className="text-muted-foreground animate-pulse font-bold">Veriler analiz ediliyor...</p>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { title: "İçerik Havuzu", value: articles.length, icon: FileText, color: "primary", sub: "Toplam makale" },
          { title: "Etki Puanı", value: totalViews.toLocaleString(), icon: Users, color: "accent", sub: "Toplam görüntülenme" },
          { title: "Yayındakiler", value: articles.filter(a => a.status === 'published').length, icon: CheckCircle2, color: "green-500", sub: "Canlı içerik" },
          { title: "Ziyaretçi", value: liveVisitors, icon: MousePointer2, color: "orange-500", sub: "Şu an aktif", isLive: true }
        ].map((stat, i) => (
          <Card key={i} className={`relative overflow-hidden group hover:shadow-xl transition-all border-l-4 border-l-${stat.color}`}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{stat.title}</CardTitle>
              <stat.icon className={cn(`w-4 h-4 text-${stat.color}`, stat.isLive && "animate-pulse")} />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black">{stat.value}</div>
              <div className="flex items-center gap-2 mt-1">
                {stat.isLive && (
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
                  </span>
                )}
                <p className="text-[10px] text-muted-foreground font-bold uppercase">{stat.sub}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <Card className="lg:col-span-8 rounded-[2.5rem] border-none shadow-xl bg-card overflow-hidden">
          <CardHeader className="p-8 pb-0">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl font-black uppercase tracking-tight flex items-center gap-2">
                  <Activity className="w-5 h-5 text-primary" /> Ziyaretçi Nabzı
                </CardTitle>
                <CardDescription className="font-medium">Son 7 günlük trafik akışı.</CardDescription>
              </div>
              <Badge className="bg-primary/10 text-primary border-none px-4 py-1.5 font-black text-[10px] uppercase">Haftalık</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-8 pt-4">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={visitorData}>
                  <defs>
                    <linearGradient id="colorVis" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted))" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: 600}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: 600}} dx={-10} />
                  <Tooltip />
                  <Area type="monotone" dataKey="visitors" stroke="hsl(var(--primary))" strokeWidth={4} fillOpacity={1} fill="url(#colorVis)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-4 space-y-6">
          <Card className="rounded-[2.5rem] border-none shadow-lg bg-card">
            <CardHeader className="p-6 pb-2"><CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2 text-primary"><TrendingUp className="w-4 h-4" /> En İyiler</CardTitle></CardHeader>
            <CardContent className="p-6 pt-0 space-y-4">
              {topArticles.map((art, i) => (
                <Link key={art.id} href={`/article/${art.slug}`} className="flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-[10px] font-black">{i+1}</div>
                    <p className="text-xs font-bold line-clamp-1 group-hover:text-primary">{art.title}</p>
                  </div>
                  <span className="text-[10px] font-black text-muted-foreground">{(art.views/1000).toFixed(1)}K</span>
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="bg-card rounded-[2.5rem] border shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead className="w-12 pl-6"><Checkbox checked={selectedIds.length === filteredArticles.length && filteredArticles.length > 0} onCheckedChange={toggleSelectAll} /></TableHead>
                <TableHead className="font-black uppercase text-[10px] tracking-widest pl-4">İçerik & Yazar</TableHead>
                <TableHead className="font-black uppercase text-[10px] tracking-widest">Kategori</TableHead>
                <TableHead className="font-black uppercase text-[10px] tracking-widest">Durum</TableHead>
                <TableHead className="font-black uppercase text-[10px] tracking-widest">Etki</TableHead>
                <TableHead className="font-black uppercase text-[10px] tracking-widest text-right pr-8">İşlemler</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredArticles.map((article) => (
                <TableRow key={article.id} className="group hover:bg-muted/10 transition-all border-b-muted/50">
                  <TableCell className="pl-6"><Checkbox checked={selectedIds.includes(article.id)} onCheckedChange={() => toggleSelect(article.id)} /></TableCell>
                  <TableCell className="pl-4 py-5">
                    <div className="flex items-center gap-4">
                      <Avatar className="w-10 h-10 border-2 border-background"><AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${article.author}`} /><AvatarFallback>{article.author?.[0]}</AvatarFallback></Avatar>
                      <div className="flex flex-col"><span className="font-bold text-base leading-tight group-hover:text-primary line-clamp-1">{article.title}</span><span className="text-[10px] text-muted-foreground font-black uppercase mt-1">Yazan: {article.author}</span></div>
                    </div>
                  </TableCell>
                  <TableCell><Badge variant="outline" className="font-black uppercase text-[9px] border-primary/20 text-primary">{article.category}</Badge></TableCell>
                  <TableCell><Badge className={cn("font-black uppercase text-[8px]", article.status === 'published' ? "bg-green-500/10 text-green-500" : "bg-yellow-500/10 text-yellow-500")}>{article.status || 'published'}</Badge></TableCell>
                  <TableCell><div className="flex items-center gap-2"><span className="text-xs font-black">{article.views?.toLocaleString()}</span>{article.views > 5000 && <Flame className="w-3.5 h-3.5 text-orange-500 animate-pulse" />}</div></TableCell>
                  <TableCell className="text-right pr-8">
                    <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Link href={`/article/${article.slug}`} target="_blank"><Button variant="ghost" size="icon" className="hover:bg-blue-500/10 hover:text-blue-500 rounded-full"><Eye className="w-4 h-4" /></Button></Link>
                      <Link href={`/admin/articles/edit/${article.id}`}><Button variant="ghost" size="icon" className="hover:bg-primary/10 hover:text-primary rounded-full"><Edit className="w-4 h-4" /></Button></Link>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(article.id)} className="hover:text-destructive"><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <Suspense fallback={<div className="p-12 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></div>}>
      <AdminDashboardContent />
    </Suspense>
  );
}
