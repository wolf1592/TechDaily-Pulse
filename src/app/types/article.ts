
export type ArticleStatus = 'draft' | 'published' | 'scheduled';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  metaTitle?: string;
  metaDescription?: string;
  color?: string;
  icon?: string;
  order: number;
  parentId?: string | null;
  articleCount?: number;
  totalViews?: number;
}

export interface ArticleRevision {
  id: string;
  timestamp: string;
  title: string;
  content: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  date: string;
  publishedAt?: string;
  imageUrl: string;
  imageAltText?: string;
  readTime: string;
  isFeatured?: boolean;
  views: number;
  status: ArticleStatus;
  focusKeyword?: string;
  seoTitle?: string;
  seoDescription?: string;
  commentsDisabled?: boolean;
  revisions?: ArticleRevision[];
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  imageUrl: string;
  social: string; // Twitter|URL format
}

export interface SiteStat {
  id: string;
  label: string;
  value: string;
  icon: string;
}

export interface StaticPage {
  id: string;
  slug: string;
  title: string;
  content: string;
  template: 'default' | 'about' | 'contact';
  seoTitle?: string;
  seoDescription?: string;
  status: 'published' | 'draft';
  // About specific
  team?: TeamMember[];
  stats?: SiteStat[];
  // Contact specific
  mapEmbed?: string;
  contactEmail?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  date: string;
  read: boolean;
}
