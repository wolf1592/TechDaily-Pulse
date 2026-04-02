
"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  Rocket, 
  Github, 
  Twitter, 
  Instagram, 
  Youtube, 
  Linkedin, 
  Rss, 
  ChevronUp, 
  Mail, 
  MapPin, 
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  Coins,
  Search,
  ExternalLink
} from 'lucide-react';
import { getSiteSettings, getCategories } from '@/database/firestore';
import { SiteSettings, DEFAULT_SETTINGS } from '@/app/types/settings';
import { Category } from '@/app/types/article';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export function Footer() {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    getSiteSettings().then(setSettings);
    getCategories().then(setCategories);
    
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const renderLinks = (linksStr: string) => {
    if (!linksStr) return [];
    return linksStr
      .split('\n')
      .map(line => {
        const [label, href] = line.split('|');
        return { label: label?.trim(), href: href?.trim() || '#' };
      })
      .filter(link => link.label);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const socialIcons = [
    { key: 'twitter', icon: Twitter, color: 'hover:bg-blue-400' },
    { key: 'youtube', icon: Youtube, color: 'hover:bg-red-600' },
    { key: 'instagram', icon: Instagram, color: 'hover:bg-pink-600' },
    { key: 'linkedin', icon: Linkedin, color: 'hover:bg-blue-700' },
    { key: 'github', icon: Github, color: 'hover:bg-gray-800' },
    { key: 'rss', icon: Rss, color: 'hover:bg-orange-500' },
  ];

  return (
    <footer className="bg-foreground text-background mt-24 relative overflow-hidden">
      {/* Newsletter Section */}
      {settings.footer.newsletter.enabled && (
        <div className="border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
              <div className="text-center lg:text-left space-y-2">
                <h3 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-white">
                  {settings.footer.newsletter.title}
                </h3>
                <p className="text-background/60 font-medium">
                  {settings.footer.newsletter.description}
                </p>
              </div>
              <div className="w-full max-w-md">
                <div className="relative flex gap-2">
                  <div className="relative flex-grow">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                    <Input 
                      placeholder="E-posta adresiniz" 
                      className="h-14 pl-12 rounded-full bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:bg-white/10 transition-all"
                    />
                  </div>
                  <Button className="h-14 px-8 rounded-full bg-primary hover:bg-primary/90 text-white font-bold shadow-lg shadow-primary/20">
                    Abone Ol
                  </Button>
                </div>
                <p className="mt-4 text-[10px] text-center lg:text-left text-white/30 uppercase tracking-widest font-bold">
                  * İstediğiniz zaman kaydınızı iptal edebilirsiniz.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8">
          {/* Brand & About */}
          <div className="lg:col-span-4 space-y-8">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="bg-primary p-1.5 rounded-lg shadow-lg shadow-primary/20 group-hover:rotate-[15deg] transition-transform duration-500">
                <Rocket className="w-7 h-7 text-white" />
              </div>
              <span className="text-2xl font-black font-headline tracking-tighter text-white">
                {settings.header.logoText}<span className="text-primary">{settings.header.logoSuffix}</span>
              </span>
            </Link>
            <p className="text-background/60 text-base leading-relaxed font-medium">
              {settings.footer.aboutText}
            </p>
            
            {/* Market Widget */}
            {settings.footer.marketWidget.enabled && (
              <div className="p-4 bg-white/5 rounded-2xl border border-white/5 flex items-center justify-between group hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                    {settings.footer.marketWidget.type === 'usd' ? <TrendingUp className="w-5 h-5" /> : <Coins className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Canlı Piyasa</p>
                    <p className="text-white font-bold">{settings.footer.marketWidget.type === 'usd' ? 'USD / TRY' : 'Bitcoin (BTC)'}</p>
                  </div>
                </div>
                <div className="text-right">
                   <p className="text-green-400 font-black tracking-tight">+0.42%</p>
                   <p className="text-xs text-white/60 font-mono">34.25 ₺</p>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              {socialIcons.map((soc) => (
                settings.footer.socialLinks[soc.key as keyof typeof settings.footer.socialLinks] && (
                  <Link 
                    key={soc.key} 
                    href={settings.footer.socialLinks[soc.key as keyof typeof settings.footer.socialLinks] || '#'} 
                    className={cn(
                      "p-2.5 bg-white/5 rounded-full transition-all duration-300 text-white/60 hover:text-white hover:scale-110",
                      soc.color
                    )}
                  >
                    <soc.icon className="w-5 h-5" />
                  </Link>
                )
              ))}
            </div>
          </div>

          {/* Categories */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-black mb-8 text-primary uppercase tracking-[0.2em]">
              {settings.footer.categoriesTitle}
            </h4>
            <ul className="space-y-4">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link href={`/category/${cat.slug}`} className="text-background/60 hover:text-primary font-bold text-sm transition-colors flex items-center gap-2 group">
                    <div className="w-1.5 h-1.5 rounded-full bg-white/10 group-hover:bg-primary transition-colors" />
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Dynamic Sections */}
          <div className="lg:col-span-2 space-y-12">
            {(settings.footer.sections || []).map((section) => (
              <div key={section.id}>
                <h4 className="text-xs font-black mb-8 text-primary uppercase tracking-[0.2em]">
                  {section.title}
                </h4>
                <ul className="space-y-4">
                  {renderLinks(section.links).map((link, idx) => (
                    <li key={idx}>
                      <Link href={link.href} className="text-background/60 hover:text-primary font-bold text-sm transition-colors flex items-center gap-2 group">
                        <div className="w-1.5 h-1.5 rounded-full bg-white/10 group-hover:bg-primary transition-colors" />
                        {link.label}
                      </Link>
                    </li>
                  ))}
                  {section.title === 'Kurumsal' && settings.footer.showStaffLink && (
                    <li>
                      <Link href="/staff" className="text-background/60 hover:text-primary font-bold text-sm transition-colors flex items-center gap-2 group">
                        <div className="w-1.5 h-1.5 rounded-full bg-white/10 group-hover:bg-primary transition-colors" />
                        Künye
                      </Link>
                    </li>
                  )}
                </ul>
              </div>
            ))}
          </div>

          {/* Trending Tags & Contact */}
          <div className="lg:col-span-4 space-y-10">
            {settings.footer.trendingTags.enabled && (
              <div>
                <h4 className="text-xs font-black mb-6 text-primary uppercase tracking-[0.2em]">Popüler Etiketler</h4>
                <div className="flex flex-wrap gap-2">
                  {settings.footer.trendingTags.tags.split(',').map((tag, i) => (
                    <Link 
                      key={i} 
                      href={`/search?q=${tag.trim()}`} 
                      className="px-3 py-1.5 bg-white/5 hover:bg-primary/20 text-white/60 hover:text-primary rounded-lg text-xs font-bold transition-all border border-white/5"
                    >
                      #{tag.trim()}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {settings.footer.contactInfo.show && (
              <div>
                <h4 className="text-xs font-black mb-6 text-primary uppercase tracking-[0.2em]">Bize Ulaşın</h4>
                <ul className="space-y-4">
                  <li className="flex items-center gap-3 text-background/60 font-bold text-sm">
                    <div className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center">
                      <Mail className="w-4 h-4 text-primary" />
                    </div>
                    {settings.footer.contactInfo.email}
                  </li>
                  <li className="flex items-center gap-3 text-background/60 font-bold text-sm">
                    <div className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center">
                      <MapPin className="w-4 h-4 text-primary" />
                    </div>
                    {settings.footer.contactInfo.location}
                  </li>
                </ul>
              </div>
            )}

            {settings.footer.showDMCABadge && (
              <div className="pt-4 flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/5">
                <ShieldCheck className="w-6 h-6 text-green-500" />
                <div className="flex flex-col">
                  <span className="text-[10px] font-black uppercase tracking-wider text-white">İçerik Korumalı</span>
                  <span className="text-[8px] font-bold text-white/40 uppercase">© 2024 DMCA Protection Services</span>
                </div>
                <ExternalLink className="w-3 h-3 ml-auto text-white/20" />
              </div>
            )}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/10 mt-16 pt-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col md:flex-row items-center gap-4 text-sm font-bold text-background/40">
            <p>© {new Date().getFullYear()} {settings.header.logoText} {settings.header.logoSuffix}. {settings.footer.copyrightText}</p>
            {settings.footer.showPoweredBy && (
              <span className="hidden md:block text-white/10">|</span>
            )}
            {settings.footer.showPoweredBy && (
              <p>Powered by <span className="text-white/60">Next.js & Firebase</span></p>
            )}
          </div>
          
          <div className="flex items-center gap-8">
            <Link href="/sitemap.xml" className="text-xs font-bold text-white/30 hover:text-primary transition-colors flex items-center gap-1.5">
              <Search className="w-3.5 h-3.5" />
              Sitemap
            </Link>
            
            {settings.footer.showBackToTop && (
              <Button 
                onClick={scrollToTop}
                variant="outline" 
                size="icon" 
                className={cn(
                  "rounded-full bg-white/5 border-white/10 text-white hover:bg-primary transition-all duration-500",
                  showScrollTop ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10 pointer-events-none"
                )}
              >
                <ChevronUp className="w-5 h-5" />
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Custom Scripts Injection */}
      {settings.footer.customScripts && (
        <div dangerouslySetInnerHTML={{ __html: settings.footer.customScripts }} />
      )}
    </footer>
  );
}
