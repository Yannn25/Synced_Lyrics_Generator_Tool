"use client";

import { useState, useCallback, useMemo } from "react";
import { WorkflowStep } from "@/types";

/**
 * Conditions pour passer d'une étape à l'autre
 */
interface WorkflowConditions {
  isAudioLoaded: boolean;
  isLyricsLoaded: boolean;
  hasSyncedLines: boolean;
}

/**
 * useWorkflow - Gestion de la navigation par étapes (dynamique).
 *
 * La séquence dépend de `addChords` :
 *  - sans accords : input → sync → export
 *  - avec accords : input → chords → sync → export
 */
export function useWorkflow(addChords: boolean) {
  const [currentStep, setCurrentStep] = useState<WorkflowStep>('input');

  const [conditions, setConditions] = useState<WorkflowConditions>({
    isAudioLoaded: false,
    isLyricsLoaded: false,
    hasSyncedLines: false,
  });

  // Séquence ordonnée des étapes visibles
  const steps = useMemo<WorkflowStep[]>(
    () => (addChords ? ['input', 'chords', 'sync', 'export'] : ['input', 'sync', 'export']),
    [addChords]
  );

  /**
   * Vérifie si on peut accéder à une étape donnée.
   * Ne dépend QUE des conditions (pas de `steps`), afin que la navigation
   * fonctionne même juste après le changement de `addChords`.
   */
  const canGoToStep = useCallback((step: WorkflowStep): boolean => {
    switch (step) {
      case 'input':
        return true;
      case 'chords':
        return conditions.isAudioLoaded && conditions.isLyricsLoaded;
      case 'sync':
        return conditions.isAudioLoaded && conditions.isLyricsLoaded;
      case 'export':
        return conditions.isAudioLoaded && conditions.isLyricsLoaded && conditions.hasSyncedLines;
      default:
        return false;
    }
  }, [conditions]);

  const goToStep = useCallback((step: WorkflowStep): void => {
    if (canGoToStep(step)) {
      setCurrentStep(step);
    } else {
      console.warn(`Cannot navigate to step ${step}: conditions not met`);
    }
  }, [canGoToStep]);

  const goToNextStep = useCallback((): void => {
    const idx = steps.indexOf(currentStep);
    if (idx >= 0 && idx < steps.length - 1) {
      goToStep(steps[idx + 1]);
    }
  }, [steps, currentStep, goToStep]);

  const goToPreviousStep = useCallback((): void => {
    const idx = steps.indexOf(currentStep);
    if (idx > 0) {
      goToStep(steps[idx - 1]);
    }
  }, [steps, currentStep, goToStep]);

  const updateConditions = useCallback((newConditions: Partial<WorkflowConditions>): void => {
    setConditions(prev => ({ ...prev, ...newConditions }));
  }, []);

  const isFirstStep = currentStep === steps[0];
  const isLastStep = currentStep === steps[steps.length - 1];
  const progress = steps.length > 1
    ? ((steps.indexOf(currentStep)) / (steps.length - 1)) * 100
    : 0;

  return {
    currentStep,
    steps,
    canGoToStep,
    goToStep,
    goToNextStep,
    goToPreviousStep,
    updateConditions,
    isFirstStep,
    isLastStep,
    progress,
  };
}

export default useWorkflow;