
"use client";

import React, { useEffect, useState } from 'react';
import { Facebook, Twitter, Linkedin, Share2, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function StickyShareBar({ title }: { title: string }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollHeight = document.body.scrollHeight - window.innerHeight;
      const progress = window.scrollY / scrollHeight;
      setIsVisible(progress > 0.4); // %40'tan sonra görünür olsun
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const share = (platform: string) => {
    const url = window.location.href;
    const text = encodeURIComponent(title);
    
    const links: Record<string, string> = {
      twitter: `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      whatsapp: `https://api.whatsapp.com/send?text=${text}%20${url}`
    };

    if (links[platform]) {
      window.open(links[platform], '_blank');
    }
  };

  return (
    <div className={cn(
      "fixed left-6 top-1/2 -translate-y-1/2 z-40 flex flex-col gap-3 transition-all duration-500 hidden xl:flex",
      isVisible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-12 pointer-events-none"
    )}>
      <div className="flex flex-col gap-2 p-2 bg-background/80 backdrop-blur-xl border border-border/60 rounded-full shadow-2xl">
        <Button variant="ghost" size="icon" className="rounded-full hover:bg-blue-400 hover:text-white" onClick={() => share('twitter')}>
          <Twitter className="w-5 h-5" />
        </Button>
        <Button variant="ghost" size="icon" className="rounded-full hover:bg-blue-700 hover:text-white" onClick={() => share('facebook')}>
          <Facebook className="w-5 h-5" />
        </Button>
        <Button variant="ghost" size="icon" className="rounded-full hover:bg-blue-800 hover:text-white" onClick={() => share('linkedin')}>
          <Linkedin className="w-5 h-5" />
        </Button>
        <Button variant="ghost" size="icon" className="rounded-full hover:bg-green-500 hover:text-white" onClick={() => share('whatsapp')}>
          <MessageCircle className="w-5 h-5" />
        </Button>
        <div className="w-8 h-px bg-border mx-auto my-1" />
        <Button variant="ghost" size="icon" className="rounded-full hover:bg-primary hover:text-white" onClick={() => share('share')}>
          <Share2 className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}
