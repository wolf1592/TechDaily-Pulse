
import React, { Suspense } from 'react';
import DynamicStaticPageClient from './DynamicStaticPageClient';
import { Loader2 } from 'lucide-react';

export const dynamicParams = false;

export async function generateStaticParams() {
  return [];
}

export default async function DynamicStaticPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>}>
      <DynamicStaticPageClient />
    </Suspense>
  );
}
