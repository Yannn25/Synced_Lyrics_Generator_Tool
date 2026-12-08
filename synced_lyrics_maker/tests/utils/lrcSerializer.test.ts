/**
 * Tests pour lrcSerializer
 * 
 * CE QUI EST TESTÉ :
 * - Conversion d'un tableau de LyricLine en format LRC
 * - Filtrage des lignes synchronisées uniquement
 * - Tri par timestamp
 * - Format de sortie LRC : [mm:ss.cc]Texte
 * 
 * COMMENT C'EST TESTÉ :
 * - Tests unitaires purs avec des données de test
 * - Vérification du format de sortie ligne par ligne
 * - Test des cas limites (tableau vide, lignes non-synced)
 * 
 * POURQUOI C'EST TESTÉ :
 * - toLRC() est utilisé pour l'export final au format LRC standard
 * - Le format doit être strictement conforme pour la compatibilité avec les lecteurs
 * - Les erreurs de format empêchent la lecture des lyrics
 * 
 * RÉSULTATS ATTENDUS :
 * - Format LRC standard : [mm:ss.cc]Texte
 * - Seules les lignes synchronisées sont exportées
 * - Lignes triées par timestamp croissant
 */

import { describe, expect, it } from "vitest";
import { toLRC } from "@/utils/lrcSerializer";
import { LyricLine } from "@/types";

