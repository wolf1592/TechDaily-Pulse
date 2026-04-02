
"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Rocket, Lock, User, LogIn, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function AdminLoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    setIsMounted(true);
    if (localStorage.getItem('isAdmin') === 'true') {
      router.push('/admin');
    }
  }, [router]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (username === 'admin' && password === '123456') {
      localStorage.setItem('isAdmin', 'true');
      toast({ title: "Giriş Başarılı", description: "Yönetim paneline hoş geldiniz." });
      router.push('/admin');
    } else {
      toast({ 
        variant: "destructive", 
        title: "Hata", 
        description: "Kullanıcı adı veya şifre hatalı!" 
      });
      setLoading(false);
    }
  };

  if (!isMounted) return null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary/20 p-4">
      <Card className="w-full max-w-md rounded-[2.5rem] border-none shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-500">
        <CardHeader className="bg-primary text-white p-10 text-center space-y-4">
          <div className="bg-white/20 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto backdrop-blur-md">
            <Rocket className="w-8 h-8 text-white" />
          </div>
          <div>
            <CardTitle className="text-2xl font-black uppercase tracking-tight">Yönetici Girişi</CardTitle>
            <CardDescription className="text-white/60 font-medium">Lütfen kimlik bilgilerinizi doğrulayın.</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-10 space-y-6 bg-card">
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground ml-1">Kullanıcı Adı</Label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="admin"
                  className="pl-11 h-12 bg-secondary/30 border-none rounded-xl font-bold"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="font-bold text-xs uppercase tracking-widest text-muted-foreground ml-1">Şifre</Label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••"
                  className="pl-11 h-12 bg-secondary/30 border-none rounded-xl font-bold"
                  required
                />
              </div>
            </div>
            <Button 
              type="submit" 
              className="w-full h-14 rounded-full font-black text-lg gap-2 shadow-xl shadow-primary/20 mt-4 transition-all hover:scale-[1.02]"
              disabled={loading}
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><LogIn className="w-5 h-5" /> GİRİŞ YAP</>}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
