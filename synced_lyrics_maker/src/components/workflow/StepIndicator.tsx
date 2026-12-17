"use client";

import React from "react";
import { Upload, Music, Download, Check, Lock, Guitar, type LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { StepIndicatorProps, WorkflowStep } from "@/types";
import { cn } from "@/lib/utils";

// Configuration des étapes du workflow
const STEPS_CONFIG: Record<WorkflowStep, { label: string; description: string; icon: LucideIcon }> = {
  input: { label: "Input", description: "Audio & Lyrics", icon: Upload },
  chords: { label: "Accords", description: "Chords", icon: Guitar },
  sync: { label: "Sync", description: "Synchroniser", icon: Music },
  export: { label: "Export", description: "Télécharger", icon: Download },
};

// Ressort façon console pour les cercles
const circleSpring = { type: "spring", stiffness: 500, damping: 22, mass: 0.8 } as const;

export default function StepIndicator({
  currentStep,
  steps,
  canGoToStep,
  onStepClick,
}: StepIndicatorProps) {
  const currentIndex = steps.indexOf(currentStep);
  const progressValue = steps.length > 1 ? (currentIndex / (steps.length - 1)) * 100 : 0;

  const handleStepClick = (step: WorkflowStep) => {
    if (canGoToStep(step)) {
      onStepClick(step);
    }
  };

  return (
    <div className="w-full pt-8 pb-6 sm:pt-14 sm:pb-10 text-white relative select-none flex flex-col justify-center items-center">
      {/* Background glow global */}
      {currentStep === 'sync' && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-32 bg-blue-500/10 blur-[100px] rounded-full pointer-events-none" />
      )}

      <div className="relative w-full max-w-4xl px-4 sm:px-8">
        {/* Track de progression */}
        <div className="hidden sm:block absolute top-[2.5rem] left-[3.5rem] right-[3.5rem] h-1.5 bg-slate-800/50 rounded-full overflow-hidden backdrop-blur-sm">
          <motion.div
            className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-500 relative"
            initial={{ width: "0%" }}
            animate={{ width: `${progressValue}%` }}
            transition={{ type: "spring", stiffness: 60, damping: 20 }}
          >
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white blur-sm rounded-full opacity-50 shadow-[0_0_10px_2px_rgba(255,255,255,0.5)]" />
          </motion.div>
        </div>

        {/* Étapes */}
        <div className="relative z-10 flex justify-between items-start">
          {steps.map((step) => {
            const stepConfig = STEPS_CONFIG[step];
            const isActive = currentStep === step;
            const isCompleted = currentIndex > steps.indexOf(step);
            const isClickable = canGoToStep(step);
            const isLocked = !isClickable && !isCompleted && !isActive;

            const Icon = isCompleted ? Check : stepConfig.icon;

            return (
              <div
                key={step}
                className={cn(
                  "flex flex-col items-center group relative",
                  isClickable ? "cursor-pointer" : "cursor-default"
                )}
                onClick={() => handleStepClick(step)}
              >
                {/* Cercle principal */}
                <motion.div
                  className={cn(
                    "w-14 h-14 sm:w-20 sm:h-20 rounded-full flex items-center justify-center text-xl sm:text-2xl relative transition-colors duration-500",
                    "border border-white/10 shadow-xl backdrop-blur-md",
                    isActive
                      ? "bg-gradient-to-br from-blue-500/80 to-cyan-500/40 border-blue-400/50 shadow-[0_0_30px_-5px_rgba(59,130,246,0.5)] scale-110 z-20"
                      : isCompleted
                      ? "bg-green-500/20 border-green-500/50 text-green-400 shadow-[0_0_15px_-5px_rgba(34,197,94,0.3)] hover:bg-green-500/30"
                      : "bg-slate-900/40 text-slate-500 border-white/5 hover:bg-slate-800/60"
                  )}
                  whileHover={isClickable ? { scale: isActive ? 1.15 : 1.08 } : {}}
                  whileTap={isClickable ? { scale: 0.88 } : {}}
                  transition={circleSpring}
                  layout
                >
                  {isActive && (
                    <div className="absolute inset-0 rounded-full bg-gradient-to-b from-white/20 to-transparent pointer-events-none" />
                  )}

                  <motion.div
                    key={isCompleted ? "check" : step}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={circleSpring}
                  >
                    {isLocked ? (
                      <Lock className="w-5 h-5 sm:w-6 sm:h-6 opacity-50" />
                    ) : (
                      <Icon className={cn("w-6 h-6 sm:w-8 sm:h-8", isActive && "text-white drop-shadow-md")} />
                    )}
                  </motion.div>

                  {isActive && (
                    <span className="absolute inset-0 rounded-full border-2 border-blue-400/30 animate-[ping_3s_infinite]" />
                  )}
                </motion.div>

                {/* Labels */}
                <motion.div
                  className="mt-3 sm:mt-4 text-center flex flex-col items-center gap-1 sm:gap-1.5"
                  animate={{ y: isActive ? 5 : 0, opacity: isLocked ? 0.5 : 1 }}
                  transition={circleSpring}
                >
                  <span className={cn(
                    "text-xs sm:text-sm font-bold tracking-wide transition-colors duration-300",
                    isActive ? "text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]" :
                    isCompleted ? "text-green-400" : "text-slate-400"
                  )}>
                    {stepConfig.label}
                  </span>

                  <span className={cn(
                    "hidden sm:inline text-xs font-medium px-2.5 py-1 rounded-full border border-white/5 bg-black/20 backdrop-blur-sm transition-colors duration-300",
                    isActive ? "text-blue-200 border-blue-500/30" : "text-slate-500"
                  )}>
                    {stepConfig.description}
                  </span>
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}