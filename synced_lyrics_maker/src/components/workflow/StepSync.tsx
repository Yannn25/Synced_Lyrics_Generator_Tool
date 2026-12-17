"use client";

import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Eye, RotateCcw, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import AudioPlayer from "@/components/AudioPlayer";
import UnifiedLyricsList from "@/components/UnifiedLyricsList";
import StepHelpModal from "@/components/workflow/StepHelpModal";
import { useAudio } from "@/hooks/useAudio";
import { UnifiedLine } from "@/types";
import { cn } from "@/lib/utils";
import { stepVariants, stepTransition, floatHover, floatTap } from "@/lib/animations";

interface StepSyncProps {
  audio: ReturnType<typeof useAudio>;
  lines: UnifiedLine[];
  selectedLineId: number | null;
  onSelectLine: (lineId: number) => void;
  onClearTimestamp: (lineId: number) => void;
  onUpdateTimestamp: (lineId: number, timestamp: number | null) => void;
  onUpdateLineContent: (lineId: number, newContent: string) => void;
  onDeleteLine: (lineId: number) => void;
  onClearList: () => void;
  onSyncLine: () => void;
  onContinue: () => void;
  onPreviewLyrics: () => void;
  onBack?: () => void;
  addChords: boolean;
}

/**
 * StepSync - Étape 2 : Synchronisation Unifiée (ChordPro)
 */
export default function StepSync({
  audio,
  lines,
  selectedLineId,
  onSelectLine,
  onClearTimestamp,
  onUpdateTimestamp,
  onUpdateLineContent,
  onDeleteLine,
  onClearList,
  onSyncLine,
  onContinue,
  onPreviewLyrics,
  onBack,
  addChords,
}: StepSyncProps) {
  // Obtenir la ligne sélectionnée
  const selectedLine = useMemo(
    () => lines.find((l) => l.id === selectedLineId),
    [lines, selectedLineId]
  );

  // Statistiques de synchronisation
  const syncStats = useMemo(() => {
    const total = lines.length;
    const synced = lines.filter((l) => l.isSynced).length;
    return {
      total,
      synced,
      percentage: total > 0 ? Math.round((synced / total) * 100) : 0,
    };
  }, [lines]);

  const canExport = syncStats.synced > 0;

  // Raccourcis clavier
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignorer si on est dans un input/textarea
      if ((e.target as HTMLElement).tagName === "INPUT" || (e.target as HTMLElement).tagName === "TEXTAREA") {
        return;
      }

      if (e.code === "Space") {
        e.preventDefault();
        if (audio.isPlaying) audio.pause();
        else audio.play();
      } else if (e.key === "Enter") {
        e.preventDefault();
        onSyncLine();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [audio, onSyncLine]);

  return (
    <motion.div
      variants={stepVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={stepTransition}
      className="flex flex-col gap-8 h-full pb-10"
    >
      {/* Header avec progression */}
      <div className="flex items-start justify-between gap-4 mb-2">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            Synchronisation
          </h2>
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
            Écoute l'audio et synchronise chaque ligne (Espace = Play, Entrée = Sync)
          </p>
        </div>

        {/* Indicateur de progression */}
        <div className="flex items-center gap-6 bg-slate-900/40 p-4 rounded-2xl border border-white/5 backdrop-blur-sm shadow-sm">
          <StepHelpModal step="sync" />
          
          <div className="h-8 w-px bg-white/10" />
          
          <div className="flex flex-col items-end gap-2 min-w-[130px]">
             <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-bold text-primary tabular-nums">{syncStats.synced}</span>
                <span className="text-sm text-muted-foreground font-medium">/ {syncStats.total}</span>
             </div>
            <div className="w-full h-2 bg-slate-800/80 rounded-full overflow-hidden shadow-inner">
              <div
                className="h-full bg-gradient-to-r from-primary-darkest to-primary transition-all duration-500 ease-out"
                style={{ width: `${syncStats.percentage}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Contrôles audio mini */}
      <motion.div
        whileHover={floatHover}
        whileTap={floatTap}
        className="glass rounded-2xl p-1 overflow-hidden mb-4"
      >
        <AudioPlayer
            audio={audio}
            onSyncLine={onSyncLine}
            canSync={selectedLineId !== null && audio.isLoaded}
            showSyncButton={true}
            compact={true}
        />
      </motion.div>

      {/* Liste des lignes */}
      <div className="flex-1 min-h-[300px] sm:min-h-[400px] max-h-[60vh] sm:max-h-[70vh] bg-slate-950/20 rounded-2xl border border-white/5 overflow-hidden shadow-inner flex flex-col relative">
         <div className="absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-slate-950/50 to-transparent z-10 pointer-events-none"/>
         <div className="flex-1 overflow-auto touch-scroll p-3 custom-scrollbar">
             <UnifiedLyricsList
                lines={lines}
                selectedLineId={selectedLineId}
                onSelectLine={onSelectLine}
                onClearTimestamp={onClearTimestamp}
                onUpdateTimestamp={onUpdateTimestamp}
                onUpdateLineContent={onUpdateLineContent}
                onDeleteLine={onDeleteLine}
                showChords={addChords}
             />
         </div>
         <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-slate-950/50 to-transparent z-10 pointer-events-none"/>
      </div>

      {/* Footer Actions */}
      <motion.div
        whileHover={floatHover}
        className={cn(
          "flex items-center justify-between p-6 sm:p-7 rounded-2xl border transition-all duration-300 shadow-lg",
          canExport
            ? "border-green-500/20 bg-green-500/5 shadow-green-500/5"
            : "border-white/5 bg-slate-900/40 shadow-xl"
        )}
      >
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-foreground">
            {canExport ? "Prêt à exporter !" : "Synchronisez au moins une ligne"}
          </span>
          <span className="text-xs text-muted-foreground">
            {canExport
              ? `${syncStats.synced} ligne${syncStats.synced > 1 ? 's' : ''} synchronisée${syncStats.synced > 1 ? 's' : ''}`
              : "Utilisez les contrôles ci-dessus pour synchroniser"
            }
          </span>
        </div>

        <div className="flex items-center gap-2">
            {/* Boutons secondaires */}
            {lines.length > 0 && (
              <>
                 <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClearList}
                  className="hidden sm:flex gap-1.5 text-red-400 hover:text-red-300 hover:bg-red-500/10 mr-2"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={onPreviewLyrics}
                  className="gap-1.5"
                  disabled={!audio.isLoaded || syncStats.synced === 0}
                >
                  <Eye className="h-4 w-4" />
                  Preview
                </Button>
              </>
            )}

          {onBack && (
            <Button
              variant="ghost"
              onClick={onBack}
              className="gap-2"
            >
              Retour
            </Button>
          )}

          <Button
            onClick={onContinue}
            disabled={!canExport}
            className={cn(
              "gap-2",
              canExport && "bg-green-500 hover:bg-green-600"
            )}
          >
            Exporter
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}