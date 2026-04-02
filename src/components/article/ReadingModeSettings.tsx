
"use client";

import React from 'react';
import { Type, Minus, Plus, Settings2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  Popover, 
  PopoverContent, 
  PopoverTrigger 
} from '@/components/ui/popover';
import { Label } from '@/components/ui/label';

interface ReadingModeSettingsProps {
  fontSize: number;
  setFontSize: (size: number) => void;
  fontFamily: 'serif' | 'sans';
  setFontFamily: (font: 'serif' | 'sans') => void;
}

export function ReadingModeSettings({ 
  fontSize, 
  setFontSize, 
  fontFamily, 
  setFontFamily 
}: ReadingModeSettingsProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="icon" className="rounded-full h-12 w-12 shadow-lg border-primary/20">
          <Settings2 className="w-5 h-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-4 rounded-2xl shadow-2xl border-border/60" align="end">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Yazı Boyutu</Label>
            <div className="flex items-center gap-2">
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 rounded-full" 
                onClick={() => setFontSize(Math.max(14, fontSize - 2))}
              >
                <Minus className="w-4 h-4" />
              </Button>
              <span className="text-sm font-bold w-8 text-center">{fontSize}px</span>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 rounded-full" 
                onClick={() => setFontSize(Math.min(32, fontSize + 2))}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Yazı Tipi</Label>
            <div className="grid grid-cols-2 gap-2">
              <Button 
                variant={fontFamily === 'sans' ? 'primary' : 'outline'} 
                size="sm" 
                onClick={() => setFontFamily('sans')}
                className="font-sans font-bold"
              >
                Modern
              </Button>
              <Button 
                variant={fontFamily === 'serif' ? 'primary' : 'outline'} 
                size="sm" 
                onClick={() => setFontFamily('serif')}
                className="font-serif font-bold"
              >
                Klasik
              </Button>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
