"use client";

import React, { useMemo, useRef } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Guitar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import AudioPlayer from "@/components/AudioPlayer";
import ChordPalette from "@/components/editor/ChordPalette";
import ActionDock from "@/components/editor/ActionDock";
import HighlightedTextarea from "@/components/editor/HighlightedTextarea";
import StepHelpModal from "@/components/workflow/StepHelpModal";
import { useAudio } from "@/hooks/useAudio";
import { stepVariants, stepTransition } from "@/lib/animations";
import { parseChordSymbol } from "@/utils/parseChords";
import { translateChord } from "@/utils/chordNotation";
import { countChords } from "@/utils/parseChordPro";
import { ChordNotation, ScaleMode } from "@/types";

interface StepChordsProps {
  audio: ReturnType<typeof useAudio>;
  content: string;
  onContentChange: (content: string) => void;
  songKey: string;
  scale: ScaleMode;
  notation: ChordNotation;
  onKeyChange: (key: string) => void;
  onScaleChange: (scale: ScaleMode) => void;
  onNotationChange: (notation: ChordNotation) => void;
  onEditSettings: () => void;
  onBack: () => void;
  onContinue: () => void;
}

/**
 * StepChords - Étape dédiée à l'ajout des accords.
 *
 * Player audio en haut, zone de texte pré-remplie avec les lyrics,
 * et barre d'accords flottante (toujours visible au scroll).
 */
export default function StepChords({
  audio,
  content,
  onContentChange,
  songKey,
  scale,
  notation,
  onKeyChange,
  onScaleChange,
  onNotationChange,
  onEditSettings,
  onBack,
  onContinue,
}: StepChordsProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const selectionRef = useRef({ start: 0, end: 0 });

  const chordCount = useMemo(() => countChords(content), [content]);

  // Insère [Accord] à la position du curseur
  const insertChord = (symbol: string) => {
    if (!textareaRef.current) return;

    const textarea = textareaRef.current;
    const isFocused = document.activeElement === textarea;
    const start = isFocused ? textarea.selectionStart : selectionRef.current.start;
    const end = isFocused ? textarea.selectionEnd : selectionRef.current.end;
    const token = `[${symbol}]`;

    const newText = content.substring(0, start) + token + content.substring(end);
    onContentChange(newText);

    const nextCursor = start + token.length;
    selectionRef.current = { start: nextCursor, end: nextCursor };

    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(nextCursor, nextCursor);
    });
  };

  // Change la notation et traduit les accords existants
  const handleNotationChange = (newNotation: ChordNotation) => {
    onNotationChange(newNotation);

    const chordRegex = /\[([^[\]]+)]/g;
    const newText = content.replace(chordRegex, (match, token) => {
      try {
        const parsed = parseChordSymbol(token);
        const translated = translateChord(parsed, newNotation, songKey);
        return `[${translated}]`;
      } catch {
        return match;
      }
    });
    if (newText !== content) onContentChange(newText);
  };

  return (
    <motion.div
      variants={stepVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={stepTransition}
      className="flex flex-col gap-6 h-full pb-10"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-3">
            <Guitar className="h-6 w-6 text-primary" />
            Ajouter les accords
          </h2>
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
            Clique dans le texte pour placer le curseur, puis choisis un accord dans la barre du bas.
          </p>
        </div>
        <StepHelpModal step="chords" />
      </div>

      {/* Player audio */}
      <div className="glass rounded-2xl p-1 overflow-hidden">
        <AudioPlayer audio={audio} showSyncButton={false} compact={true} />
      </div>

      {/* Éditeur (lyrics + accords) */}
      <Card className="gap-0 overflow-hidden rounded-2xl border-white/10 bg-slate-900/40 py-0 backdrop-blur-xl shadow-lg">
        <HighlightedTextarea
          textareaRef={textareaRef}
          value={content}
          onChange={onContentChange}
          placeholder={`{Verse 1}\n\n{Chorus}`}
          className="min-h-[240px] max-h-[clamp(260px,46vh,520px)]"
          textClassName="p-6 sm:p-8 font-mono text-sm leading-relaxed"
          onSelect={(e) => {
            selectionRef.current = {
              start: e.currentTarget.selectionStart,
              end: e.currentTarget.selectionEnd,
            };
          }}
          onKeyUp={(e) => {
            selectionRef.current = {
              start: e.currentTarget.selectionStart,
              end: e.currentTarget.selectionEnd,
            };
          }}
          onClick={(e) => {
            selectionRef.current = {
              start: e.currentTarget.selectionStart,
              end: e.currentTarget.selectionEnd,
            };
          }}
        />
      </Card>

      {/* Barre d'accords flottante */}
      <ActionDock>
        <ChordPalette
          songKey={songKey}
          scale={scale}
          notation={notation}
          chordCount={chordCount}
          onKeyChange={onKeyChange}
          onScaleChange={onScaleChange}
          onNotationChange={handleNotationChange}
          onEditSettings={onEditSettings}
          onInsert={insertChord}
        />
      </ActionDock>

      {/* Footer Actions */}
      <div className="flex items-center justify-between gap-3">
        <Button variant="ghost" onClick={onBack} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Retour
        </Button>

        <Button onClick={onContinue} className="gap-2">
          Continuer vers la Synchro
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </motion.div>
  );
}