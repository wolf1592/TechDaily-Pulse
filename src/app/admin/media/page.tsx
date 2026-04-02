
"use client";

import React, { useEffect, useState, useCallback } from 'react';
import Image from 'next/image';
import { getArticles } from '@/database/firestore';
import { Article } from '@/app/types/article';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Loader2, 
  ImageIcon, 
  Search, 
  ExternalLink, 
  Link as LinkIcon, 
  FileText, 
  Clock, 
  Copy, 
  CheckCircle2, 
  Trash2, 
  Filter, 
  UploadCloud, 
  X,
  ChevronDown,
  Info,
  Maximize2
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

interface MediaItem {
  url: string;
  articles: Article[];
  size?: string;
  type?: string;
  dimensions?: string;
}

export default function MediaLibraryPage() {
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [uploading, setUploadProgress] = useState<number | null>(null);
  
  const { toast } = useToast();

  useEffect(() => {
    loadMedia();
  }, []);

  const loadMedia = async () => {
    setLoading(true);
    try {
      const allArticles = await getArticles();
      const urlMap = new Map<string, Article[]>();
      
      allArticles.forEach(article => {
        if (article.imageUrl) {
          const current = urlMap.get(article.imageUrl) || [];
          urlMap.set(article.imageUrl, [...current, article]);
        }
      });

      const items: MediaItem[] = Array.from(urlMap.entries()).map(([url, articles]) => ({
        url,
        articles,
        // Harici URL'ler için simüle edilmiş veriler
        size: Math.floor(Math.random() * 500 + 50) + ' KB',
        type: url.endsWith('.webp') ? 'WebP' : 'JPEG',
        dimensions: '1200 x 630'
      }));

      setMediaItems(items);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (url: string) => {
    navigator.clipboard.writeText(url);
    toast({ title: "Başarılı", description: "Görsel bağlantısı kopyalandı." });
  };

  const handleSimulatedUpload = () => {
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev === null || prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setUploadProgress(null);
            toast({ title: "Yüklendi", description: "Görsel kütüphaneye eklendi." });
          }, 500);
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  const filteredItems = mediaItems.filter(item => {
    const matchesSearch = item.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.articles.some(a => a.title.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = categoryFilter === 'all' || item.articles.some(a => a.category === categoryFilter);
    return matchesSearch && matchesCategory;
  });

  const toggleSelect = (url: string) => {
    setSelectedIds(prev => prev.includes(url) ? prev.filter(id => id !== url) : [...prev, url]);
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-24 gap-4">
      <Loader2 className="w-10 h-10 animate-spin text-primary" />
      <p className="text-muted-foreground animate-pulse font-bold">Medya havuzu analiz ediliyor...</p>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Header & Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight">Medya Kütüphanesi</h1>
          <p className="text-muted-foreground font-medium">Dijital varlıklarınızı profesyonelce yönetin.</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant={selectionMode ? "default" : "outline"} 
            onClick={() => {
              setSelectionMode(!selectionMode);
              setSelectedIds([]);
            }}
            className="rounded-full h-11 px-6 font-bold"
          >
            {selectionMode ? `Vazgeç (${selectedIds.length})` : 'Toplu Seçim'}
          </Button>
          <Button onClick={handleSimulatedUpload} className="rounded-full h-11 px-6 font-bold gap-2 shadow-lg shadow-primary/20">
            <UploadCloud className="w-4 h-4" /> Yeni Yükle
          </Button>
        </div>
      </div>

      {/* Dropzone Simulation */}
      <div 
        className="group relative p-12 border-2 border-dashed border-muted-foreground/20 rounded-[2.5rem] bg-secondary/10 hover:bg-primary/5 hover:border-primary/50 transition-all cursor-pointer text-center"
        onClick={handleSimulatedUpload}
      >
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-background shadow-xl flex items-center justify-center group-hover:scale-110 transition-transform">
            <UploadCloud className="w-8 h-8 text-primary" />
          </div>
          <div>
            <p className="text-lg font-black uppercase tracking-tight">Görseli Buraya Bırakın</p>
            <p className="text-sm text-muted-foreground font-medium">veya dosyalarınızı seçmek için tıklayın</p>
          </div>
        </div>
        {uploading !== null && (
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm rounded-[2.5rem] flex items-center justify-center p-12">
            <div className="w-full max-w-md space-y-4">
              <div className="flex justify-between font-black text-xs uppercase tracking-widest">
                <span>Yükleniyor...</span>
                <span>{uploading}%</span>
              </div>
              <Progress value={uploading} className="h-3" />
            </div>
          </div>
        )}
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row gap-4 items-center bg-card p-4 rounded-3xl border shadow-sm">
        <div className="relative flex-grow w-full md:w-auto">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Görsel URL veya makale başlığı ara..." 
            className="pl-11 h-12 rounded-2xl bg-secondary/50 border-none font-medium"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full md:w-[200px] h-12 rounded-2xl bg-secondary/50 border-none font-bold">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Kategori" />
          </SelectTrigger>
          <SelectContent className="rounded-2xl">
            <SelectItem value="all">Tüm Kategoriler</SelectItem>
            <SelectItem value="Software">Software</SelectItem>
            <SelectItem value="Hardware">Hardware</SelectItem>
            <SelectItem value="Gaming">Gaming</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Selection Actions Bar */}
      {selectedIds.length > 0 && (
        <div className="bg-primary text-white p-4 rounded-2xl flex items-center justify-between shadow-xl animate-in slide-in-from-top-4">
          <span className="font-black text-sm uppercase tracking-widest pl-4">{selectedIds.length} Görsel Seçildi</span>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" className="rounded-full h-9 font-bold px-6">WebP'ye Çevir</Button>
            <Button variant="destructive" size="sm" className="rounded-full h-9 font-bold px-6 gap-2">
              <Trash2 className="w-4 h-4" /> Seçilenleri Sil
            </Button>
          </div>
        </div>
      )}

      {/* Media Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
        {filteredItems.map((item, idx) => (
          <Card 
            key={idx} 
            className={cn(
              "group overflow-hidden rounded-[2rem] border-none shadow-sm hover:shadow-2xl transition-all cursor-pointer relative aspect-square",
              selectedIds.includes(item.url) && "ring-4 ring-primary"
            )}
            onClick={() => selectionMode ? toggleSelect(item.url) : setSelectedItem(item)}
          >
            <Image 
              src={item.url} 
              alt="Media" 
              fill 
              className="object-cover transition-transform duration-700 group-hover:scale-110"
              unoptimized
            />
            
            {/* Quick Actions Hover Overlay */}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              {!selectionMode && (
                <>
                  <Button 
                    size="icon" 
                    variant="secondary" 
                    className="w-10 h-10 rounded-full shadow-lg" 
                    onClick={(e) => {
                      e.stopPropagation();
                      copyToClipboard(item.url);
                    }}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                  <Button size="icon" variant="secondary" className="w-10 h-10 rounded-full shadow-lg">
                    <Maximize2 className="w-4 h-4" />
                  </Button>
                </>
              )}
              {selectionMode && (
                <div className={cn(
                  "w-8 h-8 rounded-full border-2 flex items-center justify-center",
                  selectedIds.includes(item.url) ? "bg-primary border-primary" : "bg-white/20 border-white"
                )}>
                  {selectedIds.includes(item.url) && <CheckCircle2 className="w-5 h-5 text-white" />}
                </div>
              )}
            </div>

            <div className="absolute bottom-3 left-3 right-3">
              <Badge className="bg-black/60 backdrop-blur-md text-white border-none text-[9px] font-black uppercase py-0.5 px-2">
                {item.articles.length} KULLANIM
              </Badge>
            </div>
          </Card>
        ))}

        {filteredItems.length === 0 && (
          <div className="col-span-full py-32 text-center space-y-4">
            <div className="w-24 h-24 bg-muted/50 rounded-full flex items-center justify-center mx-auto">
              <ImageIcon className="w-10 h-10 text-muted-foreground/30" />
            </div>
            <p className="text-muted-foreground font-black uppercase tracking-tighter text-xl">Aranan kriterlere uygun görsel yok</p>
            <Button variant="outline" onClick={() => {setSearchQuery(''); setCategoryFilter('all');}} className="rounded-full">
              Filtreleri Temizle
            </Button>
          </div>
        )}
      </div>

      {/* Professional Detail Dialog */}
      <Dialog open={!!selectedItem} onOpenChange={(open) => !open && setSelectedItem(null)}>
        <DialogContent className="max-w-5xl rounded-[3rem] p-0 overflow-hidden border-none shadow-2xl">
          {selectedItem && (
            <div className="grid grid-cols-1 lg:grid-cols-12 h-full lg:h-[85vh]">
              {/* Left: Image Preview */}
              <div className="lg:col-span-7 relative bg-muted/30 flex items-center justify-center p-8 border-r">
                <div className="relative w-full h-full min-h-[300px]">
                  <Image 
                    src={selectedItem.url} 
                    alt="Full view" 
                    fill 
                    className="object-contain"
                    unoptimized
                  />
                </div>
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
                  <Button variant="secondary" className="rounded-full shadow-lg font-bold gap-2">
                    <Maximize2 className="w-4 h-4" /> Tam Ekran
                  </Button>
                  <Button variant="secondary" className="rounded-full shadow-lg font-bold gap-2" onClick={() => copyToClipboard(selectedItem.url)}>
                    <LinkIcon className="w-4 h-4" /> Bağlantıyı Al
                  </Button>
                </div>
              </div>

              {/* Right: Info Panel */}
              <div className="lg:col-span-5 flex flex-col bg-card overflow-y-auto">
                <div className="p-8 border-b">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-black tracking-tight">Görsel Bilgileri</h2>
                    <Badge variant="outline" className="font-bold text-[10px]">{selectedItem.type}</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-secondary/20 p-4 rounded-2xl">
                      <p className="text-[10px] font-black text-muted-foreground uppercase mb-1">Dosya Boyutu</p>
                      <p className="text-sm font-bold">{selectedItem.size}</p>
                    </div>
                    <div className="bg-secondary/20 p-4 rounded-2xl">
                      <p className="text-[10px] font-black text-muted-foreground uppercase mb-1">Boyutlar</p>
                      <p className="text-sm font-bold">{selectedItem.dimensions} px</p>
                    </div>
                  </div>
                </div>

                <div className="p-8 flex-grow space-y-8">
                  {/* SEO Section */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-2">
                      <Info className="w-4 h-4" /> SEO & ERİŞİLEBİLİRLİK
                    </h4>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-muted-foreground uppercase">Global Alt Etiketi (Alt Text)</label>
                      <Input 
                        placeholder="Görseli betimleyen SEO dostu metin..." 
                        className="bg-secondary/20 border-none rounded-xl"
                        defaultValue="Teknoloji dünyasından güncel bir kare"
                      />
                      <p className="text-[9px] text-muted-foreground">Bu görsel makalelere eklendiğinde bu metin otomatik olarak kullanılacaktır.</p>
                    </div>
                  </div>

                  {/* Usage Section */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-2">
                        <FileText className="w-4 h-4" /> KULLANILDIĞI YERLER
                      </h4>
                      <Badge className="bg-primary/10 text-primary hover:bg-primary/20 border-none">{selectedItem.articles.length}</Badge>
                    </div>
                    <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                      {selectedItem.articles.map(article => (
                        <div key={article.id} className="flex items-center justify-between p-4 bg-secondary/10 rounded-2xl border group hover:border-primary/50 transition-all">
                          <div className="flex flex-col gap-1 overflow-hidden">
                            <span className="font-bold text-sm truncate">{article.title}</span>
                            <div className="flex items-center gap-3 text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                              <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(article.date).toLocaleDateString('tr-TR')}</span>
                              <Badge variant="outline" className="text-[8px] h-4 py-0">{article.category}</Badge>
                            </div>
                          </div>
                          <Button variant="ghost" size="icon" className="rounded-full shrink-0 hover:bg-primary/10 hover:text-primary" asChild>
                            <a href={`/article/${article.slug}`} target="_blank">
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-8 border-t bg-muted/20 flex gap-3">
                  <Button variant="destructive" className="rounded-full font-bold h-12 flex-1 gap-2">
                    <Trash2 className="w-4 h-4" /> Kitaplıktan Sil
                  </Button>
                  <Button variant="outline" className="rounded-full font-bold h-12 flex-1" onClick={() => setSelectedItem(null)}>
                    Kapat
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
