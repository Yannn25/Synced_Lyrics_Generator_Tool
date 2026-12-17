'use client'

import React, { useEffect, useState } from "react";
import { X, Play, Pause, Rewind, FastForward, Music2, Sparkles } from "lucide-react";
import { LyricLine, UnifiedLine } from "@/types";
import { formatTime } from "@/utils/formatTime";
import useLyricsSync from "@/hooks/useLyricsSync";
import CurrentLyricDisplay from "@/components/LyricsPreview/CurrentLyricsDisplay";

// Composants shadcn/ui
import {
    Dialog,
    DialogContent,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

interface LyricsPreviewModalProps {
    isOpen: boolean;
    onClose: () => void;
    lyrics: (LyricLine | UnifiedLine)[];
    currentTime: number;
    duration: number;
    isPlaying: boolean;
    onPlay: () => void;
    onPause: () => void;
    onSeek: (time: number) => void;
    allowChords?: boolean;
}

/**
 * Modal plein écran pour prévisualiser les lyrics synchronisées.
 * Ambiance "lecteur streaming" façon console : fond aurora, lyrics centrés,
 * barre de contrôle en verre.
 */
const LyricsPreviewModal: React.FC<LyricsPreviewModalProps> = ({
    isOpen,
    onClose,
    lyrics,
    currentTime,
    duration,
    isPlaying,
    onPlay,
    onPause,
    onSeek,
    allowChords = true,
}) => {
    // État pour l'affichage des accords
    const [showChords, setShowChords] = useState(true);

    // Hook de synchronisation lyrics/audio
    const {
        activeLine,
        previousLine,
        nextLine,
        getLineProgress,
        hasSyncedLyrics,
        syncedCount,
        totalCount,
    } = useLyricsSync(lyrics, currentTime, isPlaying);

    // Gestion des raccourcis clavier
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!isOpen) return;

            if (e.key === " ") {
                e.preventDefault();
                isPlaying ? onPause() : onPlay();
            } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                onSeek(Math.max(0, currentTime - 5));
            } else if (e.key === "ArrowRight") {
                e.preventDefault();
                onSeek(Math.min(duration, currentTime + 5));
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, isPlaying, onPlay, onPause, onSeek, currentTime, duration]);

    // Gestion du slider
    const handleSliderChange = (value: number[]) => {
        onSeek(value[0]);
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent
                className={cn(
                    "max-w-none w-screen h-screen p-0",
                    "bg-[#05080f]/95 backdrop-blur-2xl border-0",
                    "flex flex-col overflow-hidden"
                )}
                showCloseButton={false}
            >
                {/* Titre caché pour l'accessibilité */}
                <DialogTitle className="sr-only">Preview des lyrics</DialogTitle>

                {/* Fond "aurora" */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[70vw] h-[60vh] bg-primary/10 blur-[160px] rounded-full" />
                    <div className="absolute -bottom-24 right-0 w-[40vw] h-[50vh] bg-purple-600/10 blur-[140px] rounded-full" />
                    <div className="absolute top-1/3 -left-24 w-[30vw] h-[40vh] bg-cyan-500/10 blur-[120px] rounded-full" />
                </div>

                {/* Header avec bouton fermer et stats */}
                <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between p-6 sm:p-8 bg-gradient-to-b from-black/70 to-transparent">
                    <div className="flex items-center gap-3">
                        <Badge variant="outline" className="px-3 py-1 bg-slate-800/60 border-white/10 text-slate-300 backdrop-blur-md">
                            <Sparkles className="h-3 w-3 mr-1 text-primary" />
                            Preview Mode
                        </Badge>
                        {hasSyncedLyrics && (
                            <Badge className="px-3 py-1 bg-primary/20 text-primary border-primary/30">
                                {syncedCount}/{totalCount} synced
                            </Badge>
                        )}
                        
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setShowChords(!showChords)}
                            className={cn(
                                "w-10 h-10 p-0 rounded-full ml-2 backdrop-blur-md",
                                showChords ? "bg-primary/20 text-primary" : "bg-slate-800/60 hover:bg-slate-700 text-slate-400 hover:text-white",
                                !allowChords && "hidden"
                            )}
                            title={showChords ? "Masquer les accords" : "Afficher les accords"}
                        >
                            <Music2 className="h-5 w-5" />
                            <span className="sr-only">Accords</span>
                        </Button>
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onClose}
                        className={cn(
                            "w-11 h-11 p-0 rounded-full",
                            "bg-slate-800/60 hover:bg-slate-700 backdrop-blur-md",
                            "text-slate-400 hover:text-white"
                        )}
                    >
                        <X className="h-5 w-5" />
                        <span className="sr-only">Fermer</span>
                    </Button>
                </div>

                {/* Zone principale des lyrics */}
                <div className="relative z-10 flex-1 flex items-center justify-center">
                    <CurrentLyricDisplay
                        activeLine={activeLine}
                        previousLine={previousLine}
                        nextLine={nextLine}
                        progress={getLineProgress()}
                        showChords={allowChords && showChords}
                    />
                </div>

                {/* Contrôles audio en bas */}
                <div className="relative z-10">
                    {/* Liseré lumineux */}
                    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

                    <div className="bg-black/40 backdrop-blur-xl px-4 pt-4 pb-6 sm:pb-8">
                        {/* Progress bar pleine largeur */}
                        <div className="px-2 sm:px-4">
                            <Slider
                                value={[currentTime]}
                                min={0}
                                max={duration || 100}
                                step={0.01}
                                onValueChange={handleSliderChange}
                                className="cursor-pointer"
                            />
                        </div>

                        <div className="px-6 sm:px-8 pt-4">
                            <div className="max-w-3xl mx-auto space-y-5">
                                {/* Temps et contrôles */}
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-mono text-slate-300 min-w-[60px] tabular-nums">
                                        {formatTime(currentTime)}
                                    </span>

                                    {/* Boutons de contrôle centrés */}
                                    <div className="flex items-center gap-3 sm:gap-4">
                                        {/* Reculer 5s */}
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => onSeek(Math.max(0, currentTime - 5))}
                                            className={cn(
                                                "w-11 h-11 p-0 rounded-full",
                                                "bg-slate-800/80 hover:bg-slate-700",
                                                "text-slate-300 hover:text-white"
                                            )}
                                        >
                                            <Rewind className="h-4 w-4" />
                                        </Button>

                                        {/* Play/Pause */}
                                        <Button
                                            variant="default"
                                            size="lg"
                                            onClick={isPlaying ? onPause : onPlay}
                                            className={cn(
                                                "w-16 h-16 p-0 rounded-full",
                                                "bg-gradient-to-tr from-primary-darkest to-primary",
                                                "shadow-xl shadow-primary/40 border border-white/10",
                                                "hover:scale-105"
                                            )}
                                        >
                                            {isPlaying ? (
                                                <Pause className="h-7 w-7 fill-current" />
                                            ) : (
                                                <Play className="h-7 w-7 ml-1 fill-current" />
                                            )}
                                        </Button>

                                        {/* Avancer 5s */}
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => onSeek(Math.min(duration, currentTime + 5))}
                                            className={cn(
                                                "w-11 h-11 p-0 rounded-full",
                                                "bg-slate-800/80 hover:bg-slate-700",
                                                "text-slate-300 hover:text-white"
                                            )}
                                        >
                                            <FastForward className="h-4 w-4" />
                                        </Button>
                                    </div>

                                    <span className="text-sm font-mono text-slate-300 min-w-[60px] text-right tabular-nums">
                                        {formatTime(duration)}
                                    </span>
                                </div>

                                {/* Hint des raccourcis */}
                                <div className="flex items-center justify-center gap-5 text-xs text-slate-500">
                                    <span className="flex items-center gap-1.5">
                                        <kbd className="px-1.5 py-0.5 bg-slate-800 rounded-md text-[10px] border border-white/10">
                                            Espace
                                        </kbd>
                                        play/pause
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <kbd className="px-1.5 py-0.5 bg-slate-800 rounded-md text-[10px] border border-white/10">
                                            ← →
                                        </kbd>
                                        ±5s
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <kbd className="px-1.5 py-0.5 bg-slate-800 rounded-md text-[10px] border border-white/10">
                                            Esc
                                        </kbd>
                                        fermer
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default LyricsPreviewModal;