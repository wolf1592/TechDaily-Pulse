
"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import { 
  Search, 
  Menu, 
  Rocket, 
  Cpu, 
  Smartphone, 
  Gamepad2, 
  Laptop, 
  Car,
  ChevronDown,
  ArrowRight,
  TrendingUp,
  Sun,
  Moon,
  CloudSun,
  ArrowUpRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getSiteSettings, getArticles, getCategories } from '@/database/firestore';
import { SiteSettings, DEFAULT_SETTINGS } from '@/app/types/settings';
import { Article, Category } from '@/app/types/article';
import { cn } from '@/lib/utils';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";

const categoryIcons: Record<string, React.ReactNode> = {
  Software: <Laptop className="w-4 h-4" />,
  Hardware: <Cpu className="w-4 h-4" />,
  Mobile: <Smartphone className="w-4 h-4" />,
  Gaming: <Gamepad2 className="w-4 h-4" />,
  Space: <Rocket className="w-4 h-4" />,
  Auto: <Car className="w-4 h-4" />,
};

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [recentArticles, setRecentArticles] = useState<Article[]>([]);
  const [dbCategories, setDbCategories] = useState<Category[]>([]);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    getSiteSettings().then(setSettings);
    getArticles(2).then(setRecentArticles);
    getCategories().then(setDbCategories);
    
    const savedTheme = typeof window !== 'undefined' ? localStorage.getItem('theme') : null;
    if (savedTheme === 'dark') {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    document.documentElement.classList.toggle('dark');
    localStorage.setItem('theme', newMode ? 'dark' : 'light');
  };

  const handleSearch = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const parseLinks = (linksStr: string) => {
    if (!linksStr) return [];
    return linksStr.split('\n').map(line => {
      const isNewTab = line.includes('[new]');
      const cleanLine = line.replace('[new]', '');
      const [label, href] = cleanLine.split('|');
      return { label: label?.trim(), href: href?.trim() || '#', newTab: isNewTab };
    }).filter(l => l.label);
  };

  const renderNavItems = () => {
    const items: React.ReactNode[] = [];
    const customLinks = parseLinks(settings.header.customLinks || '');
    
    customLinks.forEach((link, idx) => {
      const isActive = pathname === link.href;
      items.push(
        <Link 
          key={`custom-${idx}`} 
          href={link.href} 
          target={link.newTab ? '_blank' : undefined}
          className={cn(
            "text-sm font-black uppercase tracking-tight transition-all relative py-1",
            isActive ? "text-primary" : "text-muted-foreground hover:text-primary"
          )}
        >
          {link.label}
          {isActive && <div className="absolute -bottom-1 left-0 w-full h-0.5 bg-primary rounded-full animate-in fade-in" />}
        </Link>
      );
    });

    const selectedCategoryNames = settings.header.navbarCategories;
    if (selectedCategoryNames && selectedCategoryNames.length > 0) {
      dbCategories
        .filter(cat => selectedCategoryNames.includes(cat.name))
        .forEach((cat) => {
          const isActive = pathname === `/category/${cat.slug}`;
          items.push(
            <Link
              key={`cat-nav-${cat.id}`}
              href={`/category/${cat.slug}`}
              className={cn(
                "flex items-center gap-1.5 text-sm font-black transition-all relative py-1",
                isActive ? "text-primary" : "text-muted-foreground hover:text-primary"
              )}
            >
              {categoryIcons[cat.name] || <TrendingUp className="w-4 h-4" />}
              {cat.name}
              {isActive && <div className="absolute -bottom-1 left-0 w-full h-0.5 bg-primary rounded-full" />}
            </Link>
          );
        });
    }
    return items;
  };

  return (
    <nav className={cn("z-50 w-full bg-background/80 backdrop-blur-xl border-b border-border/50 transition-all", settings.header.stickyHeader ? "sticky top-0" : "relative")}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2 group shrink-0">
              <div className="bg-primary p-1.5 rounded-xl group-hover:rotate-[15deg] transition-all duration-500 shadow-lg shadow-primary/20"><Rocket className="w-7 h-7 text-white" /></div>
              <span className="text-2xl font-black font-headline tracking-tighter text-primary">{settings.header.logoText}<span className="text-foreground">{settings.header.logoSuffix}</span></span>
            </Link>
            {settings.header.showWeatherCurrency && (
              <div className="hidden xl:flex items-center gap-6 border-l pl-8 h-8">
                <div className="flex items-center gap-2"><CloudSun className="w-5 h-5 text-primary animate-pulse" /><div className="flex flex-col"><span className="text-[10px] font-black uppercase text-muted-foreground leading-none">İstanbul</span><span className="text-xs font-black leading-none">24°C</span></div></div>
                <div className="flex items-center gap-2"><TrendingUp className="w-5 h-5 text-green-500" /><div className="flex flex-col"><span className="text-[10px] font-black uppercase text-muted-foreground leading-none">USD/TRY</span><span className="text-xs font-black leading-none">34.25 ₺</span></div></div>
              </div>
            )}
          </div>

          <div className="hidden lg:flex items-center gap-8">{renderNavItems()}</div>

          <div className="flex items-center space-x-3">
            {settings.header.showSearch && (
              <div className="hidden md:flex relative group">
                <Input onFocus={() => setIsSearchFocused(true)} onBlur={() => setIsSearchFocused(false)} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onKeyDown={handleSearch} placeholder="Haber ara..." className={cn("h-11 pl-11 text-sm rounded-full bg-secondary/50 border-none transition-all duration-500 shadow-inner", isSearchFocused ? "w-80" : "w-48")} />
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary" />
              </div>
            )}
            <Button variant="ghost" size="icon" className="rounded-full" onClick={toggleDarkMode}>{isDarkMode ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5" />}</Button>
            <Sheet><SheetTrigger asChild><Button variant="ghost" size="icon" className="rounded-full lg:hidden"><Menu className="w-6 h-6" /></Button></SheetTrigger><SheetContent side="right" className="w-full sm:max-w-md p-0 overflow-hidden"><div className="h-full flex flex-col bg-background"><div className="p-8 bg-secondary/20 border-b"><div className="flex items-center gap-3 mb-8"><Rocket className="w-8 h-8 text-primary" /><span className="text-2xl font-black">{settings.header.logoText}{settings.header.logoSuffix}</span></div><div className="relative"><Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onKeyDown={handleSearch} placeholder="Arama..." className="rounded-full pl-11 h-12 bg-background shadow-xl border-none" /><Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" /></div></div><div className="flex-grow p-8 space-y-10">{renderNavItems()}</div></div></SheetContent></Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
