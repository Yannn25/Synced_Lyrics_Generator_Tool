"use client";

import React, { useRef } from "react";
import { motion } from "framer-motion";
import { ArrowRight, FileText, Music } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import AudioPlayer from "@/components/AudioPlayer";
import UnifiedInput, { UnifiedInputHandle } from "@/components/UnifiedInput";
import ActionDock from "@/components/editor/ActionDock";
import StepHelpModal from "@/components/workflow/StepHelpModal";
import { useAudio } from "@/hooks/useAudio";
import { cn } from "@/lib/utils";
import { stepVariants, stepTransition, cardVariants, floatHover, floatTap } from "@/lib/animations";

const SECTION_ACTIONS = [
  { label: 'Intro', value: '\n{Intro}\n' },
  { label: 'Couplet', value: '\n{Verse}\n' },
  { label: 'Refrain', value: '\n{Chorus}\n' },
  { label: 'Pont', value: '\n{Bridge}\n' },
  { label: 'Outro', value: '\n{Outro}\n' },
];

interface StepInputProps {
  audio: ReturnType<typeof useAudio>;
  content: string;
  onContentChange: (content: string) => void;
  onContinue: () => void;
}

/**
 * StepInput - Étape 1 : audio puis paroles (sous-étapes progressives).
 *
 * - Tant que l'audio n'est pas chargé : seul le composant de chargement audio.
 * - Une fois chargé : le player s'affiche + la saisie des lyrics apparaît en dessous,
 *   avec une barre d'actions de sections flottante (toujours visible au scroll).
 */
export default function StepInput({
  audio,
  content,
  onContentChange,
  onContinue,
}: StepInputProps) {
  const editorRef = useRef<UnifiedInputHandle>(null);

  const hasContent = content.trim().length > 0;
  const canContinue = audio.isLoaded && hasContent;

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
          <h2 className="text-2xl font-bold text-foreground">
            Charger l'audio & saisir les paroles
          </h2>
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
            Dépose ton fichier audio, puis saisis tes paroles par sections.
          </p>
        </div>
        <div className="flex items-center gap-2 pt-1">
          <StepHelpModal step="input" />
          <Badge
            variant={audio.isLoaded ? "default" : "outline"}
            className={cn(
              "px-3 py-1",
              audio.isLoaded && "bg-green-500/20 text-green-400 border-green-500/30"
            )}
          >
            <Music className="w-3 h-3 mr-1" />
            Audio
          </Badge>
          <Badge
            variant={hasContent ? "default" : "outline"}
            className={cn(
              "px-3 py-1",
              hasContent && "bg-blue-500/20 text-blue-400 border-blue-500/30"
            )}
          >
            <FileText className="w-3 h-3 mr-1" />
            Paroles
          </Badge>
        </div>
      </div>

      {/* Player audio (toujours affiché : upload OU player selon l'état) */}
      <motion.div
        variants={cardVariants}
        initial="initial"
        animate="animate"
        whileHover={floatHover}
        whileTap={floatTap}
        className="rounded-2xl overflow-hidden glass shadow-lg"
      >
        <AudioPlayer audio={audio} onSyncLine={() => {}} canSync={false} />
      </motion.div>

      {/* Sous-étape paroles (n'apparaît qu'une fois l'audio chargé) */}
      {audio.isLoaded && (
        <>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="flex flex-col"
          >
            <UnifiedInput
              ref={editorRef}
              value={content}
              onChange={onContentChange}
              isAudioLoaded={audio.isLoaded}
            />
          </motion.div>

          {/* Barre d'actions rapides flottante : sections */}
          <ActionDock>
            <div className="flex items-center gap-2 px-3 py-2.5 overflow-x-auto no-scrollbar">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground shrink-0">Sections</span>
              {SECTION_ACTIONS.map((sec) => (
                <Button
                  key={sec.label}
                  variant="secondary"
                  size="sm"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => editorRef.current?.insertAtCursor(sec.value)}
                  className="h-9 px-3 text-xs font-medium bg-blue-500/10 text-blue-300 hover:bg-blue-500/20 border border-blue-500/20 shrink-0"
                >
                  {sec.label}
                </Button>
              ))}
            </div>
          </ActionDock>

          {/* Continue Button (dans le flux, sous la barre) */}
          <Button
            size="lg"
            disabled={!canContinue}
            onClick={onContinue}
            className={cn(
              "w-full h-14 text-base shadow-lg shrink-0",
              canContinue
                ? "bg-gradient-to-r from-primary-darkest to-primary-dark hover:from-primary-dark hover:to-primary shadow-primary/20"
                : "opacity-50 cursor-not-allowed"
            )}
          >
            Continuer
            <ArrowRight className="h-4 w-4" />
          </Button>
        </>
      )}
    </motion.div>
  );
}