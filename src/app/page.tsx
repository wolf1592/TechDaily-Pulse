
"use client";

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { getArticles, getFeaturedArticle, getSiteSettings } from '@/database/firestore';
import { Article } from '@/app/types/article';
import { SiteSettings, DEFAULT_SETTINGS } from '@/app/types/settings';
import { ArticleCard } from '@/components/shared/ArticleCard';
import { Sidebar } from '@/components/shared/Sidebar';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Clock, TrendingUp, ChevronRight, Zap, ArrowRight, Flame, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Home() {
  const [featuredArticle, setFeaturedArticle] = useState<Article | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [tickerIndex, setTickerIndex] = useState(0);

  useEffect(() => {
    async function loadData() {
      try {
        const [featured, all, siteSettings] = await Promise.all([
          getFeaturedArticle(),
          getArticles(15),
          getSiteSettings()
        ]);
        setFeaturedArticle(featured);
        setArticles(all);
        setSettings(siteSettings);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  useEffect(() => {
    if (!settings.features.showNewsTicker || articles.length === 0) return;
    const interval = setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % Math.min(articles.length, 5));
    }, 4000);
    return () => clearInterval(interval);
  }, [settings.features.showNewsTicker, articles]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
          <Skeleton className="h-[500px] w-full rounded-3xl mb-12" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-8 space-y-12">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {[1,2,3,4].map(i => <Skeleton key={i} className="aspect-video w-full rounded-2xl" />)}
              </div>
            </div>
            <div className="lg:col-span-4">
              <Skeleton className="h-screen w-full rounded-2xl" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const trendingArticles = articles.slice(0, 5);
  const remainingArticles = featuredArticle 
    ? articles.filter(a => a.id !== featuredArticle.id)
    : articles;

  const hotNews = articles.slice(0, 2);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {featuredArticle && (
          <section className="mb-16">
            <div className="relative group rounded-[2.5rem] overflow-hidden shadow-2xl h-[500px] md:h-[700px] transition-all duration-500">
              <Link href={`/article/${featuredArticle.slug}`} className="block h-full">
                <Image
                  src={featuredArticle.imageUrl || 'https://picsum.photos/seed/hero/1200/600'}
                  alt={featuredArticle.title}
                  fill
                  className={cn(
                    "object-cover transition-transform duration-1000",
                    settings.features.enableCardHoverScale && "group-hover:scale-110"
                  )}
                  priority
                  data-ai-hint="hero technology"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
                
                <div className="absolute bottom-0 left-0 p-8 md:p-16 w-full md:max-w-5xl z-10">
                  <div className="flex flex-wrap items-center gap-3 mb-6">
                    <Badge className={cn(
                      "text-white border-none px-4 py-1.5 text-[10px] uppercase font-black tracking-[0.2em] rounded-full",
                      settings.features.enableGlassmorphism ? "bg-primary/60 backdrop-blur-xl" : "bg-primary"
                    )}>
                      {featuredArticle.category}
                    </Badge>

                    <Badge className="bg-blue-500/40 backdrop-blur-md text-white border-none px-4 py-1.5 text-[10px] uppercase font-black tracking-[0.2em] rounded-full">
                      <Sparkles className="w-3 h-3 mr-1.5 text-blue-300" /> Yeni
                    </Badge>
                    
                    <div className={cn(
                      "flex items-center gap-3 px-4 py-1.5 rounded-full overflow-hidden min-w-[200px] md:min-w-[450px]",
                      settings.features.enableGlassmorphism ? "bg-white/10 backdrop-blur-md" : "bg-black/40"
                    )}>
                      <span className="flex items-center gap-1.5 text-white font-black text-[10px] uppercase tracking-wider shrink-0 border-r border-white/20 pr-3">
                        <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                        Trend Haber
                      </span>
                      
                      {settings.features.showNewsTicker && trendingArticles.length > 0 && (
                        <div className="h-5 flex-grow relative overflow-hidden hidden sm:block">
                          {trendingArticles.map((art, idx) => (
                            <div 
                              key={art.id}
                              className={cn(
                                "absolute inset-0 transition-all duration-700 ease-in-out flex items-center",
                                tickerIndex === idx ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"
                              )}
                            >
                              <span className="text-white/90 text-xs font-bold truncate block">
                                {art.title}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <h1 className="text-3xl md:text-7xl font-black text-white mb-6 leading-[1.05] tracking-tight group-hover:text-primary transition-colors">
                    {featuredArticle.title}
                  </h1>

                  <div className="flex flex-wrap items-center gap-6 mb-8 text-[11px] font-black uppercase tracking-widest text-white/60">
                    {hotNews.map((hn, i) => (
                      <div key={hn.id} className="flex items-center gap-2 group/hot">
                        {i === 0 ? <Flame className="w-3.5 h-3.5 text-orange-500" /> : <Zap className="w-3.5 h-3.5 text-yellow-500" />}
                        <span className="text-white/40">{i === 0 ? 'SICAK GELİŞME:' : 'FLAŞ HABER:'}</span>
                        <span className="text-white group-hover/hot:text-primary transition-colors cursor-pointer">{hn.title}</span>
                      </div>
                    ))}
                  </div>

                  <p className="text-white/80 text-base md:text-xl mb-10 line-clamp-2 md:line-clamp-3 font-medium max-w-2xl border-l-4 border-primary pl-6">
                    {featuredArticle.excerpt}
                  </p>
                  
                  <div className="flex items-center gap-6 text-white/60 text-sm font-bold">
                    <span className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-xs text-white shadow-lg">
                        {featuredArticle.author?.[0]}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-white leading-none mb-1">{featuredArticle.author}</span>
                        <span className="text-[10px] uppercase text-white/40">Kıdemli Editör</span>
                      </div>
                    </span>
                    <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-xl">
                      <Clock className="w-4 h-4 text-primary" />
                      {featuredArticle.readTime}
                    </span>
                    <div className="ml-auto hidden sm:flex items-center gap-2 text-white group-hover:gap-4 transition-all group-hover:text-primary font-black uppercase text-xs tracking-widest">
                      TAMAMINI OKU <ArrowRight className="w-5 h-5" />
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-8 space-y-16">
            <section>
              <div className="flex items-center justify-between mb-10 pb-4 border-b-2 border-primary/10">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-8 bg-primary rounded-full" />
                  <h2 className="text-3xl font-black uppercase tracking-tight">Son Haberler</h2>
                </div>
                <Link href="/search" className="text-sm font-bold text-primary hover:underline flex items-center gap-1 group">
                  Tümünü Gör <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                {remainingArticles.slice(0, 4).map((article) => (
                  <ArticleCard 
                    key={article.id} 
                    article={article} 
                    variant="vertical" 
                    enableHoverScale={settings.features.enableCardHoverScale}
                  />
                ))}
              </div>
            </section>

            <section className={cn(
              "p-10 md:p-14 rounded-[3rem] border border-white/10 relative overflow-hidden group",
              settings.features.enableGlassmorphism ? "bg-primary/5 backdrop-blur-sm" : "bg-secondary/20"
            )}>
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
              <div className="flex items-center gap-3 mb-12">
                <div className="w-2 h-8 bg-accent rounded-full" />
                <h2 className="text-3xl font-black uppercase tracking-tight">Teknoloji Trendleri</h2>
              </div>
              <div className="space-y-10">
                {remainingArticles.slice(4).map((article) => (
                  <ArticleCard 
                    key={article.id} 
                    article={article} 
                    variant="horizontal" 
                    enableHoverScale={settings.features.enableCardHoverScale}
                  />
                ))}
              </div>
            </section>
          </div>

          <div className="lg:col-span-4">
            <div className={cn(settings.features.stickySidebar && "sticky top-24")}>
              <Sidebar />
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
