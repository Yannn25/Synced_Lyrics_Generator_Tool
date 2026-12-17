/**
 * Système d'animation "PS5-like" partagé.
 *
 * Principes :
 *  - Les étapes du workflow "flottent" (rise + fade + léger zoom) avec un ressort.
 *  - Les cartes réagissent au survol (lift) et au clic (press qui rétrécit puis
 *    rebondit légèrement avant de retrouver sa taille réelle).
 *  - Tout respecte `prefers-reduced-motion` via les primitives de framer-motion
 *    (le `MotionConfig reducedMotion` est géré au niveau des composants).
 */
import type { Transition, Variants } from "framer-motion";

// ─────────────────────────────────────────────────────────────
// RESSORTS (courbe d'accélération "console")
// ─────────────────────────────────────────────────────────────

/** Ressort vif pour les petites interactions (press, icônes). */
export const springSnappy: Transition = {
  type: "spring",
  stiffness: 500,
  damping: 34,
  mass: 0.7,
};

/** Ressort doux pour les entrées de cartes/sections. */
export const springGentle: Transition = {
  type: "spring",
  stiffness: 300,
  damping: 30,
  mass: 0.9,
};

/** Ressort "rebond" pour le feedback de clic (rétrécit puis s'élargit). */
export const springBouncy: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 18,
  mass: 0.7,
};

// ─────────────────────────────────────────────────────────────
// TRANSITIONS ENTRE ÉTAPES DU WORKFLOW
// ─────────────────────────────────────────────────────────────

export const stepTransition: Transition = {
  type: "spring",
  stiffness: 320,
  damping: 30,
  mass: 0.9,
};

export const stepVariants: Variants = {
  initial: {
    opacity: 0,
    y: 26,
    scale: 0.97,
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
  },
  exit: {
    opacity: 0,
    y: -18,
    scale: 0.99,
    transition: { duration: 0.16, ease: "easeIn" },
  },
};

// ─────────────────────────────────────────────────────────────
// CASCADE (stagger)
// ─────────────────────────────────────────────────────────────

export const staggerContainerVariants: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.06,
    },
  },
};

export const staggerItemVariants: Variants = {
  initial: {
    opacity: 0,
    y: 18,
    scale: 0.97,
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: springGentle,
  },
};

// ─────────────────────────────────────────────────────────────
// CARTES "FLOTTANTES"
// ─────────────────────────────────────────────────────────────

/** Variants pour l'apparition d'une carte qui flotte vers le haut. */
export const cardVariants: Variants = {
  initial: {
    opacity: 0,
    y: 22,
    scale: 0.98,
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: springGentle,
  },
};

/** Lift au survol : la carte s'élève légèrement (effet "flottant"). */
export const floatHover = {
  y: -5,
  scale: 1.008,
  transition: springSnappy,
};

/** Press au clic : la carte rétrécit avant de rebondir à sa taille réelle. */
export const floatTap = {
  scale: 0.965,
  transition: springBouncy,
};

// ─────────────────────────────────────────────────────────────
// CHARGEMENT (écran de transition avant l'affichage du player)
// ─────────────────────────────────────────────────────────────

/** Conteneur de l'écran de chargement (fade + zoom léger). */
export const loadingOverlayVariants: Variants = {
  initial: { opacity: 0, scale: 0.96 },
  animate: { opacity: 1, scale: 1, transition: springGentle },
  exit: { opacity: 0, scale: 1.04, transition: { duration: 0.22, ease: "easeIn" } },
};

/** Anneau de points façon PS5. */
export const loadingDotVariants: Variants = {
  initial: { opacity: 0.25, scale: 0.6 },
  animate: { opacity: 1, scale: 1 },
};