describe("toLRC", () => {
  /**
   * TEST : Conversion basique en LRC
   * 
   * OBJECTIF : Vérifier que des lignes synchronisées sont correctement converties
   * en format LRC
   * 
   * RÉSULTAT ATTENDU : Chaque ligne au format [mm:ss.cc]Texte
   */
  it("convertit correctement des lignes synchronisées en format LRC", () => {
    const lyrics: LyricLine[] = [
      { id: 1, text: "Amazing Grace", timestamp: 0.5, isSynced: true, isEditing: false },
      { id: 2, text: "How sweet the sound", timestamp: 3.2, isSynced: true, isEditing: false },
    ];

    const lrc = toLRC(lyrics);

    expect(lrc).toBe("[00:00.50]Amazing Grace\n[00:03.20]How sweet the sound");
  });

  /**
   * TEST : Filtrage des lignes non-synchronisées
   * 
   * OBJECTIF : Vérifier que seules les lignes avec isSynced=true sont exportées
   * 
   * POURQUOI : Les lignes sans timestamp ne peuvent pas être affichées par les lecteurs
   * 
   * RÉSULTAT ATTENDU : Les lignes avec isSynced=false sont ignorées
   */
  it("filtre et ignore les lignes non synchronisées", () => {
    const lyrics: LyricLine[] = [
      { id: 1, text: "Synced line", timestamp: 1.0, isSynced: true, isEditing: false },
      { id: 2, text: "Not synced", timestamp: null, isSynced: false, isEditing: false },
      { id: 3, text: "Also synced", timestamp: 5.0, isSynced: true, isEditing: false },
    ];

    const lrc = toLRC(lyrics);

    // La ligne "Not synced" ne doit pas apparaître
    expect(lrc).toBe("[00:01.00]Synced line\n[00:05.00]Also synced");
  });

  /**
   * TEST : Tri par timestamp
   * 
   * OBJECTIF : Vérifier que les lignes sont triées par ordre chronologique
   * même si elles sont dans le désordre dans le tableau
   * 
   * POURQUOI : Le format LRC exige un ordre chronologique strict
   * 
   * RÉSULTAT ATTENDU : Les lignes sont réordonnées par timestamp croissant
   */
  it("trie les lignes par timestamp croissant", () => {
    const lyrics: LyricLine[] = [
      { id: 1, text: "Third", timestamp: 10.0, isSynced: true, isEditing: false },
      { id: 2, text: "First", timestamp: 1.0, isSynced: true, isEditing: false },
      { id: 3, text: "Second", timestamp: 5.0, isSynced: true, isEditing: false },
    ];

    const lrc = toLRC(lyrics);

    expect(lrc).toBe("[00:01.00]First\n[00:05.00]Second\n[00:10.00]Third");
  });

  /**
   * TEST : Tableau vide
   * 
   * OBJECTIF : Vérifier que la fonction gère gracieusement un tableau vide
   * 
   * RÉSULTAT ATTENDU : Chaîne vide
   */
  it("retourne une chaîne vide pour un tableau vide", () => {
    const lyrics: LyricLine[] = [];

    const lrc = toLRC(lyrics);

    expect(lrc).toBe("");
  });

  /**
   * TEST : Aucune ligne synchronisée
   * 
   * OBJECTIF : Vérifier le cas où toutes les lignes sont non-synced
   * 
   * RÉSULTAT ATTENDU : Chaîne vide
   */
  it("retourne une chaîne vide si aucune ligne n'est synchronisée", () => {
    const lyrics: LyricLine[] = [
      { id: 1, text: "Not synced", timestamp: null, isSynced: false, isEditing: false },
      { id: 2, text: "Also not synced", timestamp: null, isSynced: false, isEditing: false },
    ];

    const lrc = toLRC(lyrics);

    expect(lrc).toBe("");
  });

  /**
   * TEST : Formatage des timestamps
   * 
   * OBJECTIF : Vérifier que formatTime() est correctement utilisé pour les timestamps
   * 
   * RÉSULTAT ATTENDU : Format mm:ss.cc avec padding correct
   */
  it("formate correctement les timestamps en mm:ss.cc", () => {
    const lyrics: LyricLine[] = [
      { id: 1, text: "Line at 5s", timestamp: 5, isSynced: true, isEditing: false },
      { id: 2, text: "Line at 1m23.45s", timestamp: 83.45, isSynced: true, isEditing: false },
    ];

    const lrc = toLRC(lyrics);

    expect(lrc).toContain("[00:05.00]");
    expect(lrc).toContain("[01:23.45]");
  });

  /**
   * TEST : Ligne avec timestamp à 0
   * 
   * OBJECTIF : Vérifier que les lignes commençant à 0 seconde sont gérées
   * 
   * RÉSULTAT ATTENDU : [00:00.00]Texte
   */
  it("gère correctement une ligne avec timestamp à 0", () => {
    const lyrics: LyricLine[] = [
      { id: 1, text: "Start at zero", timestamp: 0, isSynced: true, isEditing: false },
    ];

    const lrc = toLRC(lyrics);

    expect(lrc).toBe("[00:00.00]Start at zero");
  });

  /**
   * TEST : Texte avec caractères spéciaux
   * 
   * OBJECTIF : Vérifier que les accents et caractères UTF-8 sont préservés
   * 
   * RÉSULTAT ATTENDU : Le texte est exporté tel quel
   */
  it("préserve les caractères spéciaux et accents dans le texte", () => {
    const lyrics: LyricLine[] = [
      { id: 1, text: "Église, café, naïveté", timestamp: 5.0, isSynced: true, isEditing: false },
    ];

    const lrc = toLRC(lyrics);

    expect(lrc).toBe("[00:05.00]Église, café, naïveté");
  });

  /**
   * TEST : Lignes avec timestamps très proches
   * 
   * OBJECTIF : Vérifier que la précision des centièmes permet de distinguer
   * des lignes rapprochées
   * 
   * RÉSULTAT ATTENDU : Chaque ligne garde son timestamp précis
   */
  it("distingue correctement les lignes avec des timestamps très proches", () => {
    const lyrics: LyricLine[] = [
      { id: 1, text: "First", timestamp: 10.10, isSynced: true, isEditing: false },
      { id: 2, text: "Second", timestamp: 10.15, isSynced: true, isEditing: false },
      { id: 3, text: "Third", timestamp: 10.20, isSynced: true, isEditing: false },
    ];

    const lrc = toLRC(lyrics);

    expect(lrc).toContain("[00:10.10]First");
    expect(lrc).toContain("[00:10.15]Second");
    expect(lrc).toContain("[00:10.20]Third");
  });

  /**
   * TEST : Séparateur de lignes
   * 
   * OBJECTIF : Vérifier que les lignes sont séparées par \n (newline)
   * 
   * RÉSULTAT ATTENDU : Pas d'espaces supplémentaires, juste \n entre chaque ligne
   */
  it("sépare les lignes avec des retours à la ligne \\n", () => {
    const lyrics: LyricLine[] = [
      { id: 1, text: "Line 1", timestamp: 1.0, isSynced: true, isEditing: false },
      { id: 2, text: "Line 2", timestamp: 2.0, isSynced: true, isEditing: false },
    ];

    const lrc = toLRC(lyrics);

    expect(lrc.split("\n")).toHaveLength(2);
    expect(lrc).not.toContain("\n\n"); // Pas de doubles sauts de ligne
  });

  /**
   * TEST : Ligne unique
   * 
   * OBJECTIF : Vérifier qu'une seule ligne fonctionne correctement
   * 
   * RÉSULTAT ATTENDU : Une ligne LRC sans \n final
   */
  it("gère correctement une seule ligne synchronisée", () => {
    const lyrics: LyricLine[] = [
      { id: 1, text: "Only line", timestamp: 5.0, isSynced: true, isEditing: false },
    ];

    const lrc = toLRC(lyrics);

    expect(lrc).toBe("[00:05.00]Only line");
    expect(lrc).not.toContain("\n");
  });

  /**
   * TEST : Ligne avec texte vide
   * 
   * OBJECTIF : Vérifier que les lignes instrumentales (sans texte) sont gérées
   * 
   * RÉSULTAT ATTENDU : [mm:ss.cc] suivi d'une chaîne vide (ligne instrumentale)
   */
  it("gère correctement les lignes avec texte vide (instrumental)", () => {
    const lyrics: LyricLine[] = [
      { id: 1, text: "", timestamp: 10.0, isSynced: true, isEditing: false },
    ];

    const lrc = toLRC(lyrics);

    expect(lrc).toBe("[00:10.00]");
  });
});
