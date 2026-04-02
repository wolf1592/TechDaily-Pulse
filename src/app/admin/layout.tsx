"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Rocket, LayoutDashboard, Settings, LogOut, 
  Tags, Hash, ImageIcon, Layers, Mail, Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getCategories, getMessages } from '@/database/firestore';
import { Category } from '@/app/types/article';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const isLoginPage = pathname === '/admin/login' || pathname === '/admin/login/';

  useEffect(() => {
    const checkAuth = () => {
      const auth = typeof window !== 'undefined' ? localStorage.getItem('isAdmin') : null;
      if (auth === 'true') {
        setIsAuthorized(true);
        loadData();
      } else {
        if (!isLoginPage) {
          router.push('/admin/login');
        }
      }
      setIsLoading(false);
    };

    checkAuth();
  }, [pathname, isLoginPage, router]);

  const loadData = async () => {
    try {
      const [cats, msgs] = await Promise.all([getCategories(), getMessages()]);
      setCategories(cats);
      setUnreadCount(msgs.filter(m => !m.read).length);
    } catch (error) {
      console.error("Data load failed:", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('isAdmin');
    router.push('/admin/login');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (!isAuthorized) {
    return null;
  }

  const navLinks = [
    { href: '/admin', label: 'Makaleler', icon: LayoutDashboard },
    { href: '/admin/pages', label: 'Sayfalar', icon: Layers },
    { href: '/admin/media', label: 'Medya', icon: ImageIcon },
    { href: '/admin/inbox', label: 'Gelen Kutusu', icon: Mail, badge: unreadCount },
    { href: '/admin/categories', label: 'Kategoriler', icon: Tags },
    { href: '/admin/settings', label: 'Site Ayarları', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-secondary/20 flex">
      <aside className="w-72 bg-background border-r flex flex-col sticky top-0 h-screen shadow-2xl z-20">
        <div className="p-6 border-b bg-primary/5">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="bg-primary p-1.5 rounded-lg shadow-lg shadow-primary/20 transition-transform group-hover:rotate-12">
              <Rocket className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight text-foreground uppercase">
              ADMIN<span className="text-primary">PULSE</span>
            </span>
          </Link>
        </div>
        
        <ScrollArea className="flex-grow">
          <div className="p-4 space-y-8">
            <nav className="space-y-1">
              <p className="px-3 mb-2 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Yönetim</p>
              {navLinks.map((link) => (
                <Link key={link.href} href={link.href}>
                  <Button 
                    variant={pathname === link.href ? "secondary" : "ghost"} 
                    className={cn(
                      "w-full justify-start gap-3 transition-all rounded-xl h-11 px-4",
                      pathname === link.href 
                        ? "bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/20" 
                        : "text-muted-foreground hover:bg-secondary/50"
                    )}
                  >
                    <link.icon className={cn("w-4 h-4", pathname === link.href ? "text-white" : "text-primary")} />
                    <span className="font-bold text-xs uppercase tracking-wider">{link.label}</span>
                    {link.badge !== undefined && link.badge > 0 && (
                      <Badge className="ml-auto bg-accent text-white text-[10px] px-1.5 h-5 min-w-5 flex items-center justify-center rounded-full border-none font-black">
                        {link.badge}
                      </Badge>
                    )}
                  </Button>
                </Link>
              ))}
            </nav>

            <div className="space-y-1">
              <p className="px-3 mb-2 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Kategoriler</p>
              {categories.map((cat) => (
                <Link key={cat.id} href={`/admin?category=${cat.name}`}>
                  <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground h-9 px-4 hover:bg-secondary/50 rounded-lg">
                    <Hash className="w-3 h-3 text-primary opacity-50" />
                    <span className="truncate text-[11px] font-bold uppercase">{cat.name}</span>
                  </Button>
                </Link>
              ))}
            </div>
          </div>
        </ScrollArea>

        <div className="p-4 border-t bg-muted/10">
          <Button 
            onClick={handleLogout}
            variant="outline" 
            className="w-full gap-2 text-destructive border-destructive/20 hover:bg-destructive hover:text-white rounded-xl h-11 font-black uppercase text-[10px] tracking-widest transition-all"
          >
            <LogOut className="w-4 h-4" /> Çıkış Yap
          </Button>
        </div>
      </aside>

      <main className="flex-grow overflow-auto p-8 lg:p-12">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
