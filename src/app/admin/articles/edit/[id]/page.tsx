
import React, { Suspense } from 'react';
import EditArticleClient from './EditArticleClient';
import { Loader2 } from 'lucide-react';

export const dynamicParams = false;

export async function generateStaticParams() {
  return [];
}

export default async function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Suspense fallback={<div className="flex justify-center p-12"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>}>
      <EditArticleClient id={id} />
    </Suspense>
  );
}
