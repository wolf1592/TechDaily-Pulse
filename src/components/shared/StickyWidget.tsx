
"use client";

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { MessageCircle, Phone, Mail, Link as LinkIcon, X } from 'lucide-react';
import { SiteSettings } from '@/app/types/settings';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';

interface StickyWidgetProps {
  settings: SiteSettings['stickyWidget'];
}

const positionClasses = {
  'bottom-right': 'bottom-6 right-6',
  'bottom-left': 'bottom-6 left-6',
  'top-right': 'top-24 right-6',
  'top-left': 'top-24 left-6',
  'middle-right': 'top-1/2 -translate-y-1/2 right-6',
  'middle-left': 'top-1/2 -translate-y-1/2 left-6',
};

const bubblePositionClasses = {
  'bottom-right': 'bottom-full right-0 mb-4',
  'bottom-left': 'bottom-full left-0 mb-4',
  'top-right': 'top-full right-0 mt-4',
  'top-left': 'top-full left-0 mt-4',
  'middle-right': 'bottom-full right-0 mb-4',
  'middle-left': 'bottom-full left-0 mb-4',
};

const iconMap = {
  whatsapp: <MessageCircle className="w-6 h-6" />,
  phone: <Phone className="w-6 h-6" />,
  email: <Mail className="w-6 h-6" />,
  link: <LinkIcon className="w-6 h-6" />,
};

const colorMap = {
  whatsapp: 'bg-[#25D366]',
  phone: 'bg-blue-500',
  email: 'bg-red-500',
  link: 'bg-primary',
};

export function StickyWidget({ settings }: StickyWidgetProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [showBubble, setShowBubble] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    if (!settings || !settings.enabled) return;

    // Platform visibility check
    const shouldShowOnPlatform = isMobile ? settings.showOnMobile : settings.showOnDesktop;
    if (!shouldShowOnPlatform) {
      setIsVisible(false);
      return;
    }

    // Delay timer
    const delayTimer = setTimeout(() => {
      // If scroll trigger is 0, show immediately
      if (settings.scrollTriggerPercent === 0) {
        setIsVisible(true);
        setTimeout(() => setShowBubble(true), 1000);
      }
    }, (settings.delaySeconds || 0) * 1000);

    // Scroll listener
    const handleScroll = () => {
      const scrollPercent = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
      if (scrollPercent >= (settings.scrollTriggerPercent || 0)) {
        setIsVisible(true);
        // Show bubble with a small delay after widget appears
        setTimeout(() => setShowBubble(true), 800);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      clearTimeout(delayTimer);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [settings, isMobile]);

  if (!settings || !settings.enabled || !isVisible) return null;

  const getHref = () => {
    switch (settings.type) {
      case 'whatsapp':
        return `https://wa.me/${settings.value.replace(/\s+/g, '')}`;
      case 'phone':
        return `tel:${settings.value}`;
      case 'email':
        return `mailto:${settings.value}`;
      default:
        return settings.value;
    }
  };

  const renderIcon = () => {
    if (settings.customIconUrl) {
      return (
        <div className="relative w-6 h-6 overflow-hidden">
          <img 
            src={settings.customIconUrl} 
            alt="Icon" 
            className="w-full h-full object-contain" 
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>
      );
    }
    return iconMap[settings.type];
  };

  return (
    <div className={cn(
      "fixed z-[60] flex flex-col items-center transition-all duration-700 animate-in fade-in slide-in-from-bottom-10",
      positionClasses[settings.position || 'bottom-right']
    )}>
      {/* Welcome Bubble */}
      {showBubble && settings.welcomeBubbleText && (
        <div className={cn(
          "absolute w-48 p-4 bg-background dark:bg-card text-foreground rounded-2xl shadow-2xl border border-border text-xs font-bold animate-in zoom-in duration-300",
          bubblePositionClasses[settings.position || 'bottom-right']
        )}>
          <button 
            onClick={(e) => { e.preventDefault(); setShowBubble(false); }}
            className="absolute -top-2 -right-2 w-5 h-5 bg-foreground text-background rounded-full flex items-center justify-center shadow-lg"
          >
            <X className="w-3 h-3" />
          </button>
          <div className="relative">
            {settings.welcomeBubbleText}
            {/* Tooltip arrow */}
            <div className={cn(
              "absolute w-3 h-3 bg-background dark:bg-card border-r border-b border-border rotate-45",
              settings.position?.includes('right') ? "right-4 -bottom-5.5" : "left-4 -bottom-5.5",
              settings.position?.includes('top') ? "top-full -mt-1.5" : "bottom-[-6px]"
            )} />
          </div>
        </div>
      )}

      <a
        href={getHref()}
        target={settings.type === 'whatsapp' || settings.type === 'link' ? '_blank' : undefined}
        rel="noopener noreferrer"
        className={cn(
          "flex items-center gap-2 px-4 py-3 rounded-full text-white shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95 group",
          colorMap[settings.type]
        )}
      >
        <span className="max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-xs transition-all duration-500 ease-in-out font-bold text-sm">
          {settings.label}
        </span>
        {renderIcon()}
        <span className="absolute inset-0 rounded-full animate-ping opacity-20 bg-inherit pointer-events-none" />
      </a>
    </div>
  );
}
