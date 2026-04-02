
import React, { Suspense } from 'react';
import EditPageClient from './EditPageClient';
import { Loader2 } from 'lucide-react';

export const dynamicParams = false;

export async function generateStaticParams() {
  return [];
}

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Suspense fallback={<div className="flex justify-center p-12"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>}>
      <EditPageClient id={id} />
    </Suspense>
  );
}
