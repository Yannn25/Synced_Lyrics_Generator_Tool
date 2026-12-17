'use client'

import React from 'react';
import { cn } from "@/lib/utils";

interface ActionDockProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * ActionDock - Barre d'actions rapides flottante et collante.
 *
 * À placer hors de tout conteneur `overflow-hidden` : elle reste visible en bas
 * du viewport pendant le scroll (façon lecteur Spotify / YouTube Music), puis se
 * pose naturellement en fin d'étape.
 */
export default function ActionDock({ children, className }: ActionDockProps) {
  return (
    <div className={cn('sticky bottom-4 z-30', className)}>
      <div className="rounded-2xl border border-white/10 bg-slate-950/90 backdrop-blur-xl shadow-[0_24px_60px_-24px_rgba(2,6,23,0.95)] ring-1 ring-white/5">
        {children}
      </div>
    </div>
  );
}