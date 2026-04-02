
"use client";

import React, { useEffect, useState } from 'react';
import { getCategories, addCategory, deleteCategory, updateCategory, seedInitialData } from '@/database/firestore';
import { Category } from '@/app/types/article';
import { ARTICLES } from '@/lib/mock-data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Plus, Trash2, Hash, Edit, GripVertical, Database, Zap } from 'lucide-react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Info, Globe, Palette } from 'lucide-react';

const ICON_OPTIONS = ['Laptop', 'Cpu', 'Smartphone', 'Gamepad2', 'Rocket', 'Car', 'Globe', 'Zap', 'Shield', 'Layers', 'Code'];

export default function CategoryManagementPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState<Omit<Category, 'id' | 'articleCount' | 'totalViews'>>({
    name: '',
    slug: '',
    description: '',
    metaTitle: '',
    metaDescription: '',
    color: '#f97316',
    icon: 'Laptop',
    order: 0,
    parentId: null
  });

  const { toast } = useToast();

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const cats = await getCategories();
      setCategories(cats);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedInitialData(ARTICLES);
      toast({ title: "Başarılı", description: "Örnek kategoriler ve veriler yüklendi." });
      await loadCategories();
    } catch (error) {
      toast({ variant: "destructive", title: "Hata", description: "Veri yüklenemedi." });
    } finally {
      setSeeding(false);
    }
  };

  const generateSlug = (text: string) => {
    return text
      .toLowerCase()
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const handleOpenAdd = () => {
    setEditingCategory(null);
    setFormData({
      name: '',
      slug: '',
      description: '',
      metaTitle: '',
      metaDescription: '',
      color: '#f97316',
      icon: 'Laptop',
      order: categories.length + 1,
      parentId: null
    });
    setIsDialogOpen(true);
  };

  const handleOpenEdit = (cat: Category) => {
    setEditingCategory(cat);
    setFormData({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || '',
      metaTitle: cat.metaTitle || '',
      metaDescription: cat.metaDescription || '',
      color: cat.color || '#f97316',
      icon: cat.icon || 'Laptop',
      order: cat.order || 0,
      parentId: cat.parentId || null
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await updateCategory(editingCategory.id, formData);
        toast({ title: "Başarılı", description: "Kategori güncellendi." });
      } else {
        await addCategory(formData);
        toast({ title: "Başarılı", description: "Yeni kategori eklendi." });
      }
      setIsDialogOpen(false);
      loadCategories();
    } catch (error) {
      toast({ variant: "destructive", title: "Hata", description: "İşlem başarısız oldu." });
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`${name} kategorisini silmek istediğinize emin misiniz?`)) return;
    try {
      await deleteCategory(id);
      toast({ title: "Başarılı", description: "Kategori silindi." });
      loadCategories();
    } catch (error) {
      toast({ variant: "destructive", title: "Hata", description: "Silme işlemi başarısız." });
    }
  };

  const totalArticles = categories.reduce((s, c) => s + (c.articleCount || 0), 0);

  if (loading) return <div className="p-12 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></div>;

  return (
    <div className="space-y-8 max-w-7xl animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight">Kategori Yönetimi</h1>
          <p className="text-muted-foreground font-medium">İçeriklerinizi yapılandırın ve SEO merkezlerini yönetin.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleSeed} disabled={seeding} className="gap-2 rounded-full h-12 px-6">
            {seeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
            Örnek Veri Yükle
          </Button>
          <Button onClick={handleOpenAdd} className="gap-2 rounded-full h-12 px-6 shadow-lg shadow-primary/20">
            <Plus className="w-5 h-5" /> Yeni Kategori Ekle
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="rounded-3xl border-l-4 border-l-primary shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">Toplam</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black">{categories.length}</div>
            <p className="text-[10px] text-muted-foreground font-bold mt-1 uppercase">Aktif Kategori</p>
          </CardContent>
        </Card>
        <Card className="rounded-3xl border-l-4 border-l-green-500 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">İçerik</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black">{totalArticles}</div>
            <p className="text-[10px] text-muted-foreground font-bold mt-1 uppercase">Toplam Makale</p>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-[2.5rem] border-none shadow-xl overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow>
              <TableHead className="w-10"></TableHead>
              <TableHead className="font-black uppercase text-[10px] tracking-widest pl-6">Kategori</TableHead>
              <TableHead className="font-black uppercase text-[10px] tracking-widest">İstatistik</TableHead>
              <TableHead className="font-black uppercase text-[10px] tracking-widest">SEO Durumu</TableHead>
              <TableHead className="font-black uppercase text-[10px] tracking-widest text-right pr-8">İşlemler</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((cat) => (
              <TableRow key={cat.id} className="group hover:bg-primary/5 transition-all">
                <TableCell className="pl-4">
                  <GripVertical className="w-4 h-4 text-muted-foreground/30 cursor-grab" />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-4">
                    <div 
                      className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-lg"
                      style={{ backgroundColor: cat.color || '#ccc' }}
                    >
                      <Hash className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-bold text-base">{cat.name}</span>
                      <span className="text-[10px] font-mono text-muted-foreground">/{cat.slug}</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-6">
                    <div className="flex flex-col">
                      <span className="text-xs font-black">{cat.articleCount || 0}</span>
                      <span className="text-[10px] uppercase text-muted-foreground font-bold">Yazı</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-black">{cat.totalViews?.toLocaleString() || 0}</span>
                      <span className="text-[10px] uppercase text-muted-foreground font-bold">İzlenme</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <div className={`w-2 h-2 rounded-full ${cat.metaDescription ? 'bg-green-500' : 'bg-red-500'}`} title="SEO Açıklaması" />
                    <div className={`w-2 h-2 rounded-full ${cat.description ? 'bg-green-500' : 'bg-red-500'}`} title="Sayfa İçeriği" />
                  </div>
                </TableCell>
                <TableCell className="text-right pr-8">
                  <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" onClick={() => handleOpenEdit(cat)} className="rounded-full hover:bg-primary/10 hover:text-primary">
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(cat.id, cat.name)} className="rounded-full hover:bg-destructive/10 hover:text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {categories.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-24">
                  <div className="flex flex-col items-center gap-4 text-muted-foreground opacity-30">
                    <Zap className="w-16 h-16" />
                    <p className="text-xl font-black uppercase tracking-tighter">Henüz Kategori Yok</p>
                    <Button variant="outline" onClick={handleSeed} className="mt-4">Örnek Kategorileri Yükle</Button>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl rounded-[2.5rem] p-0 overflow-hidden border-none shadow-2xl">
          <form onSubmit={handleSubmit}>
            <DialogHeader className="p-8 bg-primary/5 border-b border-primary/10">
              <DialogTitle className="text-2xl font-black">{editingCategory ? 'Kategoriyi Düzenle' : 'Yeni Kategori Ekle'}</DialogTitle>
              <DialogDescription className="font-medium">Kategori bilgilerini ve SEO ayarlarını buradan yönetin.</DialogDescription>
            </DialogHeader>
            
            <div className="p-8">
              <Tabs defaultValue="general">
                <TabsList className="bg-muted/50 mb-6 rounded-xl p-1">
                  <TabsTrigger value="general" className="gap-2"><Info className="w-4 h-4" /> Genel</TabsTrigger>
                  <TabsTrigger value="seo" className="gap-2"><Globe className="w-4 h-4" /> SEO & SERP</TabsTrigger>
                  <TabsTrigger value="style" className="gap-2"><Palette className="w-4 h-4" /> Stil & İkon</TabsTrigger>
                </TabsList>

                <TabsContent value="general" className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Kategori Adı</Label>
                      <Input 
                        value={formData.name} 
                        onChange={e => {
                          const val = e.target.value;
                          setFormData({ ...formData, name: val, slug: generateSlug(val) });
                        }} 
                        placeholder="Örn: Yapay Zeka" 
                        required 
                        className="bg-secondary/20 border-none rounded-xl h-12 font-bold"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">URL Uzantısı (Slug)</Label>
                      <Input 
                        value={formData.slug} 
                        onChange={e => setFormData({ ...formData, slug: e.target.value })} 
                        className="bg-secondary/20 border-none rounded-xl h-12 font-mono text-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Üst Kategori</Label>
                    <Select 
                      value={formData.parentId || 'none'} 
                      onValueChange={v => setFormData({ ...formData, parentId: v === 'none' ? null : v })}
                    >
                      <SelectTrigger className="bg-secondary/20 border-none rounded-xl h-12"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Yok (Ana Kategori)</SelectItem>
                        {categories.filter(c => c.id !== editingCategory?.id).map(c => (
                          <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Kategori Açıklaması</Label>
                    <Textarea 
                      value={formData.description} 
                      onChange={e => setFormData({ ...formData, description: e.target.value })} 
                      className="bg-secondary/20 border-none rounded-2xl min-h-[100px] resize-none"
                      placeholder="Kategori sayfasının en üstünde görünecek açıklama metni..."
                    />
                  </div>
                </TabsContent>

                <TabsContent value="seo" className="space-y-6">
                  <div className="space-y-4">
                    <div className="p-6 bg-white dark:bg-zinc-900 rounded-2xl border shadow-inner space-y-1">
                      <p className="text-[12px] text-zinc-500 font-medium">https://site.com/category/{formData.slug || '...'}</p>
                      <h4 className="text-[18px] text-[#1a0dab] dark:text-[#8ab4f8] font-medium">{formData.metaTitle || formData.name || 'Kategori Başlığı'}</h4>
                      <p className="text-[13px] text-zinc-600 dark:text-zinc-400 line-clamp-2">{formData.metaDescription || 'SEO açıklaması burada görünecek...'}</p>
                    </div>
                    <div className="space-y-2 pt-4">
                      <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Meta Başlık</Label>
                      <Input 
                        value={formData.metaTitle} 
                        onChange={e => setFormData({ ...formData, metaTitle: e.target.value })} 
                        className="bg-secondary/20 border-none rounded-xl h-11"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Meta Açıklama</Label>
                      <Textarea 
                        value={formData.metaDescription} 
                        onChange={e => setFormData({ ...formData, metaDescription: e.target.value })} 
                        className="bg-secondary/20 border-none rounded-xl h-24 resize-none"
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="style" className="space-y-6">
                  <div className="grid grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Kategori Rengi</Label>
                      <div className="flex items-center gap-4">
                        <Input 
                          type="color" 
                          value={formData.color} 
                          onChange={e => setFormData({ ...formData, color: e.target.value })} 
                          className="w-16 h-16 p-1 rounded-2xl border-none bg-secondary/20 cursor-pointer"
                        />
                        <div className="flex flex-col">
                          <span className="font-mono text-sm font-bold">{formData.color}</span>
                          <span className="text-[10px] text-muted-foreground uppercase font-black">Önizleme Rengi</span>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">İkon Seçimi</Label>
                      <div className="grid grid-cols-4 gap-2">
                        {ICON_OPTIONS.map(icon => (
                          <Button 
                            key={icon}
                            type="button"
                            variant={formData.icon === icon ? 'default' : 'outline'}
                            className="h-10 w-10 p-0 rounded-xl"
                            onClick={() => setFormData({ ...formData, icon })}
                          >
                            <Hash className="w-4 h-4" />
                          </Button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2 pt-4">
                    <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Görünüm Sırası (Order)</Label>
                    <Input 
                      type="number" 
                      value={formData.order} 
                      onChange={e => setFormData({ ...formData, order: parseInt(e.target.value) })} 
                      className="bg-secondary/20 border-none rounded-xl h-11 w-32"
                    />
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            <DialogFooter className="p-8 bg-muted/20 border-t">
              <Button type="button" variant="ghost" onClick={() => setIsDialogOpen(false)} className="rounded-full font-bold">Vazgeç</Button>
              <Button type="submit" className="rounded-full px-8 font-black shadow-lg shadow-primary/20">
                {editingCategory ? 'Değişiklikleri Kaydet' : 'Kategoriyi Oluştur'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
