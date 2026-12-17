"use client";

import React from "react";
import { HelpCircle, Keyboard, Info } from "lucide-react";
import { WorkflowStep } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface StepHelpModalProps {
  step: WorkflowStep;
  className?: string;
}

const HELP_CONTENT: Record<WorkflowStep, { title: string; description: string; hints: string[] }> = {
  input: {
    title: "Aide — Étape Input",
    description: "Charge ton audio puis saisis tes paroles.",
    hints: [
      "Commence par déposer ton fichier audio.",
      "Saisis tes paroles et ajoute des sections (Couplet, Refrain, Pont…) avec les boutons.",
      "Quand tu as terminé, clique sur Continuer.",
    ],
  },
  chords: {
    title: "Aide — Étape Accords",
    description: "Place les accords au-dessus des paroles.",
    hints: [
      "Clique dans le texte pour placer le curseur, puis choisis un accord dans la barre du bas.",
      "La barre d'accords reste visible pendant le défilement.",
      "Les accords de la tonalité sont mis en avant (I, IV, V, vi…).",
    ],
  },
  sync: {
    title: "Aide — Étape Sync",
    description: "Synchronise les lignes avec l'audio pour préparer l'export.",
    hints: [
      "Espace : lecture/pause audio.",
      "Entrée : synchronise la ligne sélectionnée.",
      "La sélection passe automatiquement à la prochaine ligne non synchronisée.",
    ],
  },
  export: {
    title: "Aide — Étape Export",
    description: "Vérifie les stats puis télécharge le format cible.",
    hints: [
      "JSON exporte le format unifié avec méta + lignes.",
      "LRC exporte uniquement les lignes synchronisées.",
      "Le nom de fichier utilise la base du fichier audio uploadé.",
    ],
  },
};

export default function StepHelpModal({ step, className }: StepHelpModalProps) {
  const content = HELP_CONTENT[step];

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className={cn("gap-2", className)}>
          <HelpCircle className="h-4 w-4" />
          Aide
        </Button>
      </DialogTrigger>

      <DialogContent className="modal-fullscreen-mobile sm:max-w-md overflow-hidden rounded-2xl border-white/10 bg-gradient-to-b from-slate-900 via-slate-900/95 to-slate-950 shadow-2xl backdrop-blur-xl">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15">
              <Keyboard className="h-5 w-5 text-primary" />
            </span>
            {content.title}
          </DialogTitle>
          <DialogDescription>{content.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          {content.hints.map((hint) => (
            <div key={hint} className="flex items-start gap-3 rounded-xl border border-white/10 bg-slate-900/40 p-4 text-sm">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/15">
                <Info className="h-3.5 w-3.5 text-primary" />
              </span>
              <span className="leading-relaxed">{hint}</span>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}