
"use client";

import React, { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

interface ArticleSummarizerProps {
  content: string;
}

export function ArticleSummarizer({ content }: ArticleSummarizerProps) {
  const [summary, setSummary] = useState<string | null>(null);
  const { toast } = useToast();

  const handleSummarize = async () => {
    toast({ title: "Bilgi", description: "AI özellikleri statik dışa aktarma modunda devre dışıdır." });
  };

  return (
    <div className="my-8">
      {!summary && (
        <Button 
          onClick={handleSummarize} 
          className="w-full h-14 text-lg gap-2 bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity"
        >
          <Sparkles className="w-5 h-5" />
          Makaleyi AI ile Özetle
        </Button>
      )}
    </div>
  );
}
