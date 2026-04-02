
"use client";

import React, { useEffect, useState } from 'react';
import { getSiteSettings, updateSiteSettings } from '@/database/firestore';
import { SiteSettings, DEFAULT_SETTINGS, COLOR_PRESETS } from '@/app/types/settings';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { 
  Loader2, Save, RefreshCw, Palette, Globe, Layout, 
  Share2, Sparkles, Activity, Mail, Info, Monitor,
  MousePointer2, Zap, Smartphone, Eye, Layers, Code
} from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter, 
  DialogDescription 
} from "@/components/ui/dialog";

export default function SettingsPage() {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isRestoreModalOpen, setIsRestoreModalOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getSiteSettings();
      setSettings({ ...DEFAULT_SETTINGS, ...data });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    setSaving(true);
    try {
      await updateSiteSettings(settings);
      toast({ title: "Başarılı", description: "Ayarlar güncellendi." });
    } catch (e) {
      toast({ variant: "destructive", title: "Hata", description: "Kaydedilemedi." });
    } finally {
      setSaving(false);
    }
  };

  const applyPreset = (preset: typeof COLOR_PRESETS[0]) => {
    setSettings({
      ...settings,
      theme: {
        ...settings.theme,
        primaryHsl: preset.primary,
        accentHsl: preset.accent,
        backgroundHsl: preset.background,
        presetName: preset.name
      }
    });
    toast({ title: "Tema Seçildi", description: `${preset.name} renkleri yüklendi.` });
  };

  if (loading) return <div className="p-12 text-center"><Loader2 className="w-10 h-10 animate-spin mx-auto text-primary" /></div>;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-20 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b pb-8">
        <div>
          <h1 className="text-4xl font-black tracking-tight uppercase">Site Yönetimi</h1>
          <p className="text-muted-foreground font-medium">Görünüm, teknik yapı ve stratejiyi buradan yönetin.</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <Button variant="outline" onClick={() => setIsRestoreModalOpen(true)} className="text-destructive border-destructive/20 hover:bg-destructive/5 rounded-full">
            <RefreshCw className="w-4 h-4 mr-2" /> Ayarları Sıfırla
          </Button>
          <Button onClick={handleSubmit} disabled={saving} className="rounded-full px-10 font-black shadow-xl shadow-primary/20 h-12">
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            KAYDET
          </Button>
        </div>
      </div>

      <Tabs defaultValue="header" className="w-full">
        <div className="overflow-x-auto pb-4 no-scrollbar">
          <TabsList className="bg-muted/50 p-1 rounded-2xl h-auto flex min-w-max">
            <TabsTrigger value="header" className="gap-2 px-6 py-3 rounded-xl"><Layout className="w-4 h-4" /> Header</TabsTrigger>
            <TabsTrigger value="theme" className="gap-2 px-6 py-3 rounded-xl"><Palette className="w-4 h-4" /> Tema</TabsTrigger>
            <TabsTrigger value="features" className="gap-2 px-6 py-3 rounded-xl"><Sparkles className="w-4 h-4" /> Özellikler</TabsTrigger>
            <TabsTrigger value="sticky" className="gap-2 px-6 py-3 rounded-xl"><MousePointer2 className="w-4 h-4" /> Sticky Widget</TabsTrigger>
            <TabsTrigger value="seo" className="gap-2 px-6 py-3 rounded-xl"><Globe className="w-4 h-4" /> SEO & Analiz</TabsTrigger>
            <TabsTrigger value="footer" className="gap-2 px-6 py-3 rounded-xl"><Share2 className="w-4 h-4" /> Footer</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="header" className="space-y-6">
          <Card className="rounded-[2.5rem] border-none shadow-sm p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Logo Ana Metni</Label>
                  <Input value={settings.header.logoText} onChange={e => setSettings({...settings, header: {...settings.header, logoText: e.target.value}})} className="h-12 bg-secondary/20 border-none rounded-xl font-bold" />
                </div>
                <div className="space-y-2">
                  <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Logo Vurgu (Suffix)</Label>
                  <Input value={settings.header.logoSuffix} onChange={e => setSettings({...settings, header: {...settings.header, logoSuffix: e.target.value}})} className="h-12 bg-secondary/20 border-none rounded-xl font-bold text-primary" />
                </div>
                <div className="space-y-2 pt-4">
                  <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Navigasyon Kategorileri (Virgülle Ayır)</Label>
                  <Input value={settings.header.navbarCategories.join(', ')} onChange={e => setSettings({...settings, header: {...settings.header, navbarCategories: e.target.value.split(',').map(s => s.trim())}})} className="h-12 bg-secondary/20 border-none rounded-xl" />
                </div>
              </div>
              <div className="space-y-6 bg-secondary/10 p-8 rounded-3xl border border-dashed">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5"><Label className="font-bold">Hava Durumu & Kur</Label><p className="text-[10px] text-muted-foreground font-medium">Header'da canlı verileri gösterir.</p></div>
                  <Switch checked={settings.header.showWeatherCurrency} onCheckedChange={v => setSettings({...settings, header: {...settings.header, showWeatherCurrency: v}})} />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5"><Label className="font-bold">Yapışkan Header</Label><p className="text-[10px] text-muted-foreground font-medium">Sayfa kaydırıldığında menüyü sabitler.</p></div>
                  <Switch checked={settings.header.stickyHeader} onCheckedChange={v => setSettings({...settings, header: {...settings.header, stickyHeader: v}})} />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5"><Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Arama Çubuğu</Label></div>
                  <Switch checked={settings.header.showSearch} onCheckedChange={v => setSettings({...settings, header: {...settings.header, showSearch: v}})} />
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="theme" className="space-y-6">
          <Card className="rounded-[2.5rem] border-none shadow-sm p-8">
            <div className="space-y-8">
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {COLOR_PRESETS.map((preset) => (
                  <button key={preset.name} onClick={() => applyPreset(preset)} className={cn("p-4 rounded-3xl border-2 transition-all text-left space-y-3", settings.theme.presetName === preset.name ? "border-primary bg-primary/5" : "border-transparent bg-secondary/20")}>
                    <div className="flex gap-1.5"><div className="w-6 h-6 rounded-full" style={{ backgroundColor: `hsl(${preset.primary})` }} /><div className="w-6 h-6 rounded-full" style={{ backgroundColor: `hsl(${preset.accent})` }} /></div>
                    <p className="text-[10px] font-black uppercase tracking-tighter truncate">{preset.name}</p>
                  </button>
                ))}
              </div>
              <div className="pt-8 border-t grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="space-y-2"><Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Ana Renk (HSL)</Label><Input value={settings.theme.primaryHsl} onChange={e => setSettings({...settings, theme: {...settings.theme, primaryHsl: e.target.value, presetName: 'Custom'}})} className="bg-secondary/20 border-none rounded-xl" /></div>
                <div className="space-y-2"><Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Vurgu Rengi (HSL)</Label><Input value={settings.theme.accentHsl} onChange={e => setSettings({...settings, theme: {...settings.theme, accentHsl: e.target.value, presetName: 'Custom'}})} className="bg-secondary/20 border-none rounded-xl" /></div>
                <div className="space-y-2"><Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Arka Plan (HSL)</Label><Input value={settings.theme.backgroundHsl} onChange={e => setSettings({...settings, theme: {...settings.theme, backgroundHsl: e.target.value, presetName: 'Custom'}})} className="bg-secondary/20 border-none rounded-xl" /></div>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="features" className="space-y-6">
          <Card className="rounded-[2.5rem] border-none shadow-sm p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { key: 'showReadingProgressBar', label: 'Okuma Çubuğu', icon: Activity },
                { key: 'showAiSummarizer', label: 'AI Özetleyici', icon: Sparkles },
                { key: 'showNewsTicker', label: 'Haber Bandı (Ticker)', icon: Zap },
                { key: 'enableGlassmorphism', label: 'Buzlu Cam Efekti', icon: Smartphone },
                { key: 'showViews', label: 'Görüntülenme Sayısı', icon: Eye },
                { key: 'enableSocialShare', label: 'Sosyal Paylaşım', icon: Share2 },
                { key: 'showTableOfContents', label: 'İçindekiler Tablosu', icon: Layers },
                { key: 'showBreadcrumbs', label: 'Breadcrumbs', icon: Monitor },
                { key: 'stickySidebar', label: 'Sabit Yan Menü', icon: MousePointer2 },
                { key: 'enableCardHoverScale', label: 'Kart Büyüme Efekti', icon: Layout },
                { key: 'showLivePulse', label: 'Canlı Nabız İkonu', icon: Activity }
              ].map((feat) => (
                <div key={feat.key} className="flex items-center justify-between p-5 bg-secondary/10 rounded-2xl border border-border/50">
                  <div className="flex items-center gap-3"><feat.icon className="w-4 h-4 text-primary" /><Label className="text-xs font-bold">{feat.label}</Label></div>
                  <Switch 
                    checked={(settings.features?.[feat.key as keyof typeof settings.features] ?? false) as boolean} 
                    onCheckedChange={v => setSettings({...settings, features: {...settings.features, [feat.key]: v}})} 
                  />
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="sticky" className="space-y-6">
          <Card className="rounded-[2.5rem] border-none shadow-sm p-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              <div className="lg:col-span-7 space-y-8">
                <div className="flex items-center justify-between p-6 bg-primary/5 rounded-[2rem] border border-primary/10">
                  <div className="space-y-1"><h3 className="font-black uppercase tracking-tight">Widget Aktif</h3><p className="text-xs text-muted-foreground font-medium">Sayfanın köşesinde sabit duran iletişim butonu.</p></div>
                  <Switch checked={settings.stickyWidget?.enabled ?? true} onCheckedChange={v => setSettings({...settings, stickyWidget: {...settings.stickyWidget, enabled: v}})} />
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="font-bold text-xs uppercase text-muted-foreground">İletişim Türü</Label>
                    <select value={settings.stickyWidget?.type ?? 'whatsapp'} onChange={e => setSettings({...settings, stickyWidget: {...settings.stickyWidget, type: e.target.value as any}})} className="w-full h-12 bg-secondary/20 border-none rounded-xl px-4 text-sm font-bold">
                      <option value="whatsapp">WhatsApp</option>
                      <option value="phone">Telefon</option>
                      <option value="email">E-posta</option>
                      <option value="link">Özel Link</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label className="font-bold text-xs uppercase text-muted-foreground">Buton Etiketi</Label>
                    <Input value={settings.stickyWidget?.label ?? ''} onChange={e => setSettings({...settings, stickyWidget: {...settings.stickyWidget, label: e.target.value}})} className="h-12 bg-secondary/20 border-none rounded-xl font-bold" placeholder="Bize Yazın" />
                  </div>
                </div>
                <div className="space-y-2"><Label className="font-bold text-xs uppercase text-muted-foreground">Değer (Telefon No / URL)</Label><Input value={settings.stickyWidget?.value ?? ''} onChange={e => setSettings({...settings, stickyWidget: {...settings.stickyWidget, value: e.target.value}})} className="h-12 bg-secondary/20 border-none rounded-xl font-mono" placeholder="90555..." /></div>
                <div className="space-y-2"><Label className="font-bold text-xs uppercase text-muted-foreground">Karşılama Balonu Metni</Label><Input value={settings.stickyWidget?.welcomeBubbleText ?? ''} onChange={e => setSettings({...settings, stickyWidget: {...settings.stickyWidget, welcomeBubbleText: e.target.value}})} className="h-12 bg-secondary/20 border-none rounded-xl" placeholder="Merhaba! Nasıl yardımcı olabiliriz?" /></div>
              </div>
              <div className="lg:col-span-5 space-y-6">
                <div className="p-8 bg-secondary/10 rounded-[2.5rem] border border-dashed flex flex-col items-center text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-white shadow-xl"><MousePointer2 className="w-8 h-8" /></div>
                  <h4 className="font-black uppercase text-sm">Görünüm Ayarları</h4>
                  <div className="w-full grid grid-cols-2 gap-4">
                    <div className="space-y-2 text-left"><Label className="text-[10px] font-black uppercase">Gecikme (Sn)</Label><Input type="number" value={settings.stickyWidget?.delaySeconds} onChange={e => setSettings({...settings, stickyWidget: {...settings.stickyWidget, delaySeconds: parseInt(e.target.value)}})} className="bg-background rounded-lg" /></div>
                    <div className="space-y-2 text-left"><Label className="text-[10px] font-black uppercase">Kaydırma %</Label><Input type="number" value={settings.stickyWidget?.scrollTriggerPercent} onChange={e => setSettings({...settings, stickyWidget: {...settings.stickyWidget, scrollTriggerPercent: parseInt(e.target.value)}})} className="bg-background rounded-lg" /></div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="seo" className="space-y-6">
          <Card className="rounded-[2.5rem] border-none shadow-sm p-8">
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div className="space-y-2"><Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Site Başlığı (Meta Title)</Label><Input value={settings.seo.siteTitle} onChange={e => setSettings({...settings, seo: {...settings.seo, siteTitle: e.target.value}})} className="h-12 bg-secondary/20 border-none rounded-xl font-bold" /></div>
                  <div className="space-y-2"><Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Site Açıklaması (Meta Desc)</Label><Textarea value={settings.seo.siteDescription} onChange={e => setSettings({...settings, seo: {...settings.seo, siteDescription: e.target.value}})} className="h-24 bg-secondary/20 border-none rounded-2xl resize-none" /></div>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Google Analytics ID</Label>
                    <div className="relative">
                      <Monitor className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input value={settings.seo.googleAnalyticsId} onChange={e => setSettings({...settings, seo: {...settings.seo, googleAnalyticsId: e.target.value}})} className="h-12 pl-12 bg-secondary/20 border-none rounded-xl font-mono" placeholder="G-XXXXXXXXXX" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Facebook Pixel ID</Label>
                    <div className="relative">
                      <Code className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input value={settings.seo.facebookPixelId} onChange={e => setSettings({...settings, seo: {...settings.seo, facebookPixelId: e.target.value}})} className="h-12 pl-12 bg-secondary/20 border-none rounded-xl font-mono" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="pt-8 border-t space-y-4">
                <h4 className="font-black text-xs uppercase tracking-[0.2em] text-primary flex items-center gap-2"><Info className="w-4 h-4" /> Gelişmiş Teknik Ayarlar</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2"><Label className="font-bold text-xs uppercase text-muted-foreground">Robots.txt İçeriği</Label><Textarea value={settings.seo.robotsTxt} onChange={e => setSettings({...settings, seo: {...settings.seo, robotsTxt: e.target.value}})} className="h-32 bg-secondary/20 border-none rounded-2xl font-mono text-xs" /></div>
                  <div className="space-y-2"><Label className="font-bold text-xs uppercase text-muted-foreground">Ads.txt İçeriği</Label><Textarea value={settings.seo.adsTxt} onChange={e => setSettings({...settings, seo: {...settings.seo, adsTxt: e.target.value}})} className="h-32 bg-secondary/20 border-none rounded-2xl font-mono text-xs" /></div>
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="footer" className="space-y-6">
          <Card className="rounded-[2.5rem] border-none shadow-sm p-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              <div className="lg:col-span-7 space-y-8">
                <div className="space-y-2"><Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Hakkımızda Metni</Label><Textarea value={settings.footer.aboutText} onChange={e => setSettings({...settings, footer: {...settings.footer, aboutText: e.target.value}})} className="h-24 bg-secondary/20 border-none rounded-2xl" /></div>
                <div className="space-y-2"><Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Copyright Metni</Label><Input value={settings.footer.copyrightText} onChange={e => setSettings({...settings, footer: {...settings.footer, copyrightText: e.target.value}})} className="h-12 bg-secondary/20 border-none rounded-xl" /></div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2"><Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Destek E-postası</Label><Input value={settings.footer.contactInfo.email} onChange={e => setSettings({...settings, footer: {...settings.footer, contactInfo: {...settings.footer.contactInfo, email: e.target.value}}})} className="h-12 bg-secondary/20 border-none rounded-xl" /></div>
                  <div className="space-y-2"><Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Konum Bilgisi</Label><Input value={settings.footer.contactInfo.location} onChange={e => setSettings({...settings, footer: {...settings.footer, contactInfo: {...settings.footer.contactInfo, location: e.target.value}}})} className="h-12 bg-secondary/20 border-none rounded-xl" /></div>
                </div>
              </div>
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-secondary/10 p-8 rounded-[2.5rem] border space-y-6">
                  <h4 className="font-black uppercase text-xs tracking-widest text-primary flex items-center gap-2"><Share2 className="w-4 h-4" /> Sosyal Medya</h4>
                  <div className="space-y-4">
                    {['twitter', 'youtube', 'instagram', 'linkedin', 'github'].map(key => (
                      <div key={key} className="space-y-1">
                        <Label className="text-[10px] font-black uppercase text-muted-foreground">{key}</Label>
                        <Input value={settings.footer.socialLinks[key as keyof typeof settings.footer.socialLinks]} onChange={e => setSettings({...settings, footer: {...settings.footer, socialLinks: {...settings.footer.socialLinks, [key]: e.target.value}}})} className="h-10 bg-background border-none rounded-lg font-mono text-xs" placeholder="https://..." />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isRestoreModalOpen} onOpenChange={setIsRestoreModalOpen}>
        <DialogContent className="rounded-[3rem] p-10 border-none shadow-2xl">
          <DialogHeader className="space-y-4">
            <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center mx-auto"><RefreshCw className="w-10 h-10 text-destructive" /></div>
            <DialogTitle className="text-2xl font-black text-center uppercase tracking-tight">Ayarlar Sıfırlansın mı?</DialogTitle>
            <DialogDescription className="text-center font-medium">Bu işlem geri alınamaz. Onaylamak için aşağıdaki kutuya <b>onayla</b> yazın.</DialogDescription>
          </DialogHeader>
          <div className="py-6"><Input value={confirmText} onChange={e => setConfirmText(e.target.value)} placeholder="onayla" className="text-center font-black h-14 bg-secondary/20 border-none rounded-2xl" /></div>
          <DialogFooter className="flex gap-3">
            <Button variant="ghost" onClick={() => setIsRestoreModalOpen(false)} className="flex-1 rounded-full font-bold h-12">VAZGEÇ</Button>
            <Button variant="destructive" disabled={confirmText !== 'onayla'} onClick={() => { setSettings(DEFAULT_SETTINGS); setIsRestoreModalOpen(false); setConfirmText(''); }} className="flex-1 rounded-full font-black h-12 shadow-xl shadow-destructive/20">SIFIRLA</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
