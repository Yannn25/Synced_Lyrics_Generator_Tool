import { isSectionHeader } from "@/utils/sections";

export type HighlightTokenType = 'text' | 'section' | 'chord' | 'meta';

export interface HighlightToken {
  type: HighlightTokenType;
  value: string;
}

/**
 * Découpe un texte ChordPro en tokens pour le surlignage :
 *  - `{Verse}`, `{Chorus}`…      → section
 *  - `{title: ...}` (directives) → meta
 *  - `[C]`, `[Am]`…              → chord
 *  - `[Intro]`, `[Couplet]`…     → section (via isSectionHeader)
 */
export function tokenizeChordPro(text: string): HighlightToken[] {
  const tokens: HighlightToken[] = [];
  const regex = /(\{[^{}]*\}|\[[^\[\]]*\])/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }

    const raw = match[1];
    let type: HighlightTokenType;

    if (raw.startsWith('{')) {
      type = raw.includes(':') ? 'meta' : 'section';
    } else {
      type = isSectionHeader(raw) ? 'section' : 'chord';
    }

    tokens.push({ type, value: raw });
    lastIndex = match.index + raw.length;
  }

  if (lastIndex < text.length) {
    tokens.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return tokens;
}