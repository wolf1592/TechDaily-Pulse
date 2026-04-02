
"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getArticleById, updateArticle } from '@/database/firestore';
import { ArticleForm } from '@/components/admin/ArticleForm';
import { Article } from '@/app/types/article';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

export default function EditArticleClient({ id }: { id: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadArticle();
    }
  }, [id]);

  const loadArticle = async () => {
    try {
      const data = await getArticleById(id);
      if (data) {
        setArticle(data);
      } else {
        toast({
          variant: "destructive",
          title: "Hata",
          description: "Makale bulunamadı.",
        });
        router.push('/admin');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data: any) => {
    try {
      await updateArticle(id, data);
      toast({
        title: "Başarılı",
        description: "Makale güncellendi.",
      });
      router.push('/admin');
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Hata",
        description: "Makale güncellenirken bir sorun oluştu.",
      });
      throw error;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!article) return null;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Makaleyi Düzenle</h1>
      <ArticleForm initialData={article} onSubmit={handleSubmit} />
    </div>
  );
}
