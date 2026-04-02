
"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getPageById, updatePage } from '@/database/firestore';
import { StaticPage } from '@/app/types/article';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Save, Loader2, Globe, Layout, Users, BarChart3, Mail, MapPin } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function EditPageClient({ id }: { id: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<StaticPage | null>(null);

  useEffect(() => {
    async function load() {
      if (id) {
        const data = await getPageById(id);
        if (data) {
          setFormData(data);
        } else {
          toast({ variant: "destructive", title: "Hata", description: "Sayfa bulunamadı." });
          router.push('/admin/pages');
        }
        setLoading(false);
      }
    }
    load();
  }, [id, router, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData) return;
    setSaving(true);
    try {
      await updatePage(id, formData);
      toast({ title: "Başarılı", description: "Sayfa güncellendi." });
      router.push('/admin/pages');
    } catch (e) {
      toast({ variant: "destructive", title: "Hata", description: "İşlem başarısız." });
    } finally {
      setSaving(false);
    }
  };

  const addTeamMember = () => {
    if (!formData) return;
    const updated = [...(formData.team || []), { id: Date.now().toString(), name: 'Yeni Üye', role: 'Editör', imageUrl: '', social: 'Twitter|#' }];
    setFormData({ ...formData, team: updated });
  };

  const addStat = () => {
    if (!formData) return;
    const updated = [...(formData.stats || []), { id: Date.now().toString(), label: 'Ziyaretçi', value: '100K+', icon: 'Users' }];
    setFormData({ ...formData, stats: updated });
  };

  if (loading) return <div className="p-12 text-center"><Loader2 className="w-10 h-10 animate-spin mx-auto text-primary" /></div>;
  if (!formData) return null;

  return (
    <form onSubmit={handleSubmit} className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Button type="button" variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full"><ArrowLeft className="w-5 h-5" /></Button>
          <h1 className="text-3xl font-black">Sayfayı Düzenle</h1>
        </div>
        <div className="flex gap-3">
          <Select value={formData.status} onValueChange={v => setFormData({...formData, status: v as any})}>
            <SelectTrigger className="w-32 rounded-full h-11 font-bold"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="draft">Taslak</SelectItem><SelectItem value="published">Yayınla</SelectItem></SelectContent>
          </Select>
          <Button type="submit" disabled={saving} className="rounded-full h-11 px-8 font-black shadow-lg shadow-primary/20">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Kaydet
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8">
          <Tabs defaultValue="content">
            <TabsList className="bg-muted/50 mb-6 rounded-xl">
              <TabsTrigger value="content" className="gap-2"><Layout className="w-4 h-4" /> İçerik</TabsTrigger>
              <TabsTrigger value="template" className="gap-2"><Layout className="w-4 h-4" /> Şablon</TabsTrigger>
              <TabsTrigger value="seo" className="gap-2"><Globe className="w-4 h-4" /> SEO</TabsTrigger>
            </TabsList>

            <TabsContent value="content" className="space-y-6">
              <Card className="rounded-[2rem] border-none shadow-sm">
                <CardContent className="pt-8 space-y-6">
                  <div className="space-y-2">
                    <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Sayfa Başlığı</Label>
                    <Input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="h-12 bg-secondary/20 border-none rounded-xl font-bold text-lg" required />
                  </div>
                  <div className="space-y-2">
                    <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Gövde (HTML)</Label>
                    <Textarea value={formData.content} onChange={e => setFormData({...formData, content: e.target.value})} className="min-h-[400px] bg-secondary/20 border-none rounded-2xl p-6 font-medium" />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="template" className="space-y-6">
              <Card className="rounded-[2rem] border-none shadow-sm">
                <CardHeader><CardTitle className="text-xl font-black">Şablon Ayarları</CardTitle></CardHeader>
                <CardContent className="space-y-8">
                  <Select value={formData.template} onValueChange={v => setFormData({...formData, template: v as any})}>
                    <SelectTrigger className="h-12 rounded-xl bg-secondary/20 border-none"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="default">Varsayılan</SelectItem>
                      <SelectItem value="about">Hakkımızda</SelectItem>
                      <SelectItem value="contact">İletişim</SelectItem>
                    </SelectContent>
                  </Select>

                  {formData.template === 'about' && (
                    <div className="space-y-8">
                      <div className="flex justify-between items-center"><h4 className="font-black text-xs uppercase tracking-widest text-primary">Ekip Üyeleri</h4><Button type="button" size="sm" onClick={addTeamMember}>Ekle</Button></div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {formData.team?.map((member, idx) => (
                          <div key={member.id} className="p-4 bg-secondary/20 rounded-2xl space-y-2">
                            <Input placeholder="İsim" value={member.name} onChange={e => {
                              const t = [...formData.team!]; t[idx].name = e.target.value; setFormData({...formData, team: t});
                            }} />
                            <Input placeholder="Rol" value={member.role} onChange={e => {
                              const t = [...formData.team!]; t[idx].role = e.target.value; setFormData({...formData, team: t});
                            }} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {formData.template === 'contact' && (
                    <div className="space-y-4">
                      <Label>Harita Embed</Label>
                      <Textarea value={formData.mapEmbed} onChange={e => setFormData({...formData, mapEmbed: e.target.value})} className="bg-secondary/20 border-none h-24" />
                      <Label>İletişim E-posta</Label>
                      <Input value={formData.contactEmail} onChange={e => setFormData({...formData, contactEmail: e.target.value})} className="bg-secondary/20 border-none" />
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="seo" className="space-y-6">
              <Card className="rounded-[2rem] border-none shadow-sm">
                <CardContent className="pt-8 space-y-4">
                  <Label>SEO Başlığı</Label>
                  <Input value={formData.seoTitle} onChange={e => setFormData({...formData, seoTitle: e.target.value})} className="bg-secondary/20 border-none" />
                  <Label>SEO Açıklaması</Label>
                  <Textarea value={formData.seoDescription} onChange={e => setFormData({...formData, seoDescription: e.target.value})} className="bg-secondary/20 border-none h-32" />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </form>
  );
}
