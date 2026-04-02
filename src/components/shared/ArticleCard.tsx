
"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Article } from '@/app/types/article';
import { Badge } from '@/components/ui/badge';
import { Clock, Eye, Calendar, Share2, Facebook, Twitter } from 'lucide-react';
import { format, isValid } from 'date-fns';
import { cn } from '@/lib/utils';
import { getSiteSettings } from '@/database/firestore';
import { SiteSettings, DEFAULT_SETTINGS } from '@/app/types/settings';
import { Button } from '@/components/ui/button';

interface ArticleCardProps {
  article: Article;
  variant?: 'horizontal' | 'vertical' | 'compact';
  enableHoverScale?: boolean;
}

export function ArticleCard({ article, variant = 'vertical', enableHoverScale = true }: ArticleCardProps) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    getSiteSettings().then(setSettings);
  }, []);

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return isValid(d) ? format(d, 'MMM d, yyyy') : 'Recently';
    } catch (e) {
      return 'Recently';
    }
  };

  const handleShare = (e: React.MouseEvent, platform: string) => {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}/article/${article.slug}`;
    const text = article.title;
    
    if (platform === 'twitter') {
      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank');
    } else if (platform === 'facebook') {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
    }
  };

  if (variant === 'horizontal') {
    return (
      <Link href={`/article/${article.slug}`} className="group flex gap-4 md:gap-6 items-start sidebar-item-hover">
        <div className="relative w-32 h-20 md:w-48 md:h-32 flex-shrink-0 overflow-hidden rounded-xl shadow-lg">
          <Image
            src={article.imageUrl || 'https://picsum.photos/seed/placeholder/800/600'}
            alt={article.title}
            fill
            className={cn(
              "object-cover transition-transform duration-500",
              enableHoverScale && "group-hover:scale-110"
            )}
          />
        </div>
        <div className="flex flex-col gap-1 py-1">
          <Badge variant="outline" className="w-fit text-[10px] uppercase font-bold tracking-wider text-accent border-accent/20">
            {article.category}
          </Badge>
          <h3 className="text-sm md:text-lg font-bold line-clamp-2 transition-colors">
            {article.title}
          </h3>
          <div className="flex items-center gap-3 text-[11px] text-muted-foreground mt-1">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-primary" />
              {formatDate(article.date)}
            </span>
            {settings.features.showViews && (
              <span className="flex items-center gap-1">
                <Eye className="w-3.5 h-3.5 text-primary" />
                {article.views?.toLocaleString() || 0}
              </span>
            )}
          </div>
        </div>
      </Link>
    );
  }

  if (variant === 'compact') {
    return (
      <Link href={`/article/${article.slug}`} className="group block py-3 border-b border-border/50 last:border-0 sidebar-item-hover">
        <h4 className="font-bold text-sm leading-snug transition-colors line-clamp-2">
          {article.title}
        </h4>
        <div className="flex items-center gap-3 text-[10px] text-muted-foreground mt-1.5">
          <span className="flex items-center gap-1 font-black text-accent uppercase tracking-wider">
            {article.category}
          </span>
          {settings.features.showViews && (
            <span className="flex items-center gap-1">
              <Eye className="w-3 h-3 text-primary" />
              {article.views?.toLocaleString() || 0}
            </span>
          )}
        </div>
      </Link>
    );
  }

  return (
    <div className="group block bg-card rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-border/50 hover:-translate-y-1">
      <Link href={`/article/${article.slug}`}>
        <div className="relative aspect-[16/9] overflow-hidden">
          <Image
            src={article.imageUrl || 'https://picsum.photos/seed/placeholder/800/600'}
            alt={article.title}
            fill
            className={cn(
              "object-cover transition-transform duration-500",
              enableHoverScale && "group-hover:scale-110"
            )}
          />
          <Badge className="absolute top-4 left-4 bg-primary/80 backdrop-blur-md text-white hover:bg-primary shadow-lg border-none uppercase font-black tracking-wider text-[10px]">
            {article.category}
          </Badge>
          
          {settings.features.enableSocialShare && (
            <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <Button size="icon" variant="secondary" className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md text-white hover:bg-primary" onClick={(e) => handleShare(e, 'twitter')}>
                <Twitter className="w-4 h-4" />
              </Button>
              <Button size="icon" variant="secondary" className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md text-white hover:bg-primary" onClick={(e) => handleShare(e, 'facebook')}>
                <Facebook className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
        <div className="p-5 flex flex-col gap-3">
          <h3 className="text-xl font-bold leading-tight group-hover:text-primary transition-colors line-clamp-2 min-h-[3rem]">
            {article.title}
          </h3>
          <p className="text-muted-foreground text-sm line-clamp-2">
            {article.excerpt}
          </p>
          <div className="flex items-center justify-between mt-2 pt-4 border-t border-border/50">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-[10px] font-bold text-white shadow-sm">
                {article.author?.[0] || 'A'}
              </div>
              <span className="text-xs font-bold text-foreground/80">{article.author}</span>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-muted-foreground font-medium">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-primary" />
                {article.readTime}
              </span>
              {settings.features.showViews && (
                <span className="flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5 text-primary" />
                  {article.views?.toLocaleString() || 0}
                </span>
              )}
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
