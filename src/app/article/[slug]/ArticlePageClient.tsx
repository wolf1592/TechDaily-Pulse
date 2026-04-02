
"use client";

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { getArticleBySlug, getSiteSettings } from '@/database/firestore';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Sidebar } from '@/components/shared/Sidebar';
import { Badge } from '@/components/ui/badge';
import { ArticleSummarizer } from '@/components/article/ArticleSummarizer';
import { TableOfContents } from '@/components/article/TableOfContents';
import { Breadcrumbs } from '@/components/article/Breadcrumbs';
import { ReadingProgressBar } from '@/components/article/ReadingProgressBar';
import { StickyShareBar } from '@/components/article/StickyShareBar';
import { ReadingModeSettings } from '@/components/article/ReadingModeSettings';
import { RelatedArticles } from '@/components/article/RelatedArticles';
import { format } from 'date-fns';
import { Clock, Eye, Calendar, Share2, Facebook, Twitter, MessageSquare, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Article } from '@/app/types/article';
import { SiteSettings, DEFAULT_SETTINGS } from '@/app/types/settings';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

export default function ArticlePageClient() {
  const params = useParams();
  const slug = params?.slug as string;
  const [article, setArticle] = useState<Article | null>(null);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  // Reading Mode State
  const [fontSize, setFontSize] = useState(20);
  const [fontFamily, setFontFamily] = useState<'serif' | 'sans'>('sans');

  useEffect(() => {
    async function loadData() {
      if (!slug) return;
      try {
        const [articleData, settingsData] = await Promise.all([
          getArticleBySlug(slug),
          getSiteSettings()
        ]);
        setArticle(articleData);
        setSettings(settingsData);
      } catch (error) {
        console.error("Error loading article data:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-grow flex items-center justify-center">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
        </main>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-grow flex items-center justify-center">
          <p className="text-xl font-bold">Makale bulunamadı.</p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background selection:bg-primary/30">
      {settings.features.showReadingProgressBar && <ReadingProgressBar />}
      {settings.features.enableDynamicShareBar && <StickyShareBar title={article.title} />}
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <article className="lg:col-span-8">
            <div className="flex justify-between items-center mb-6">
              {settings.features.showBreadcrumbs && (
                <Breadcrumbs category={article.category} title={article.title} />
              )}
              {settings.features.enableReadingMode && (
                <ReadingModeSettings 
                  fontSize={fontSize} 
                  setFontSize={setFontSize} 
                  fontFamily={fontFamily} 
                  setFontFamily={setFontFamily} 
                />
              )}
            </div>
            
            <header className="mb-10">
              <Badge className="mb-6 bg-primary text-white uppercase font-bold tracking-[0.2em] text-[10px] px-4 py-1.5 rounded-full shadow-lg shadow-primary/20">
                {article.category}
              </Badge>
              <h1 className="text-4xl md:text-6xl font-extrabold leading-[1.15] mb-8 tracking-tight text-foreground">
                {article.title}
              </h1>
              <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground border-y py-6 border-border/60">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold shadow-lg">
                    {article.author?.[0] || 'A'}
                  </div>
                  <div className="flex flex-col">
                    <span className="font-bold text-foreground text-base leading-none mb-1">{article.author}</span>
                    <span className="text-xs">Editör & Analist</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-primary" />
                  {article.date ? format(new Date(article.date), 'MMMM d, yyyy') : 'Recent'}
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary" />
                  {article.readTime} okuma
                </div>
              </div>
            </header>

            {settings.features.showAiSummarizer && <ArticleSummarizer content={article.content} />}

            <div className="relative aspect-[21/9] w-full mb-12 overflow-hidden rounded-[2.5rem] shadow-2xl group">
              <Image
                src={article.imageUrl || 'https://picsum.photos/seed/placeholder/1200/600'}
                alt={article.title}
                fill
                className="object-cover"
                unoptimized
              />
            </div>

            {settings.features.showTableOfContents && <TableOfContents content={article.content} />}

            <div 
              className={cn(
                "article-content prose prose-slate dark:prose-invert max-w-none",
                fontFamily === 'serif' ? 'font-serif' : 'font-sans'
              )}
              style={{ fontSize: `${fontSize}px` }}
              dangerouslySetInnerHTML={{ __html: article.content }}
            />

            {settings.features.enableRelatedContent && (
              <RelatedArticles category={article.category} currentId={article.id} />
            )}
          </article>

          <div className="lg:col-span-4">
            <Sidebar />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
