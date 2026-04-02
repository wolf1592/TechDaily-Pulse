"use client";

import React, { useEffect, useState } from 'react';
import { getArticles, getSiteSettings } from '@/database/firestore';
import { Article } from '@/app/types/article';
import { ArticleCard } from './ArticleCard';
import { TrendingUp, Award, Mail, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SiteSettings, DEFAULT_SETTINGS } from '@/app/types/settings';
import { cn } from '@/lib/utils';

export function Sidebar() {
  const [trendingArticles, setTrendingArticles] = useState<Article[]>([]);
  const [editorsChoice, setEditorsChoice] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    async function loadSidebarData() {
      try {
        const [allArticles, siteSettings] = await Promise.all([
          getArticles(10),
          getSiteSettings()
        ]);
        setSettings(siteSettings);
        
        const trending = [...allArticles].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 5);
        const choices = allArticles.slice(0, 3);
        
        setTrendingArticles(trending);
        setEditorsChoice(choices);
      } catch (error) {
        console.error("Sidebar data loading failed:", error);
      } finally {
        setLoading(false);
      }
    }
    loadSidebarData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <aside className="flex flex-col gap-8">
      {/* Trending Section */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <div className="bg-accent p-1.5 rounded-lg">
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
            <h2 className="text-xl font-bold uppercase tracking-tight">Trendler</h2>
          </div>
          {settings.features.showLivePulse && (
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-pulse-live absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600"></span>
              </span>
              <span className="text-[10px] font-black text-red-600 uppercase tracking-widest">Canlı</span>
            </div>
          )}
        </div>
        <div className="space-y-2">
          {trendingArticles.map((article) => (
            <ArticleCard key={article.id} article={article} variant="compact" />
          ))}
        </div>
      </section>

      {/* Editor's Choice */}
      <section className={cn(
        "p-6 rounded-2xl border border-border/50",
        settings.features.enableGlassmorphism ? "bg-white/40 backdrop-blur-md" : "bg-secondary/30"
      )}>
        <div className="flex items-center gap-2 mb-6">
          <Award className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-bold uppercase tracking-tight">Editörün Seçimi</h2>
        </div>
        <div className="space-y-4">
          {editorsChoice.map((article) => (
            <div key={article.id} className="last:border-0">
               <ArticleCard article={article} variant="compact" />
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="bg-primary p-8 rounded-[2.5rem] text-primary-foreground shadow-2xl shadow-primary/20 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl group-hover:scale-150 transition-transform duration-700" />
        <Mail className="w-10 h-10 mb-4 opacity-30" />
        <h2 className="text-2xl font-black mb-2 uppercase tracking-tight">Haftalık Bülten</h2>
        <p className="text-sm opacity-80 mb-6 font-medium">
          En son teknoloji haberlerini doğrudan gelen kutunuza alın.
        </p>
        <div className="space-y-3">
          <Input 
            placeholder="E-posta adresiniz" 
            className="bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:bg-white/20 h-12 rounded-full"
          />
          <Button className="w-full bg-white text-primary hover:bg-white/90 h-12 rounded-full font-bold shadow-lg">
            Abone Ol
          </Button>
        </div>
      </section>
    </aside>
  );
}
