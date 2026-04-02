
"use client";

import Link from 'next/link';
import { Rocket, ArrowLeft, Home, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-grow flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center space-y-8 animate-in fade-in zoom-in-95 duration-500">
          <div className="relative">
            <div className="absolute inset-0 bg-primary/20 blur-[100px] rounded-full -z-10" />
            <Rocket className="w-24 h-24 text-primary mx-auto animate-bounce mb-8" />
            <h1 className="text-8xl font-black text-primary tracking-tighter mb-4">404</h1>
          </div>
          
          <div className="space-y-4">
            <h2 className="text-3xl font-black uppercase tracking-tight">Geleceği ararken kayboldunuz</h2>
            <p className="text-muted-foreground font-medium leading-relaxed">
              Aradığınız sayfa başka bir boyuta ışınlanmış veya hiç var olmamış olabilir. Sizi güvenli bölgeye geri götürelim.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link href="/" className="w-full sm:w-auto">
              <Button className="w-full h-14 px-8 rounded-full gap-2 font-bold shadow-xl shadow-primary/20">
                <Home className="w-5 h-5" />
                Anasayfaya Dön
              </Button>
            </Link>
            <Link href="/search" className="w-full sm:w-auto">
              <Button variant="outline" className="w-full h-14 px-8 rounded-full gap-2 font-bold">
                <Search className="w-5 h-5" />
                Haber Ara
              </Button>
            </Link>
          </div>

          <div className="pt-12">
            <Link href="/" className="text-sm font-bold text-muted-foreground hover:text-primary flex items-center justify-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              Geri Dön
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
