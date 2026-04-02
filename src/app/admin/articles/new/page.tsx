
"use client";

import React from 'react';
import { ArticleForm } from '@/components/admin/ArticleForm';
import { createArticle } from '@/database/firestore';
import { useToast } from '@/hooks/use-toast';

export default function NewArticlePage() {
  const { toast } = useToast();

  const handleSubmit = async (data: any) => {
    try {
      await createArticle(data);
      toast({
        title: "Başarılı",
        description: "Makale oluşturuldu.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Hata",
        description: "Makale oluşturulurken bir sorun oluştu. Lütfen Firebase bağlantısını kontrol edin.",
      });
      throw error;
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Yeni Makale Ekle</h1>
      <ArticleForm onSubmit={handleSubmit} />
    </div>
  );
}
