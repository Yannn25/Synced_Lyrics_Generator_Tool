'use client'

import React, { useCallback, useLayoutEffect, useRef } from 'react';
import { cn } from "@/lib/utils";
import { tokenizeChordPro, type HighlightTokenType } from "@/utils/syntaxHighlight";

const TOKEN_CLASS: Record<HighlightTokenType, string> = {
  text: '',
  section: 'rounded bg-blue-500/25 text-blue-200 box-decoration-clone',
  chord: 'rounded bg-purple-500/25 text-purple-200 box-decoration-clone',
  meta: 'text-amber-300/70',
};

interface HighlightedTextareaProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Classes du conteneur scrollable (ex: flex-1 min-h-0). */
  className?: string;
  /** Typographie + padding partagés par le miroir et le textarea (ex: p-8 font-mono text-sm leading-relaxed). */
  textClassName?: string;
  textareaRef?: React.RefObject<HTMLTextAreaElement | null>;
  onSelect?: React.ReactEventHandler<HTMLTextAreaElement>;
  onKeyUp?: React.KeyboardEventHandler<HTMLTextAreaElement>;
  onClick?: React.MouseEventHandler<HTMLTextAreaElement>;
}

/**
 * HighlightedTextarea - Textarea transparent superposé à un calque coloré.
 *
 * Le conteneur (et non le textarea) est la zone de scroll : le textarea
 * s'auto-étend à son contenu, le miroir reste parfaitement aligné, et la
 * scrollbar personnalisée est portée par le conteneur.
 */
export default function HighlightedTextarea({
  value,
  onChange,
  placeholder,
  className,
  textClassName,
  textareaRef,
  onSelect,
  onKeyUp,
  onClick,
}: HighlightedTextareaProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const internalRef = useRef<HTMLTextAreaElement | null>(null);

  const setTextareaRef = useCallback(
    (el: HTMLTextAreaElement | null) => {
      internalRef.current = el;
      if (textareaRef) textareaRef.current = el;
    },
    [textareaRef]
  );

  const resize = useCallback(() => {
    const ta = internalRef.current;
    const wrap = wrapperRef.current;
    if (!ta || !wrap) return;
    // Mémorise le scroll du conteneur : passer le textarea en `height: auto`
    // réduit temporairement le contenu et ferait remonter le scroll.
    const prevScrollTop = wrap.scrollTop;
    ta.style.height = 'auto';
    const minH = wrap.clientHeight;
    ta.style.height = `${Math.max(ta.scrollHeight, minH)}px`;
    wrap.scrollTop = prevScrollTop;
  }, []);

  useLayoutEffect(() => {
    resize();
  }, [value, resize]);

  // Re-calcule à chaque redimensionnement du conteneur
  useLayoutEffect(() => {
    const wrap = wrapperRef.current;
    if (!wrap || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => resize());
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [resize]);

  const tokens = tokenizeChordPro(value);

  return (
    <div ref={wrapperRef} className={cn('relative overflow-y-auto custom-scrollbar', className)}>
      <div className="relative min-h-full">
        {/* Miroir (surlignage) */}
        <div
          aria-hidden
          className={cn(
            'pointer-events-none absolute inset-0 overflow-hidden whitespace-pre-wrap break-words text-slate-200',
            textClassName
          )}
        >
          {tokens.map((t, i) =>
            t.type === 'text' ? (
              <React.Fragment key={i}>{t.value}</React.Fragment>
            ) : (
              <span key={i} className={TOKEN_CLASS[t.type]}>{t.value}</span>
            )
          )}
          {value.endsWith('\n') ? '\u200B' : null}
        </div>

        {/* Textarea (texte transparent, caret visible) */}
        <textarea
          ref={setTextareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onSelect={onSelect}
          onKeyUp={onKeyUp}
          onClick={onClick}
          placeholder={placeholder}
          spellCheck={false}
          className={cn(
            'relative block w-full resize-none overflow-hidden whitespace-pre-wrap break-words bg-transparent text-transparent caret-sky-300 outline-none placeholder:text-slate-600 selection:bg-primary/30',
            textClassName
          )}
        />
      </div>
    </div>
  );
}