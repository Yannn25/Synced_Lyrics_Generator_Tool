import { ChordSymbol, ChordNotation, ScaleMode } from '@/types';

// ═══════════════════════════════════════════════════════
// TABLES CHROMATIQUES
// ═══════════════════════════════════════════════════════

/**
 * Index chromatique (0–11) pour chaque note anglaise.
 * C = 0 … B = 11.  Les enharmoniques pointent vers le même index.
 */
const ENGLISH_TO_SEMITONE: Record<string, number> = {
  'C': 0,  'C#': 1,  'Db': 1,
  'D': 2,  'D#': 3,  'Eb': 3,
  'E': 4,  'Fb': 4,  'E#': 5,
  'F': 5,  'F#': 6,  'Gb': 6,
  'G': 7,  'G#': 8,  'Ab': 8,
  'A': 9,  'A#': 10, 'Bb': 10,
  'B': 11, 'Cb': 11, 'B#': 0,
};

/** Noms anglais préférés – index 0-11, version dièses */
const SEMITONE_TO_ENGLISH_SHARP: string[] = [
  'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B',
];

/** Noms anglais préférés – index 0-11, version bémols */
const SEMITONE_TO_ENGLISH_FLAT: string[] = [
  'C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B',
];

// ═══════════════════════════════════════════════════════
// MAPPING LATIN ↔ ANGLAIS
// ═══════════════════════════════════════════════════════

/**
 * Index chromatique pour chaque note latine (avec altérations).
 * Accepte les formes : Do, Do#, Réb, Ré♯, Sib, Sol♭, etc.
 */
const LATIN_TO_SEMITONE: Record<string, number> = {
  'Do': 0,   'Do#': 1,   'Do♯': 1,  'Réb': 1,  'Ré♭': 1,  'Reb': 1,
  'Ré': 2,   'Re': 2,    'Ré#': 3,  'Ré♯': 3,  'Re#': 3,  'Mib': 3,  'Mi♭': 3,
  'Mi': 4,   'Fab': 4,   'Fa♭': 4,  'Mi#': 5,  'Mi♯': 5,
  'Fa': 5,   'Fa#': 6,   'Fa♯': 6,  'Solb': 6, 'Sol♭': 6,
  'Sol': 7,  'Sol#': 8,  'Sol♯': 8, 'Lab': 8,  'La♭': 8,
  'La': 9,   'La#': 10,  'La♯': 10, 'Sib': 10, 'Si♭': 10,
  'Si': 11,  'Dob': 11,  'Do♭': 11, 'Si#': 0,  'Si♯': 0,
};

/** Noms latins préférés – version dièses */
const SEMITONE_TO_LATIN_SHARP: string[] = [
  'Do', 'Do#', 'Ré', 'Ré#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si',
];

/** Noms latins préférés – version bémols */
const SEMITONE_TO_LATIN_FLAT: string[] = [
  'Do', 'Réb', 'Ré', 'Mib', 'Mi', 'Fa', 'Solb', 'Sol', 'Lab', 'La', 'Sib', 'Si',
];

// ═══════════════════════════════════════════════════════
// DÉTECTION DE PRÉFÉRENCE # OU b
// ═══════════════════════════════════════════════════════

/**
 * Tonalités qui utilisent conventionnellement des bémols.
 * Utilisé pour choisir entre l'affichage # ou b.
 */
const FLAT_KEYS = new Set([
  'F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cb',
  'Dm', 'Gm', 'Cm', 'Fm', 'Bbm', 'Ebm', 'Abm',
]);

/**
 * Détermine si une tonalité devrait utiliser des bémols.
 * Fallback : si la root du chord contient un 'b', on préfère bémol.
 */
function prefersFlats(key?: string, chordRoot?: string): boolean {
  if (key && FLAT_KEYS.has(key)) return true;
  if (chordRoot?.includes('b')) return true;
  return false;
}

// ═══════════════════════════════════════════════════════
// UTILITAIRES PUBLICS
// ═══════════════════════════════════════════════════════

/** Convertit une note anglaise (ex: "C#", "Bb") en index chromatique 0-11. */
export function rootToSemitone(root: string): number {
  return ENGLISH_TO_SEMITONE[root] ?? -1;
}

/** Convertit un index chromatique 0-11 en note anglaise. */
export function semitoneToEnglishRoot(semitone: number, useFlats = false): string {
  const idx = ((semitone % 12) + 12) % 12;
  return useFlats ? SEMITONE_TO_ENGLISH_FLAT[idx] : SEMITONE_TO_ENGLISH_SHARP[idx];
}

/** Convertit un index chromatique 0-11 en note latine. */
export function semitoneToLatinRoot(semitone: number, useFlats = false): string {
  const idx = ((semitone % 12) + 12) % 12;
  return useFlats ? SEMITONE_TO_LATIN_FLAT[idx] : SEMITONE_TO_LATIN_SHARP[idx];
}

// ═══════════════════════════════════════════════════════
// NORMALISATION → ANGLAIS
// ═══════════════════════════════════════════════════════

/**
 * Normalise une root depuis la notation anglaise ou latine vers l'anglais.
 */
