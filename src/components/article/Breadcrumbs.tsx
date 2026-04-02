"use client";

import React from 'react';
import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbsProps {
  category: string;
  title: string;
}

export function Breadcrumbs({ category, title }: BreadcrumbsProps) {
  return (
    <nav className="flex items-center gap-2 text-xs font-medium text-muted-foreground mb-6 overflow-x-auto no-scrollbar whitespace-nowrap">
      <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
        <Home className="w-3 h-3" />
        <span>Anasayfa</span>
      </Link>
      <ChevronRight className="w-3 h-3 shrink-0" />
      <Link href={`/category/${category.toLowerCase()}`} className="hover:text-primary transition-colors capitalize">
        {category}
      </Link>
      <ChevronRight className="w-3 h-3 shrink-0" />
      <span className="text-foreground truncate max-w-[200px]">{title}</span>
    </nav>
  );
}