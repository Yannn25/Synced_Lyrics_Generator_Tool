/**
 * Tests pour le hook useSyncEngine
 * 
 * CE QUI EST TESTÉ :
 * - Gestion générique des items synchronisables (SyncableItem)
 * - Sélection d'items
 * - Synchronisation avec timestamp
 * - Suppression de timestamps
 * - Avancement automatique vers l'item non synchronisé suivant
 * - Calcul des statistiques de synchronisation
 * - Chargement et effacement d'items
 * 
 * COMMENT C'EST TESTÉ :
 * - Création d'items de test respectant l'interface SyncableItem
 * - Test de toutes les méthodes du hook
 * - Vérification de l'état après chaque opération
 * 
 * POURQUOI C'EST TESTÉ :
 * - useSyncEngine est le moteur générique utilisé par useLyrics et useChords
 * - C'est une abstraction critique qui évite la duplication de code
 * - Il doit gérer correctement la logique de synchronisation
 * 
 * RÉSULTATS ATTENDUS :
 * - Les items sont correctement synchronisés avec leurs timestamps
 * - La sélection automatique fonctionne (avancement vers le prochain non-synced)
 * - Les statistiques reflètent l'état de synchronisation
 */

import { renderHook, act } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useSyncEngine } from "@/hooks/useSyncEngine";
import { SyncableItem } from "@/types";

// Type de test basé sur SyncableItem
interface TestItem extends SyncableItem {
  id: number;
  text: string;
  timestamp: number | null;
  isSynced: boolean;
}

