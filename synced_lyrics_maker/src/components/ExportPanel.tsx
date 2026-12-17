'use client'

import React from "react";
import { motion } from "framer-motion";
import { FileJson, FileText, Download, Guitar } from "lucide-react";
import { LyricLine, ChordLine, UnifiedLine, UnifiedSong } from "@/types";
import { useExport } from "@/hooks/useExport";

// Composants shadcn/ui
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { floatHover, floatTap } from "@/lib/animations";

interface ExportPanelProps {
  lyrics: (LyricLine | UnifiedLine)[];
  chords?: ChordLine[];
  metadata?: Partial<UnifiedSong>;
  audioBaseName?: string;
  exporter: ReturnType<typeof useExport>;
  /** Mode compact (pour intégration dans StepExport) */
  compact?: boolean;
  /** Afficher la carte wrapper ou juste le contenu */
  showCard?: boolean;
  showChords?: boolean;
}

/**
 * ExportPanel - Panneau d'export des lyrics synchronisées (+ accords)
 *
 * Fonctionnalités :
 * - Affiche les stats lyrics + chords
 * - Export JSON → ExportData { lyrics, chords?, meta? }
 * - Export LRC → lyrics seulement (format standard)
 * - Feedback visuel si export impossible
 */
const ExportPanel: React.FC<ExportPanelProps> = ({
  lyrics,
  chords = [],
  metadata,
  audioBaseName,
  exporter,
  compact = false,
  showCard = true,
  showChords = true
}) => {
  const { quickExport, getExportStats } = exporter;
  const stats = getExportStats(lyrics, chords.length > 0 ? chords : undefined);
  const canExport = stats.synced > 0;

  const handleExportJSON = () => {
    try {
      quickExport(lyrics, 'json', {
        chords: chords.length > 0 ? chords : undefined,
        metadata,
        audioBaseName,
      });
    } catch (error) {
      console.error('Export JSON error:', error);
    }
  };

  const handleExportLRC = () => {
    try {
      quickExport(lyrics, 'lrc', { audioBaseName });
    } catch (error) {
      console.error('Export LRC error:', error);
    }
  };

  const content = (
    <>
      {/* Stats de progression */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Lyrics</span>
          <Badge
            variant="outline"
            className={cn(
              "gap-1",
              stats.percentage === 100
                ? "bg-green-500/10 text-green-400 border-green-500/30"
                : "bg-blue-500/10 text-blue-400 border-blue-500/30"
            )}
          >
            {stats.synced}/{stats.total} ({stats.percentage}%)
          </Badge>
        </div>
        <Progress value={stats.percentage} className="h-2" />

        {/* Stats chords (si présents) */}
        {showChords && stats.hasChords && (
          <>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <Guitar className="h-3.5 w-3.5 text-purple-400" />
                Accords
              </span>
              <Badge
                variant="outline"
                className={cn(
                  "gap-1",
                  stats.chordsPercentage === 100
                    ? "bg-green-500/10 text-green-400 border-green-500/30"
                    : "bg-purple-500/10 text-purple-400 border-purple-500/30"
                )}
              >
                {stats.syncedChords}/{stats.totalChords} ({stats.chordsPercentage}%)
              </Badge>
            </div>
            <Progress value={stats.chordsPercentage} className="h-2" />
          </>
        )}
      </div>

      {/* Boutons d'export */}
      <div className={cn(
        "grid gap-5",
        compact ? "grid-cols-2" : "grid-cols-1 md:grid-cols-2"
      )}>
        {/* Export JSON */}
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <motion.button
                type="button"
                onClick={handleExportJSON}
                disabled={!canExport}
                whileHover={canExport ? floatHover : undefined}
                whileTap={canExport ? floatTap : undefined}
                className={cn(
                  "flex flex-col items-center gap-4 p-8 rounded-2xl border-2 transition-colors duration-300",
                  canExport
                    ? "border-white/10 bg-slate-800/30 cursor-pointer hover:border-primary hover:bg-primary/5"
                    : "border-white/5 bg-slate-800/10 cursor-not-allowed opacity-50",
                  compact && "p-5 gap-2.5"
                )}
              >
                <div className={cn(
                  "rounded-full bg-blue-500/20 flex items-center justify-center shadow-lg shadow-blue-500/10",
                  compact ? "w-11 h-11" : "w-16 h-16"
                )}>
                  <FileJson className={cn("text-blue-400", compact ? "h-5 w-5" : "h-7 w-7")} />
                </div>
                <div className="text-center">
                  <h4 className="font-semibold text-foreground text-lg">JSON</h4>
                  {!compact && (
                    <p className="text-xs text-muted-foreground mt-1.5">
                      {stats.hasChords
                        ? "Lyrics + Accords synchronisés"
                        : "Format structuré, idéal pour les développeurs"
                      }
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <Badge variant="outline" className="text-xs">
                    .json
                  </Badge>
                  {showChords && stats.hasChords && (
                    <Badge variant="outline" className="text-[10px] bg-purple-500/10 text-purple-400 border-purple-500/30">
                      + accords
                    </Badge>
                  )}
                </div>
              </motion.button>
            </TooltipTrigger>
            <TooltipContent>
              {canExport
                ? stats.hasChords
                  ? `Télécharger lyrics (${stats.synced}) + accords (${stats.syncedChords}) en JSON`
                  : "Télécharger au format JSON"
                : "Synchronise au moins une ligne"
              }
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        {/* Export LRC */}
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <motion.button
                type="button"
                onClick={handleExportLRC}
                disabled={!canExport}
                whileHover={canExport ? floatHover : undefined}
                whileTap={canExport ? floatTap : undefined}
                className={cn(
                  "flex flex-col items-center gap-4 p-8 rounded-2xl border-2 transition-colors duration-300",
                  canExport
                    ? "border-white/10 bg-slate-800/30 cursor-pointer hover:border-primary hover:bg-primary/5"
                    : "border-white/5 bg-slate-800/10 cursor-not-allowed opacity-50",
                  compact && "p-5 gap-2.5"
                )}
              >
                <div className={cn(
                  "rounded-full bg-purple-500/20 flex items-center justify-center shadow-lg shadow-purple-500/10",
                  compact ? "w-11 h-11" : "w-16 h-16"
                )}>
                  <FileText className={cn("text-purple-400", compact ? "h-5 w-5" : "h-7 w-7")} />
                </div>
                <div className="text-center">
                  <h4 className="font-semibold text-foreground text-lg">LRC</h4>
                  {!compact && (
                    <p className="text-xs text-muted-foreground mt-1.5">
                      Lyrics uniquement, compatible lecteurs standards
                    </p>
                  )}
                </div>
                <Badge variant="outline" className="text-xs">
                  .lrc
                </Badge>
              </motion.button>
            </TooltipTrigger>
            <TooltipContent>
              {canExport
                ? "Télécharger au format LRC (lyrics seulement)"
                : "Synchronise au moins une ligne"
              }
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      {/* Message si export impossible */}
      {!canExport && (
        <p className="text-xs text-muted-foreground text-center">
          Les boutons seront actifs après synchronisation
        </p>
      )}
    </>
  );

  // Mode sans carte (pour intégration dans StepExport)
  if (!showCard) {
    return <div className="flex flex-col gap-5">{content}</div>;
  }

  // Mode avec carte (standalone)
  return (
    <Card className={cn(
      "relative overflow-hidden",
      // Effet Glass
      "bg-slate-900/40 backdrop-blur-xl",
      "border border-white/10",
      "shadow-[0_8px_32px_rgba(0,0,0,0.3)]"
    )}>
      {/* Reflet glass subtil en haut */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <Download className="h-5 w-5 text-primary" />
          Export
        </CardTitle>
        <CardDescription>
          {canExport
            ? `${stats.synced} ligne(s)${stats.hasChords ? ` + ${stats.syncedChords} accord(s)` : ''} prête(s) à exporter`
            : "Synchronise au moins une ligne pour exporter"
          }
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-5">
        {content}
      </CardContent>
    </Card>
  );
};

export default ExportPanel;