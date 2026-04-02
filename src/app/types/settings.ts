
export interface FooterSection {
  id: string;
  title: string;
  links: string; // Format: "Hakkımızda|#\nGizlilik|#"
}

export interface MenuItem {
  label: string;
  href: string;
}

export interface RedirectRule {
  from: string;
  to: string;
}

export interface SiteSettings {
  header: {
    logoText: string;
    logoSuffix: string;
    showSearch: boolean;
    customLinks: string; 
    navbarCategories: string[];
    stickyHeader: boolean;
    enableSearchExpansion: boolean;
    showDarkModeToggle: boolean;
    showWeatherCurrency: boolean;
    megaMenu: {
      enabled: boolean;
      title: string;
      links: string;
    };
    hamburgerMenu: {
      enabled: boolean;
      links: string;
    };
    dropdownMenu: {
      enabled: boolean;
      title: string;
      links: string;
    };
  };
  footer: {
    aboutText: string;
    copyrightText: string;
    categoriesTitle: string;
    sections: FooterSection[];
    socialLinks: {
      twitter: string;
      youtube: string;
      instagram: string;
      linkedin: string;
      github: string;
      rss: string;
    };
    newsletter: {
      enabled: boolean;
      title: string;
      description: string;
    };
    trendingTags: {
      enabled: boolean;
      tags: string; 
    };
    contactInfo: {
      email: string;
      location: string;
      show: boolean;
    };
    showStaffLink: boolean;
    showDMCABadge: boolean;
    showPoweredBy: boolean;
    showBackToTop: boolean;
    marketWidget: {
      enabled: boolean;
      type: 'usd' | 'btc';
    };
    customScripts: string;
  };
  theme: {
    primaryHsl: string;
    accentHsl: string;
    backgroundHsl: string;
    presetName?: string;
  };
  stickyWidget: {
    enabled: boolean;
    type: 'whatsapp' | 'phone' | 'email' | 'link';
    value: string;
    label: string;
    position: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left' | 'middle-right' | 'middle-left';
    customIconUrl?: string;
    delaySeconds: number;
    scrollTriggerPercent: number;
    welcomeBubbleText: string;
    showOnMobile: boolean;
    showOnDesktop: boolean;
  };
  features: {
    showReadingProgressBar: boolean;
    showTableOfContents: boolean;
    showBreadcrumbs: boolean;
    showAiSummarizer: boolean;
    stickySidebar: boolean;
    showNewsTicker: boolean;
    enableGlassmorphism: boolean;
    enableCardHoverScale: boolean;
    showViews: boolean;
    showLivePulse: boolean;
    enableSocialShare: boolean;
    enableDynamicShareBar: boolean;
    enableRelatedContent: boolean;
    enableReadingMode: boolean;
    enableLightbox: boolean;
    enablePwa: boolean;
  };
  seo: {
    siteTitle: string;
    siteDescription: string;
    keywords: string;
    author: string;
    canonicalUrl: string;
    ogTitle: string;
    ogDescription: string;
    ogImage: string;
    twitterHandle: string;
    twitterCardType: 'summary' | 'summary_large_image';
    robots: string; 
    googleAnalyticsId: string;
    gtmId: string;
    clarityId: string;
    googleVerification: string;
    facebookPixelId: string;
    adsTxt: string;
    cookieConsentEnabled: boolean;
    cookieConsentText: string;
    cookieConsentLink: string;
    robotsTxt: string;
    sitemapUrl: string;
    siteType: 'Organization' | 'NewsMediaOrganization';
    schemaLogo: string;
    socialProfiles: string; 
    preconnectUrls: string; 
    redirects: RedirectRule[];
  };
}

export const COLOR_PRESETS = [
  { name: 'Default Orange', primary: '17 56% 52%', accent: '342 53% 58%', background: '16 67% 96%' },
  { name: 'Ocean Blue', primary: '221 83% 53%', accent: '199 89% 48%', background: '210 40% 98%' },
  { name: 'Emerald Forest', primary: '142 71% 45%', accent: '158 64% 52%', background: '150 20% 98%' },
  { name: 'Cyberpunk Purple', primary: '271 91% 65%', accent: '316 70% 50%', background: '270 30% 98%' },
  { name: 'Royal Gold', primary: '45 93% 47%', accent: '38 92% 50%', background: '40 33% 98%' },
];

