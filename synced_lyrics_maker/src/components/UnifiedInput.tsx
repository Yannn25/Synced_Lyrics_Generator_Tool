'use client'

import React, { forwardRef, useCallback, useImperativeHandle, useRef } from 'react';
import { CheckCircle2, ListMusic } from "lucide-react";

// Composants shadcn/ui
import { Card } from "@/components/ui/card";
import HighlightedTextarea from "@/components/editor/HighlightedTextarea";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface UnifiedInputProps {
    value: string;
    onChange: (value: string) => void;
    isAudioLoaded: boolean;
}

export interface UnifiedInputHandle {
    /** Insère du texte à la position du curseur (ou de la dernière sélection). */
    insertAtCursor: (text: string) => void;
}

/**
 * UnifiedInput - Saisie des paroles (textarea allégé).
 *
 * Aucun accord ici : uniquement les repères de structure (sections)
 * et les paroles. Les actions rapides de sections sont rendues par
 * l'étape (StepInput) dans une barre flottante, via `insertAtCursor`.
 */
const UnifiedInput = forwardRef<UnifiedInputHandle, UnifiedInputProps>(function UnifiedInput(
    { value, onChange, isAudioLoaded },
    ref
) {
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const selectionRef = useRef({ start: 0, end: 0 });

    const hasContent = value.trim().length > 0;
    const lineCount = value.split('\n').filter(l => l.trim().length > 0).length;

    const insertAtCursor = useCallback((textToInsert: string) => {
        if (!textareaRef.current) return;

        const textarea = textareaRef.current;
        const isFocused = document.activeElement === textarea;
        const start = isFocused ? textarea.selectionStart : selectionRef.current.start;
        const end = isFocused ? textarea.selectionEnd : selectionRef.current.end;
        const currentText = value;

        const newText = currentText.substring(0, start) + textToInsert + currentText.substring(end);
        onChange(newText);

        const nextCursor = start + textToInsert.length;
        selectionRef.current = { start: nextCursor, end: nextCursor };

        requestAnimationFrame(() => {
            textarea.focus();
            textarea.setSelectionRange(nextCursor, nextCursor);
        });
    }, [value, onChange]);

    useImperativeHandle(ref, () => ({ insertAtCursor }), [insertAtCursor]);

    return (
        <Card className={cn(
            "flex flex-col gap-0 overflow-hidden rounded-2xl border-white/10 bg-slate-900/40 py-0 backdrop-blur-xl shadow-lg",
            isAudioLoaded && hasContent && "border-green-500/20 shadow-green-500/5"
        )}>
            {/* Header Status Bar */}
            <div className="px-5 py-2.5 bg-slate-950/50 border-b border-white/5 flex items-center justify-between text-xs">
                <span className="text-muted-foreground flex items-center gap-1.5">
                    <ListMusic className="w-3.5 h-3.5" />
                    {hasContent ? `${lineCount} ligne${lineCount > 1 ? 's' : ''}` : 'Saisis tes paroles ci-dessous'}
                </span>

                {isAudioLoaded && hasContent && (
                    <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500/20 h-5 px-2 text-[10px]">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Prêt à continuer
                    </Badge>
                )}
            </div>

            <HighlightedTextarea
                textareaRef={textareaRef}
                value={value}
                onChange={onChange}
                placeholder={`{Verse 1}

{Chorus}

{Bridge}`}
                className="min-h-[240px] max-h-[clamp(240px,44vh,500px)]"
                textClassName="p-8 font-mono text-sm leading-relaxed"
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
    );
});

export default UnifiedInput;