/**
 * Tests pour jsonSerializer
 * 
 * CE QUI EST TESTÉ :
 * - Conversion d'un tableau de LyricLine en JSON structuré
 * - Filtrage des lignes synchronisées uniquement
 * - Tri par timestamp
 * - Format de sortie : [{ time: number, text: string }]
 * - Indentation JSON (2 espaces)
 * 
 * COMMENT C'EST TESTÉ :
 * - Tests unitaires avec parsing du JSON généré
 * - Vérification de la structure des objets
 * - Validation du format de sortie
 * 
 * POURQUOI C'EST TESTÉ :
 * - toJSON() est utilisé pour l'export au format JSON standard
 * - Le JSON doit être valide et bien formaté
 * - La structure doit être cohérente pour être utilisable par d'autres applications
 * 
 * RÉSULTATS ATTENDUS :
 * - JSON valide avec indentation à 2 espaces
 * - Structure : [{ time: number, text: string }]
 * - Seules les lignes synchronisées sont exportées
 * - Lignes triées par timestamp
 */

import { describe, expect, it } from "vitest";
import { toJSON } from "@/utils/jsonSerializer";
import { LyricLine } from "@/types";

describe("toJSON", () => {
  /**
   * TEST : Conversion basique en JSON
   * 
   * OBJECTIF : Vérifier que des lignes synchronisées sont converties
   * en JSON avec la structure attendue
   * 
   * RÉSULTAT ATTENDU : JSON parsable avec structure [{ time, text }]
   */
  it("convertit correctement des lignes synchronisées en JSON", () => {
    const lyrics: LyricLine[] = [
      { id: 1, text: "Amazing Grace", timestamp: 0.5, isSynced: true, isEditing: false },
      { id: 2, text: "How sweet the sound", timestamp: 3.2, isSynced: true, isEditing: false },
    ];

    const json = toJSON(lyrics);
    const parsed = JSON.parse(json);

    expect(parsed).toHaveLength(2);
    expect(parsed[0]).toEqual({ time: 0.5, text: "Amazing Grace" });
    expect(parsed[1]).toEqual({ time: 3.2, text: "How sweet the sound" });
  });

  /**
   * TEST : Structure des objets
   * 
   * OBJECTIF : Vérifier que chaque objet a exactement les propriétés 'time' et 'text'
   * 
   * POURQUOI : Éviter l'export de propriétés inutiles (id, isSynced, isEditing)
   * 
   * RÉSULTAT ATTENDU : Seulement { time, text } dans chaque objet
   */
  it("exporte uniquement les propriétés time et text", () => {
    const lyrics: LyricLine[] = [
      { id: 123, text: "Test line", timestamp: 5.0, isSynced: true, isEditing: false },
    ];

    const json = toJSON(lyrics);
    const parsed = JSON.parse(json);

    expect(Object.keys(parsed[0])).toEqual(["time", "text"]);
    expect(parsed[0]).not.toHaveProperty("id");
    expect(parsed[0]).not.toHaveProperty("isSynced");
    expect(parsed[0]).not.toHaveProperty("isEditing");
  });

  /**
   * TEST : Filtrage des lignes non-synchronisées
   * 
   * OBJECTIF : Vérifier que seules les lignes avec isSynced=true et timestamp != null
   * sont exportées
   * 
   * RÉSULTAT ATTENDU : Les lignes non-synced sont exclues du JSON
   */
  it("filtre et ignore les lignes non synchronisées", () => {
    const lyrics: LyricLine[] = [
      { id: 1, text: "Synced", timestamp: 1.0, isSynced: true, isEditing: false },
      { id: 2, text: "Not synced", timestamp: null, isSynced: false, isEditing: false },
      { id: 3, text: "Also synced", timestamp: 5.0, isSynced: true, isEditing: false },
    ];

    const json = toJSON(lyrics);
    const parsed = JSON.parse(json);

    expect(parsed).toHaveLength(2);
    expect(parsed.map((item: any) => item.text)).toEqual(["Synced", "Also synced"]);
  });

  /**
   * TEST : Tri par timestamp
   * 
   * OBJECTIF : Vérifier que les lignes sont triées par timestamp croissant
   * 
   * RÉSULTAT ATTENDU : Les objets sont ordonnés chronologiquement dans le JSON
   */
  it("trie les lignes par timestamp croissant", () => {
    const lyrics: LyricLine[] = [
      { id: 1, text: "Third", timestamp: 10.0, isSynced: true, isEditing: false },
      { id: 2, text: "First", timestamp: 1.0, isSynced: true, isEditing: false },
      { id: 3, text: "Second", timestamp: 5.0, isSynced: true, isEditing: false },
    ];

    const json = toJSON(lyrics);
    const parsed = JSON.parse(json);

    expect(parsed[0].text).toBe("First");
    expect(parsed[1].text).toBe("Second");
    expect(parsed[2].text).toBe("Third");
  });

  /**
   * TEST : Indentation du JSON
   * 
   * OBJECTIF : Vérifier que le JSON est formaté avec 2 espaces d'indentation
   * 
   * POURQUOI : Rendre le fichier JSON lisible pour les humains
   * 
   * RÉSULTAT ATTENDU : JSON.stringify avec null, 2 (pretty-print)
   */
  it("formate le JSON avec une indentation de 2 espaces", () => {
    const lyrics: LyricLine[] = [
      { id: 1, text: "Line", timestamp: 1.0, isSynced: true, isEditing: false },
    ];

    const json = toJSON(lyrics);

    // Vérifier que le JSON contient des indentations
    expect(json).toContain("  {"); // 2 espaces pour l'objet
    expect(json).toContain('    "time"'); // 4 espaces pour les propriétés
  });

  /**
   * TEST : Tableau vide
   * 
   * OBJECTIF : Vérifier que la fonction gère un tableau vide
   * 
   * RÉSULTAT ATTENDU : JSON d'un tableau vide : "[]"
   */
  it("retourne un tableau JSON vide pour un tableau vide", () => {
    const lyrics: LyricLine[] = [];

    const json = toJSON(lyrics);
    const parsed = JSON.parse(json);

    expect(parsed).toEqual([]);
  });

  /**
   * TEST : Aucune ligne synchronisée
   * 
   * OBJECTIF : Vérifier le cas où toutes les lignes sont non-synced
   * 
   * RÉSULTAT ATTENDU : JSON d'un tableau vide
   */
  it("retourne un tableau JSON vide si aucune ligne n'est synchronisée", () => {
    const lyrics: LyricLine[] = [
      { id: 1, text: "Not synced", timestamp: null, isSynced: false, isEditing: false },
      { id: 2, text: "Also not", timestamp: null, isSynced: false, isEditing: false },
    ];

    const json = toJSON(lyrics);
    const parsed = JSON.parse(json);

    expect(parsed).toEqual([]);
  });

  /**
   * TEST : Préservation de la précision des timestamps
   * 
   * OBJECTIF : Vérifier que les timestamps avec décimales sont préservés
   * 
   * RÉSULTAT ATTENDU : Les nombres flottants sont conservés tels quels
   */
  it("préserve la précision des timestamps décimaux", () => {
    const lyrics: LyricLine[] = [
      { id: 1, text: "Line 1", timestamp: 1.123, isSynced: true, isEditing: false },
      { id: 2, text: "Line 2", timestamp: 5.456789, isSynced: true, isEditing: false },
    ];

    const json = toJSON(lyrics);
    const parsed = JSON.parse(json);

    expect(parsed[0].time).toBe(1.123);
    expect(parsed[1].time).toBe(5.456789);
  });

  /**
   * TEST : Timestamp à 0
   * 
   * OBJECTIF : Vérifier que les lignes avec timestamp=0 sont correctement exportées
   * 
   * RÉSULTAT ATTENDU : { time: 0, text: "..." }
   */
  it("gère correctement un timestamp à 0", () => {
    const lyrics: LyricLine[] = [
      { id: 1, text: "Start", timestamp: 0, isSynced: true, isEditing: false },
    ];

    const json = toJSON(lyrics);
    const parsed = JSON.parse(json);

    expect(parsed[0].time).toBe(0);
  });

  /**
   * TEST : Caractères spéciaux dans le texte
   * 
   * OBJECTIF : Vérifier que les caractères UTF-8 et spéciaux sont correctement échappés
   * 
   * RÉSULTAT ATTENDU : JSON valide avec les caractères préservés
   */
  it("échappe correctement les caractères spéciaux dans le texte", () => {
    const lyrics: LyricLine[] = [
      { id: 1, text: 'Text with "quotes" and \n newlines', timestamp: 1.0, isSynced: true, isEditing: false },
      { id: 2, text: "Accents: éàù, émojis: 🎵", timestamp: 2.0, isSynced: true, isEditing: false },
    ];

    const json = toJSON(lyrics);
    const parsed = JSON.parse(json);

    expect(parsed[0].text).toBe('Text with "quotes" and \n newlines');
    expect(parsed[1].text).toBe("Accents: éàù, émojis: 🎵");
  });

  /**
   * TEST : Texte vide
   * 
   * OBJECTIF : Vérifier que les lignes avec texte vide (instrumental) sont exportées
   * 
   * RÉSULTAT ATTENDU : { time: X, text: "" }
   */
  it("gère correctement les lignes avec texte vide", () => {
    const lyrics: LyricLine[] = [
      { id: 1, text: "", timestamp: 10.0, isSynced: true, isEditing: false },
    ];

    const json = toJSON(lyrics);
    const parsed = JSON.parse(json);

    expect(parsed[0].text).toBe("");
  });

  /**
   * TEST : Validité du JSON produit
   * 
   * OBJECTIF : Vérifier que le JSON produit est toujours parsable
   * 
   * RÉSULTAT ATTENDU : JSON.parse ne lève pas d'erreur
   */
  it("produit toujours un JSON valide", () => {
    const lyrics: LyricLine[] = [
      { id: 1, text: "Line 1", timestamp: 1.0, isSynced: true, isEditing: false },
      { id: 2, text: "Line 2", timestamp: 2.0, isSynced: true, isEditing: false },
    ];

    const json = toJSON(lyrics);

    expect(() => JSON.parse(json)).not.toThrow();
  });

  /**
   * TEST : Ordre des propriétés
   * 
   * OBJECTIF : Vérifier que l'ordre des propriétés est cohérent (time, puis text)
   * 
   * POURQUOI : Améliore la lisibilité du JSON généré
   * 
   * RÉSULTAT ATTENDU : "time" apparaît avant "text" dans le JSON
   */
  it("maintient l'ordre des propriétés (time avant text)", () => {
    const lyrics: LyricLine[] = [
      { id: 1, text: "Test", timestamp: 5.0, isSynced: true, isEditing: false },
    ];

    const json = toJSON(lyrics);

    // Vérifier que "time" apparaît avant "text" dans la chaîne JSON
    const timeIndex = json.indexOf('"time"');
    const textIndex = json.indexOf('"text"');
    expect(timeIndex).toBeLessThan(textIndex);
  });
});
