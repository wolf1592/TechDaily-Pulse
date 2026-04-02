
"use client";

import React, { useEffect, useState } from 'react';
import { useParams, notFound } from 'next/navigation';
import { getArticlesByCategory, getCategoryBySlug } from '@/database/firestore';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ArticleCard } from '@/components/shared/ArticleCard';
import { Sidebar } from '@/components/shared/Sidebar';
import { Article, Category } from '@/app/types/article';
import { Loader2 } from 'lucide-react';

export default function CategoryPageClient() {
  const params = useParams();
  const slug = params?.slug as string;
  const [articles, setArticles] = useState<Article[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCategoryData() {
      if (!slug) {
        setLoading(false);
        return;
      }
      try {
        const cat = await getCategoryBySlug(slug);
        if (cat) {
          setCategory(cat);
          const data = await getArticlesByCategory(cat.name);
          setArticles(data);
        }
      } catch (error) {
        console.error("Error loading category articles:", error);
      } finally {
        setLoading(false);
      }
    }
    loadCategoryData();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
        </div>
        <Footer />
      </div>
    );
  }

  if (!category) {
    return notFound();
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <header className="mb-12 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4 capitalize font-headline" style={{ color: category.color || 'var(--primary)' }}>
            {category.name}
          </h1>
          {category.description && (
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {category.description}
            </p>
          )}
          <div className="mt-8 h-1 w-24 bg-primary mx-auto rounded-full" style={{ backgroundColor: category.color || 'var(--primary)' }} />
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-8">
            {articles.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {articles.map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>
            ) : (
              <div className="text-center py-24 bg-secondary/20 rounded-3xl border border-dashed border-border">
                <p className="text-lg text-muted-foreground">Bu kategoride henüz makale bulunmuyor.</p>
              </div>
            )}
          </div>

          <div className="lg:col-span-4">
            <Sidebar />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
