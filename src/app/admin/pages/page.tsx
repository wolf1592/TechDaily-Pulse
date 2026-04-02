
"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { getPages, deletePage } from '@/database/firestore';
import { StaticPage } from '@/app/types/article';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Edit, Trash2, FileText, Loader2, Eye } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export default function PagesManagementPage() {
  const [pages, setPages] = useState<StaticPage[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getPages();
      setPages(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`${title} sayfasını silmek istediğinize emin misiniz?`)) return;
    try {
      await deletePage(id);
      toast({ title: "Sayfa silindi" });
      loadData();
    } catch (e) {
      toast({ variant: "destructive", title: "Hata" });
    }
  };

  if (loading) return <div className="p-12 text-center"><Loader2 className="w-10 h-10 animate-spin mx-auto text-primary" /></div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black">Statik Sayfalar</h1>
          <p className="text-muted-foreground font-medium">Kurumsal sayfalarınızı yönetin.</p>
        </div>
        <Link href="/admin/pages/new">
          <Button className="rounded-full h-12 px-8 font-bold gap-2">
            <Plus className="w-5 h-5" /> Yeni Sayfa
          </Button>
        </Link>
      </div>

      <Card className="rounded-[2.5rem] border-none shadow-xl overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow>
              <TableHead className="font-black uppercase text-[10px] tracking-widest pl-8">Başlık</TableHead>
              <TableHead className="font-black uppercase text-[10px] tracking-widest">Şablon</TableHead>
              <TableHead className="font-black uppercase text-[10px] tracking-widest">URL</TableHead>
              <TableHead className="font-black uppercase text-[10px] tracking-widest">Durum</TableHead>
              <TableHead className="text-right pr-8">İşlemler</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pages.map((page) => (
              <TableRow key={page.id} className="group hover:bg-primary/5">
                <TableCell className="pl-8 py-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center text-primary"><FileText className="w-5 h-5" /></div>
                    <span className="font-bold">{page.title}</span>
                  </div>
                </TableCell>
                <TableCell><Badge variant="outline" className="capitalize">{page.template}</Badge></TableCell>
                <TableCell className="font-mono text-xs">/{page.slug}</TableCell>
                <TableCell>
                  <Badge className={cn(
                    "font-black text-[10px] uppercase",
                    page.status === 'published' ? "bg-green-500/10 text-green-500 border-green-500/20" : "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
                  )}>{page.status}</Badge>
                </TableCell>
                <TableCell className="text-right pr-8">
                  <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100">
                    <Link href={`/${page.slug}`} target="_blank"><Button variant="ghost" size="icon"><Eye className="w-4 h-4" /></Button></Link>
                    <Link href={`/admin/pages/edit/${page.id}`}><Button variant="ghost" size="icon"><Edit className="w-4 h-4" /></Button></Link>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(page.id, page.title)} className="hover:text-destructive"><Trash2 className="w-4 h-4" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
