
"use client";

import React, { useEffect, useState } from 'react';
import { getSiteSettings } from '@/database/firestore';
import { SiteSettings, DEFAULT_SETTINGS } from '@/app/types/settings';
import { StickyWidget } from '@/components/shared/StickyWidget';

export function SiteInitializer({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    async function init() {
      try {
        const data = await getSiteSettings();
        setSettings(data);

        // Apply Theme Colors
        if (data.theme) {
          const root = document.documentElement;
          root.style.setProperty('--primary', data.theme.primaryHsl);
          root.style.setProperty('--accent', data.theme.accentHsl);
          root.style.setProperty('--background', data.theme.backgroundHsl);
        }

        // Apply Dark Mode from LocalStorage
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
          document.documentElement.classList.add('dark');
        }
      } catch (e) {
        console.error("Site initialization failed:", e);
      }
    }
    init();
  }, []);

  return (
    <>
      {children}
      {settings.stickyWidget?.enabled && (
        <StickyWidget settings={settings.stickyWidget} />
      )}
    </>
  );
}
