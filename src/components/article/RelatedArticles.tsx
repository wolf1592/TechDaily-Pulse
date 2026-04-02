
"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getArticlesByCategory } from '@/database/firestore';
import { Article } from '@/app/types/article';
import { Badge } from '@/components/ui/badge';
import { Eye, Clock } from 'lucide-react';

export function RelatedArticles({ category, currentId }: { category: string, currentId: string }) {
  const [articles, setArticles] = useState<Article[]>([]);

  useEffect(() => {
    getArticlesByCategory(category).then(data => {
      const filtered = data.filter(a => a.id !== currentId).slice(0, 3);
      setArticles(filtered);
    });
  }, [category, currentId]);

  if (articles.length === 0) return null;

  return (
    <section className="mt-20 pt-16 border-t">
      <div className="flex items-center gap-3 mb-10">
        <div className="w-2 h-8 bg-primary rounded-full" />
        <h2 className="text-3xl font-black uppercase tracking-tight">İlginizi Çekebilir</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {articles.map((article) => (
          <Link key={article.id} href={`/article/${article.slug}`} className="group space-y-4">
            <div className="relative aspect-[16/10] rounded-2xl overflow-hidden shadow-lg">
              <Image 
                src={article.imageUrl} 
                alt={article.title} 
                fill 
                className="object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
            </div>
            <div className="space-y-2">
              <Badge variant="outline" className="text-primary border-primary/20 text-[10px] uppercase font-bold">{article.category}</Badge>
              <h3 className="font-bold text-lg leading-snug group-hover:text-primary transition-colors line-clamp-2">
                {article.title}
              </h3>
              <div className="flex items-center gap-4 text-[10px] text-muted-foreground font-bold">
                <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {article.views?.toLocaleString()}</span>
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {article.readTime}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
