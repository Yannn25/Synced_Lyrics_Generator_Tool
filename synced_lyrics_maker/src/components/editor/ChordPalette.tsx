'use client'

import React, { useMemo } from 'react';
import { Guitar, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getDiatonicChords, ROOT_OPTIONS, SCALE_OPTIONS } from "@/utils/chordNotation";
import { ChordNotation, ScaleMode } from "@/types";

const NOTATION_OPTIONS: { value: ChordNotation; label: string }[] = [
  { value: 'english', label: 'Anglais (C D E)' },
  { value: 'latin', label: 'Latin (Do Ré Mi)' },
];

interface ChordPaletteProps {
  songKey: string;
  scale: ScaleMode;
  notation: ChordNotation;
  chordCount: number;
  onKeyChange: (key: string) => void;
  onScaleChange: (scale: ScaleMode) => void;
  onNotationChange: (notation: ChordNotation) => void;
  onEditSettings: () => void;
  onInsert: (symbol: string) => void;
}

/**
 * ChordPalette - Contenu de la barre d'accords (rendu dans un ActionDock).
 *
 * Tous les éléments sur une seule ligne ; si la place manque, le groupe
 * d'accords (prioritaire) reste sur la ligne du haut.
 */
const ChordPalette: React.FC<ChordPaletteProps> = ({
  songKey,
  scale,
  notation,
  chordCount,
  onKeyChange,
  onScaleChange,
  onNotationChange,
  onEditSettings,
  onInsert,
}) => {
  const diatonic = useMemo(
    () => getDiatonicChords(songKey, scale, notation),
    [songKey, scale, notation]
  );

  return (
    <div className="px-3 py-2.5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        {/* Groupe accords (prioritaire — reste au-dessus au wrap) */}
        <div className="order-1 flex min-w-0 max-w-full items-center gap-2">
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-purple-500/20 bg-purple-500/10 px-2.5 py-1 text-[11px] font-medium text-purple-300">
            <Guitar className="h-3 w-3" />
            {chordCount} accord{chordCount > 1 ? 's' : ''}
          </span>

          <div className="flex min-w-0 items-center gap-1.5 overflow-x-auto no-scrollbar">
            {diatonic.map((d) => (
              <Button
                key={`${d.symbol}-${d.degree}`}
                variant="secondary"
                size="sm"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onInsert(d.symbol)}
                title={`${d.roman} — ${d.symbol}`}
                className="h-11 min-w-12 flex-col gap-0 px-2 font-mono bg-purple-500/10 text-purple-300 hover:bg-purple-500/20 border border-purple-500/20 shrink-0"
              >
                <span className="text-xs font-bold leading-none">{d.symbol}</span>
                <span className="text-[9px] text-purple-300/60 leading-none mt-1">{d.roman}</span>
              </Button>
            ))}
          </div>
        </div>

        {/* Groupe réglages */}
        <div className="order-2 flex shrink-0 flex-wrap items-center gap-2">
          <Select value={songKey} onValueChange={onKeyChange}>
            <SelectTrigger className="h-9 w-[72px] text-xs bg-slate-800/50 border-white/10 font-mono">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ROOT_OPTIONS.map((r) => (
                <SelectItem key={r} value={r}><span className="font-mono">{r}</span></SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={scale} onValueChange={(v: ScaleMode) => onScaleChange(v)}>
            <SelectTrigger className="h-9 w-[140px] text-xs bg-slate-800/50 border-white/10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SCALE_OPTIONS.map((s) => (
                <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={notation} onValueChange={(v: ChordNotation) => onNotationChange(v)}>
            <SelectTrigger className="h-9 w-[150px] text-xs bg-slate-800/50 border-white/10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {NOTATION_OPTIONS.map((n) => (
                <SelectItem key={n.value} value={n.value}>{n.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            variant="ghost"
            size="icon"
            onClick={onEditSettings}
            title="Modifier les informations du chant"
            className="h-9 w-9 text-muted-foreground hover:text-foreground"
          >
            <Settings2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ChordPalette;