
"use client";

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { getArticles } from '@/database/firestore';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ArticleCard } from '@/components/shared/ArticleCard';
import { Sidebar } from '@/components/shared/Sidebar';
import { Article } from '@/app/types/article';
import { Loader2, Search as SearchIcon } from 'lucide-react';

function SearchContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadArticles() {
      setLoading(true);
      try {
        const all = await getArticles();
        if (query) {
          const filtered = all.filter(a => 
            a.title.toLowerCase().includes(query.toLowerCase()) || 
            a.excerpt.toLowerCase().includes(query.toLowerCase()) ||
            a.category.toLowerCase().includes(query.toLowerCase())
          );
          setArticles(filtered);
        } else {
          setArticles(all);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    loadArticles();
  }, [query]);

  return (
    <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <header className="mb-12">
        <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight flex items-center gap-4">
          <SearchIcon className="w-8 h-8 text-primary" />
          {query ? `"${query}" İçin Sonuçlar` : 'Tüm Haberler'}
        </h1>
        <p className="text-muted-foreground mt-2 font-medium">
          {articles.length} içerik bulundu.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8">
          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
            </div>
          ) : articles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {articles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          ) : (
            <div className="text-center py-24 bg-secondary/20 rounded-[2.5rem] border-2 border-dashed">
              <p className="text-xl font-bold text-muted-foreground">Eşleşen haber bulunamadı.</p>
              <p className="text-sm text-muted-foreground mt-2">Farklı anahtar kelimelerle tekrar deneyebilirsiniz.</p>
            </div>
          )}
        </div>
        <div className="lg:col-span-4">
          <Sidebar />
        </div>
      </div>
    </main>
  );
}

export default function SearchPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <Suspense fallback={<div className="flex-grow flex items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>}>
        <SearchContent />
      </Suspense>
      <Footer />
    </div>
  );
}
