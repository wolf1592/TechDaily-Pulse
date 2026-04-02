"use client";

import React, { useEffect, useState } from 'react';
import { List } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TOCItem {
  id: string;
  text: string;
}

export function TableOfContents({ content }: { content: string }) {
  const [headings, setHeadings] = useState<TOCItem[]>([]);
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    // Extract h2 tags for TOC
    const parser = new DOMParser();
    const doc = parser.parseFromString(content, 'text/html');
    const h2s = Array.from(doc.querySelectorAll('h2'));
    
    const items = h2s.map((h, index) => {
      const text = h.textContent || "";
      const id = `heading-${index}`;
      return { id, text };
    });
    
    setHeadings(items);

    // Intersection Observer to highlight active heading
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '-100px 0px -60% 0px' }
    );

    // We need to wait for the actual article content to be rendered in the DOM
    setTimeout(() => {
      const actualHeadings = document.querySelectorAll('.article-content h2');
      actualHeadings.forEach((h, index) => {
        const id = `heading-${index}`;
        h.setAttribute('id', id);
        observer.observe(h);
      });
    }, 100);

    return () => observer.disconnect();
  }, [content]);

  if (headings.length === 0) return null;

  return (
    <div className="bg-secondary/30 rounded-2xl p-6 border border-border/50 mb-10">
      <div className="flex items-center gap-2 mb-4">
        <List className="w-5 h-5 text-primary" />
        <h3 className="font-bold uppercase tracking-wider text-sm">Bu Yazıda Neler Var?</h3>
      </div>
      <nav className="space-y-3">
        {headings.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            onClick={(e) => {
              e.preventDefault();
              document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' });
            }}
            className={cn(
              "block text-sm transition-all hover:translate-x-1",
              activeId === item.id 
                ? "text-primary font-bold border-l-2 border-primary pl-3" 
                : "text-muted-foreground hover:text-foreground pl-3 border-l-2 border-transparent"
            )}
          >
            {item.text}
          </a>
        ))}
      </nav>
    </div>
  );
}