export function normalizeRootToEnglish(root: string, from: ChordNotation): string {
  switch (from) {
    case 'latin': {
      const semitone = LATIN_TO_SEMITONE[root];
      if (semitone === undefined) return root; // fallback inchangé
      const useFlats = root.includes('b') || root.includes('♭');
      return semitoneToEnglishRoot(semitone, useFlats);
    }
    case 'english':
    default:
      return root;
  }
}

// ═══════════════════════════════════════════════════════
// TRADUCTION PRINCIPALE
// ═══════════════════════════════════════════════════════

/**
 * Traduit un `ChordSymbol` complet dans la notation cible (anglais / latin).
 *
 * Le `ChordSymbol` stocke toujours sa `root` en anglais.
 * Cette fonction reconstruit le label entier :
 *   root traduite + quality + /bass traduit
 */
export function translateChord(
  chord: ChordSymbol,
  notation: ChordNotation,
  key?: string,
): string {
  // Fastpath : si english → retourne le label original
  if (notation === 'english') return chord.label;

  const semitone = rootToSemitone(chord.root);
  if (semitone === -1) return chord.label; // root non reconnue → fallback

  const useFlats = prefersFlats(key, chord.root);

  const translatedRoot = translateNoteName(semitone, notation, useFlats);

  let translatedBass: string | undefined;
  if (chord.bass) {
    const bassSemitone = rootToSemitone(chord.bass);
    if (bassSemitone !== -1) {
      translatedBass = translateNoteName(bassSemitone, notation, useFlats);
    } else {
      translatedBass = chord.bass; // fallback
    }
  }

  let result = translatedRoot + chord.quality;
  if (translatedBass) {
    result += '/' + translatedBass;
  }

  return result;
}

/**
 * Traduit un semiton en nom de note dans la notation cible.
 */
function translateNoteName(semitone: number, notation: ChordNotation, useFlats: boolean): string {
  return notation === 'latin'
    ? semitoneToLatinRoot(semitone, useFlats)
    : semitoneToEnglishRoot(semitone, useFlats);
}

// ═══════════════════════════════════════════════════════
// HELPERS POUR L'UI
// ═══════════════════════════════════════════════════════

/** Labels courts pour chaque notation */
export const NOTATION_LABELS: Record<ChordNotation, string> = {
  english: 'EN',
  latin: 'Latin',
};

/** Descriptions pour les tooltips */
export const NOTATION_DESCRIPTIONS: Record<ChordNotation, string> = {
  english: 'Notation anglaise (C D E F G A B)',
  latin: 'Notation latine (Do Ré Mi Fa Sol La Si)',
};

// ═══════════════════════════════════════════════════════
// TONALITÉS, GAMMES & ACCORDS DIATONIQUES
// ═══════════════════════════════════════════════════════

/** Les 12 racines (notation dièses, simple). */
export const ROOT_OPTIONS: string[] = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export const SCALE_OPTIONS: { value: ScaleMode; label: string }[] = [
  { value: 'major', label: 'Majeur' },
  { value: 'minor', label: 'Mineur' },
  { value: 'harmonicMinor', label: 'Mineur harmonique' },
];

export interface KeyInfo {
  root: number;       // semitone 0-11 de la root
  isMinor: boolean;
  useFlats: boolean;
}

/** Résout une root ("C", "F#", "Bb"…) + une gamme en root + mode. */
export function getKeyInfo(key: string, scale: ScaleMode = 'major'): KeyInfo {
  const isMinor = scale === 'minor' || scale === 'harmonicMinor';
  let root = rootToSemitone(key);
  if (root === -1) root = 0; // fallback C
  return { root, isMinor, useFlats: prefersFlats(key) };
}

interface ScaleDef {
  intervals: number[];
  qualities: string[];
  romans: string[];
}

const SCALES: Record<ScaleMode, ScaleDef> = {
  major: {
    intervals: [0, 2, 4, 5, 7, 9, 11],
    qualities: ['', 'm', 'm', '', '', 'm', 'dim'],
    romans: ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'],
  },
  minor: {
    intervals: [0, 2, 3, 5, 7, 8, 10],
    qualities: ['m', 'dim', '', 'm', 'm', '', ''],
    romans: ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'],
  },
  harmonicMinor: {
    intervals: [0, 2, 3, 5, 7, 8, 11],
    qualities: ['m', 'dim', '', 'm', '', '', 'dim'],
    romans: ['i', 'ii°', 'III', 'iv', 'V', 'VI', 'vii°'],
  },
};

export interface DiatonicChord {
  degree: number;   // 1..7
  roman: string;    // "I", "ii", "IV"…
  symbol: string;   // "C", "Dm", "Do", "Ré"… selon la notation
}

/** Les 7 accords diatoniques (root + gamme), dans la notation demandée. */
export function getDiatonicChords(
  key: string,
  scale: ScaleMode = 'major',
  notation: ChordNotation = 'english'
): DiatonicChord[] {
  const { root, useFlats } = getKeyInfo(key, scale);
  const def = SCALES[scale] ?? SCALES.major;

  return def.intervals.map((interval, i) => {
    const quality = def.qualities[i];
    const semitone = (root + interval) % 12;
    const note = notation === 'latin'
      ? semitoneToLatinRoot(semitone, useFlats)
      : semitoneToEnglishRoot(semitone, useFlats);

    return { degree: i + 1, roman: def.romans[i], symbol: note + quality };
  });
}