export const DEFAULT_SETTINGS: SiteSettings = {
  header: {
    logoText: 'TECHDAILY',
    logoSuffix: 'PULSE',
    showSearch: true,
    customLinks: 'Anasayfa|/\nHakkımızda|#\nİletişim|#',
    navbarCategories: ['Software', 'Hardware', 'Mobile', 'Gaming', 'Space', 'Auto'],
    stickyHeader: true,
    enableSearchExpansion: true,
    showDarkModeToggle: true,
    showWeatherCurrency: true,
    megaMenu: {
      enabled: false,
      title: 'Mega Menü',
      links: 'Son Haberler|/search\nPopüler Konular|/search\nİncelemeler|/search'
    },
    hamburgerMenu: {
      enabled: false,
      links: 'Giriş|#\nKayıt Ol|#\nDestek|#'
    },
    dropdownMenu: {
      enabled: false,
      title: 'Hızlı Erişim',
      links: 'Hakkımızda|/about\nİletişim|/contact'
    }
  },
  footer: {
    aboutText: 'Geleceği bugünden yakalayın. Donanım devrimlerinden yazılım dünyasındaki yeniliklere kadar en son teknoloji haberleri burada.',
    copyrightText: 'Tüm hakları saklıdır.',
    categoriesTitle: 'Kategoriler',
    sections: [
      {
        id: 'sec_1',
        title: 'Kurumsal',
        links: 'Hakkımızda|#\nGizlilik Politikası|#\nKullanım Şartları|#\nİletişim|#'
      }
    ],
    socialLinks: {
      twitter: '#',
      youtube: '#',
      instagram: '#',
      linkedin: '#',
      github: '#',
      rss: '#'
    },
    newsletter: {
      enabled: true,
      title: 'Teknoloji Nabzını Kaçırmayın',
      description: 'Haftalık en önemli gelişmeler e-postanıza gelsin.'
    },
    trendingTags: {
      enabled: true,
      tags: 'AI, iPhone16, Web3, NextJS15, SpaceX, Tesla'
    },
    contactInfo: {
      email: 'info@techdailypulse.com',
      location: 'Istanbul, Turkey',
      show: true
    },
    showStaffLink: true,
    showDMCABadge: true,
    showPoweredBy: true,
    showBackToTop: true,
    marketWidget: {
      enabled: true,
      type: 'usd'
    },
    customScripts: ''
  },
  theme: {
    primaryHsl: '17 56% 52%',
    accentHsl: '342 53% 58%',
    backgroundHsl: '16 67% 96%',
    presetName: 'Default Orange'
  },
  stickyWidget: {
    enabled: true,
    type: 'whatsapp',
    value: '905550000000',
    label: 'Bize Yazın',
    position: 'bottom-right',
    customIconUrl: '',
    delaySeconds: 3,
    scrollTriggerPercent: 20,
    welcomeBubbleText: 'Selam! Bir sorunuz mu var?',
    showOnMobile: true,
    showOnDesktop: true
  },
  features: {
    showReadingProgressBar: true,
    showTableOfContents: true,
    showBreadcrumbs: true,
    showAiSummarizer: true,
    stickySidebar: true,
    showNewsTicker: true,
    enableGlassmorphism: true,
    enableCardHoverScale: true,
    showViews: true,
    showLivePulse: true,
    enableSocialShare: true,
    enableDynamicShareBar: true,
    enableRelatedContent: true,
    enableReadingMode: true,
    enableLightbox: true,
    enablePwa: true,
  },
  seo: {
    siteTitle: 'TechDaily Pulse | Güncel Teknoloji Haberleri',
    siteDescription: 'Yapay zeka, donanım, yazılım ve oyun dünyasındaki en son gelişmeleri takip edin.',
    keywords: 'teknoloji haberleri, yapay zeka, donanım inceleme, yazılım dünyası, teknoloji blogu',
    author: 'TechDaily Team',
    canonicalUrl: 'https://techdailypulse.com',
    ogTitle: 'TechDaily Pulse - Geleceği Keşfedin',
    ogDescription: 'En güncel teknoloji haberleri ve analizleri.',
    ogImage: 'https://picsum.photos/seed/seo/1200/630',
    twitterHandle: '@techdailypulse',
    twitterCardType: 'summary_large_image',
    robots: 'index, follow',
    googleAnalyticsId: '',
    gtmId: '',
    clarityId: '',
    googleVerification: '',
    facebookPixelId: '',
    adsTxt: 'google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0',
    cookieConsentEnabled: true,
    cookieConsentText: 'Sitemizde deneyiminizi iyileştirmek için çerezler kullanıyoruz.',
    cookieConsentLink: '/gizlilik-politikasi',
    robotsTxt: 'User-agent: *\nAllow: /',
    sitemapUrl: '/sitemap.xml',
    siteType: 'NewsMediaOrganization',
    schemaLogo: 'https://picsum.photos/seed/logo/200/200',
    socialProfiles: 'Facebook|#\nTwitter|#\nInstagram|#',
    preconnectUrls: 'https://fonts.googleapis.com\nhttps://fonts.gstatic.com',
    redirects: []
  }
};