describe("useSyncEngine", () => {
  /**
   * TEST : Initialisation avec des items
   * 
   * OBJECTIF : Vérifier que le hook peut être initialisé avec un tableau d'items
   * 
   * RÉSULTAT ATTENDU : Les items sont chargés, selectedId est null par défaut
   */
  it("initialise avec des items fournis", () => {
    const initialItems: TestItem[] = [
      { id: 1, text: "Line 1", timestamp: null, isSynced: false },
      { id: 2, text: "Line 2", timestamp: null, isSynced: false },
    ];

    const { result } = renderHook(() => useSyncEngine({ initialItems }));

    expect(result.current.items).toHaveLength(2);
    expect(result.current.items[0].text).toBe("Line 1");
    expect(result.current.selectedId).toBeNull();
  });

  /**
   * TEST : Initialisation sans items
   * 
   * OBJECTIF : Vérifier que le hook fonctionne avec un tableau vide par défaut
   * 
   * RÉSULTAT ATTENDU : items = [], selectedId = null
   */
  it("initialise avec un tableau vide par défaut", () => {
    const { result } = renderHook(() => useSyncEngine<TestItem>());

    expect(result.current.items).toEqual([]);
    expect(result.current.selectedId).toBeNull();
  });

  /**
   * TEST : Sélection d'un item
   * 
   * OBJECTIF : Vérifier que selectItem() met à jour selectedId
   * 
   * RÉSULTAT ATTENDU : selectedId doit correspondre à l'ID passé
   */
  it("sélectionne un item avec selectItem()", () => {
    const initialItems: TestItem[] = [
      { id: 1, text: "Line 1", timestamp: null, isSynced: false },
      { id: 2, text: "Line 2", timestamp: null, isSynced: false },
    ];

    const { result } = renderHook(() => useSyncEngine({ initialItems }));

    act(() => {
      result.current.selectItem(2);
    });

    expect(result.current.selectedId).toBe(2);
  });

  /**
   * TEST : Synchronisation d'un item
   * 
   * OBJECTIF : Vérifier que syncItem() ajoute un timestamp et marque l'item comme synced
   * 
   * RÉSULTAT ATTENDU :
   * - timestamp doit être défini
   * - isSynced doit passer à true
   * - Les autres items ne sont pas affectés
   */
  it("synchronise un item avec un timestamp via syncItem()", () => {
    const initialItems: TestItem[] = [
      { id: 1, text: "Line 1", timestamp: null, isSynced: false },
      { id: 2, text: "Line 2", timestamp: null, isSynced: false },
    ];

    const { result } = renderHook(() => useSyncEngine({ initialItems }));

    act(() => {
      result.current.syncItem(1, 5.25);
    });

    const syncedItem = result.current.items.find((item) => item.id === 1);
    expect(syncedItem?.timestamp).toBe(5.25);
    expect(syncedItem?.isSynced).toBe(true);

    // L'autre item n'est pas affecté
    const otherItem = result.current.items.find((item) => item.id === 2);
    expect(otherItem?.isSynced).toBe(false);
  });

  /**
   * TEST : Suppression d'un timestamp
   * 
   * OBJECTIF : Vérifier que clearTimestamp() réinitialise le timestamp et le flag isSynced
   * 
   * POURQUOI : L'utilisateur doit pouvoir corriger une synchronisation erronée
   * 
   * RÉSULTAT ATTENDU : timestamp = null, isSynced = false
   */
  it("efface le timestamp d'un item avec clearTimestamp()", () => {
    const initialItems: TestItem[] = [
      { id: 1, text: "Line 1", timestamp: 10.5, isSynced: true },
    ];

    const { result } = renderHook(() => useSyncEngine({ initialItems }));

    act(() => {
      result.current.clearTimestamp(1);
    });

    const item = result.current.items[0];
    expect(item.timestamp).toBeNull();
    expect(item.isSynced).toBe(false);
  });

  /**
   * TEST : Mise à jour manuelle du timestamp
   * 
   * OBJECTIF : Vérifier que updateTimestamp() permet de définir un timestamp manuellement
   * 
   * RÉSULTAT ATTENDU : Le timestamp est mis à jour, isSynced reflète l'état
   */
  it("met à jour manuellement le timestamp avec updateTimestamp()", () => {
    const initialItems: TestItem[] = [
      { id: 1, text: "Line 1", timestamp: null, isSynced: false },
    ];

    const { result } = renderHook(() => useSyncEngine({ initialItems }));

    // Définir un timestamp
    act(() => {
      result.current.updateTimestamp(1, 15.75);
    });

    let item = result.current.items[0];
    expect(item.timestamp).toBe(15.75);
    expect(item.isSynced).toBe(true);

    // Réinitialiser à null
    act(() => {
      result.current.updateTimestamp(1, null);
    });

    item = result.current.items[0];
    expect(item.timestamp).toBeNull();
    expect(item.isSynced).toBe(false);
  });

  /**
   * TEST : Trouver le prochain item non synchronisé
   * 
   * OBJECTIF : Vérifier que getNextUnsynced() retourne l'ID du premier item non synced
   * 
   * RÉSULTAT ATTENDU : L'ID du premier item avec isSynced=false
   */
  it("trouve le prochain item non synchronisé avec getNextUnsynced()", () => {
    const initialItems: TestItem[] = [
      { id: 1, text: "Line 1", timestamp: 5, isSynced: true },
      { id: 2, text: "Line 2", timestamp: null, isSynced: false },
      { id: 3, text: "Line 3", timestamp: null, isSynced: false },
    ];

    const { result } = renderHook(() => useSyncEngine({ initialItems }));

    const nextId = result.current.getNextUnsynced();
    expect(nextId).toBe(2); // Le premier non-synced
  });

  /**
   * TEST : Aucun item non synchronisé
   * 
   * OBJECTIF : Vérifier que getNextUnsynced() retourne null si tous les items sont synced
   * 
   * RÉSULTAT ATTENDU : null
   */
  it("retourne null si tous les items sont synchronisés", () => {
    const initialItems: TestItem[] = [
      { id: 1, text: "Line 1", timestamp: 5, isSynced: true },
      { id: 2, text: "Line 2", timestamp: 10, isSynced: true },
    ];

    const { result } = renderHook(() => useSyncEngine({ initialItems }));

    const nextId = result.current.getNextUnsynced();
    expect(nextId).toBeNull();
  });

  /**
   * TEST : Synchroniser et avancer automatiquement
   * 
   * OBJECTIF : Vérifier que syncAndAdvance() synchronise un item et sélectionne
   * automatiquement le prochain item non-synced
   * 
   * POURQUOI : C'est un pattern d'UX crucial pour accélérer le workflow
   * 
   * RÉSULTAT ATTENDU :
   * - L'item spécifié est synced
   * - selectedId pointe vers le prochain item non-synced
   */
  it("synchronise et avance automatiquement avec syncAndAdvance()", () => {
    const initialItems: TestItem[] = [
      { id: 1, text: "Line 1", timestamp: null, isSynced: false },
      { id: 2, text: "Line 2", timestamp: null, isSynced: false },
      { id: 3, text: "Line 3", timestamp: null, isSynced: false },
    ];

    const { result } = renderHook(() => useSyncEngine({ initialItems }));

    act(() => {
      result.current.syncAndAdvance(1, 5.0);
    });

    // Line 1 est synced
    const line1 = result.current.items.find((item) => item.id === 1);
    expect(line1?.isSynced).toBe(true);
    expect(line1?.timestamp).toBe(5.0);

    // La sélection a avancé vers Line 2
    expect(result.current.selectedId).toBe(2);
  });

  /**
   * TEST : Avancement quand il n'y a plus d'item non-synced
   * 
   * OBJECTIF : Vérifier que syncAndAdvance() met selectedId à null quand tous les items
   * sont synchronisés
   * 
   * RÉSULTAT ATTENDU : selectedId = null
   */
  it("met selectedId à null après synchronisation du dernier item", () => {
    const initialItems: TestItem[] = [
      { id: 1, text: "Line 1", timestamp: 5, isSynced: true },
      { id: 2, text: "Line 2", timestamp: null, isSynced: false },
    ];

    const { result } = renderHook(() => useSyncEngine({ initialItems }));

    act(() => {
      result.current.syncAndAdvance(2, 10.0);
    });

    // Tous les items sont synced, selectedId devrait être null
    expect(result.current.selectedId).toBeNull();
  });

  /**
   * TEST : Chargement de nouveaux items
   * 
   * OBJECTIF : Vérifier que loadItems() remplace les items existants
   * 
   * RÉSULTAT ATTENDU : Les anciens items sont remplacés, selectedId est réinitialisé
   */
  it("charge de nouveaux items avec loadItems()", () => {
    const { result } = renderHook(() => useSyncEngine<TestItem>());

    const newItems: TestItem[] = [
      { id: 10, text: "New Line 1", timestamp: null, isSynced: false },
      { id: 20, text: "New Line 2", timestamp: null, isSynced: false },
    ];

    act(() => {
      result.current.loadItems(newItems);
    });

    expect(result.current.items).toHaveLength(2);
    expect(result.current.items[0].id).toBe(10);
    expect(result.current.selectedId).toBeNull();
  });

  /**
   * TEST : Effacement de tous les items
   * 
   * OBJECTIF : Vérifier que clearAll() vide le tableau d'items et réinitialise la sélection
   * 
   * RÉSULTAT ATTENDU : items = [], selectedId = null
   */
  it("efface tous les items avec clearAll()", () => {
    const initialItems: TestItem[] = [
      { id: 1, text: "Line 1", timestamp: 5, isSynced: true },
      { id: 2, text: "Line 2", timestamp: 10, isSynced: true },
    ];

    const { result } = renderHook(() => useSyncEngine({ initialItems }));

    act(() => {
      result.current.clearAll();
    });

    expect(result.current.items).toEqual([]);
    expect(result.current.selectedId).toBeNull();
  });

  /**
   * TEST : Statistiques de synchronisation
   * 
   * OBJECTIF : Vérifier que getSyncStats() calcule correctement les stats
   * 
   * RÉSULTAT ATTENDU :
   * - total = nombre total d'items
   * - synced = nombre d'items synchronisés
   * - percentage = pourcentage arrondi
   */
  it("calcule les statistiques de synchronisation avec getSyncStats()", () => {
    const initialItems: TestItem[] = [
      { id: 1, text: "Line 1", timestamp: 5, isSynced: true },
      { id: 2, text: "Line 2", timestamp: null, isSynced: false },
      { id: 3, text: "Line 3", timestamp: 10, isSynced: true },
      { id: 4, text: "Line 4", timestamp: null, isSynced: false },
    ];

    const { result } = renderHook(() => useSyncEngine({ initialItems }));

    const stats = result.current.getSyncStats();

    expect(stats.total).toBe(4);
    expect(stats.synced).toBe(2);
    expect(stats.percentage).toBe(50); // 2/4 = 50%
  });

  /**
   * TEST : Statistiques avec tableau vide
   * 
   * OBJECTIF : Vérifier que getSyncStats() gère le cas d'un tableau vide sans erreur
   * 
   * RÉSULTAT ATTENDU : total=0, synced=0, percentage=0
   */
  it("retourne des stats à 0 pour un tableau vide", () => {
    const { result } = renderHook(() => useSyncEngine<TestItem>());

    const stats = result.current.getSyncStats();

    expect(stats.total).toBe(0);
    expect(stats.synced).toBe(0);
    expect(stats.percentage).toBe(0);
  });

  /**
   * TEST : Arrondi du pourcentage
   * 
   * OBJECTIF : Vérifier que le pourcentage est arrondi correctement
   * 
   * RÉSULTAT ATTENDU : Math.round() est appliqué (ex: 66.666... → 67)
   */
  it("arrondit le pourcentage de synchronisation", () => {
    const initialItems: TestItem[] = [
      { id: 1, text: "Line 1", timestamp: 5, isSynced: true },
      { id: 2, text: "Line 2", timestamp: 10, isSynced: true },
      { id: 3, text: "Line 3", timestamp: null, isSynced: false },
    ];

    const { result } = renderHook(() => useSyncEngine({ initialItems }));

    const stats = result.current.getSyncStats();

    // 2/3 = 66.666... → doit être arrondi à 67
    expect(stats.percentage).toBe(67);
  });

  /**
   * TEST : Mise à jour directe des items avec setItems
   * 
   * OBJECTIF : Vérifier que setItems() permet de modifier les items directement
   * 
   * POURQUOI : Utile pour des cas avancés où on a besoin de modifier plusieurs items
   * 
   * RÉSULTAT ATTENDU : Les items sont remplacés par le nouveau tableau
   */
  it("permet la mise à jour directe des items avec setItems()", () => {
    const { result } = renderHook(() => useSyncEngine<TestItem>());

    const newItems: TestItem[] = [
      { id: 1, text: "Direct", timestamp: null, isSynced: false },
    ];

    act(() => {
      result.current.setItems(newItems);
    });

    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].text).toBe("Direct");
  });
});
