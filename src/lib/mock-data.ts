
import { Article } from '../app/types/article';

export const ARTICLES: Article[] = [
  {
    id: '1',
    slug: 'future-of-ai-coding-2024',
    title: 'Yazılımın Geleceği: AI Destekli Kodlama Yeni Seviyeye Ulaştı',
    excerpt: 'Geniş dil modelleri geliştiricilerin kod yazma, test etme ve dağıtma şeklini nasıl değiştiriyor?',
    content: `<p>Yazılım geliştirme dünyasında sismik bir değişim yaşanıyor. Yapay zeka artık sadece bir yardımcı değil, bir iş ortağı haline geldi.</p><h2>AI ve Üretkenlik</h2><p>Yeni modeller artık sadece basit tamamlamalar değil, tüm kod yapısını anlayabiliyor. Bu da hata oranlarını düşürürken hızı 3 kat artırıyor.</p>`,
    category: 'Software',
    author: 'Elena Vance',
    date: '2024-03-20',
    imageUrl: 'https://picsum.photos/seed/tech1/1200/600',
    readTime: '6 dk',
    isFeatured: true,
    views: 15400,
    status: 'published'
  },
  {
    id: '2',
    slug: 'rtx-5090-leaks-rumors',
    title: 'RTX 5090 Sızıntıları: Performans Canavarı Yolda mı?',
    excerpt: 'NVIDIA nın yeni amiral gemisi ekran kartı hakkında bildiğimiz her şey. Beklenen performans artışı dudak uçuklatıyor.',
    content: '<p>NVIDIA nın Blackwell mimarisi üzerine kurulu yeni RTX 50 serisi hakkında dedikodular artıyor. Sızan bilgilere göre RTX 5090, selefinden %70 daha hızlı olabilir.</p>',
    category: 'Hardware',
    author: 'Mark Johnson',
    date: '2024-03-19',
    imageUrl: 'https://picsum.photos/seed/gpu1/800/600',
    readTime: '4 dk',
    views: 8900,
    status: 'published'
  }
];

export const CATEGORIES = ['Software', 'Hardware', 'Mobile', 'Gaming', 'Space', 'Auto'];
