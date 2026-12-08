/**
 * Tests pour le hook useWorkflow
 * 
 * CE QUI EST TESTÉ :
 * - Gestion des 3 étapes du workflow (Upload, Sync, Export)
 * - Validation des conditions de transition entre étapes
 * - Navigation entre étapes (next, previous, goToStep)
 * - Mise à jour des conditions de workflow
 * - Calcul de progression
 * 
 * COMMENT C'EST TESTÉ :
 * - Utilisation de renderHook pour tester le comportement du hook
 * - Tests des fonctions de navigation et de validation
 * - Vérification des conditions de blocage de transition
 * 
 * POURQUOI C'EST TESTÉ :
 * - useWorkflow orchestre le flux de travail principal de l'application
 * - Les transitions conditionnelles doivent être correctement validées
 * - Il faut empêcher les utilisateurs de sauter des étapes requises
 * 
 * RÉSULTATS ATTENDUS :
 * - Step 1 est toujours accessible
 * - Step 2 nécessite audio ET lyrics chargés
 * - Step 3 nécessite au moins une ligne synchronisée
 * - La navigation respecte ces contraintes
 */

import { renderHook, act } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useWorkflow } from "@/hooks/useWorkflow";

describe("useWorkflow", () => {
  /**
   * TEST : État initial du workflow
   * 
   * OBJECTIF : Vérifier que le workflow démarre à l'étape 1 avec les bonnes conditions
   * 
   * RÉSULTAT ATTENDU : 
   * - currentStep = 1
   * - Toutes les conditions sont false
   * - On ne peut pas aller aux étapes 2 et 3
   */
  it("initialise à l'étape 1 avec toutes les conditions à false", () => {
    const { result } = renderHook(() => useWorkflow());

    expect(result.current.currentStep).toBe(1);
    expect(result.current.workflowState.canGoToStep2).toBe(false);
    expect(result.current.workflowState.canGoToStep3).toBe(false);
    expect(result.current.isFirstStep).toBe(true);
    expect(result.current.isLastStep).toBe(false);
    expect(result.current.progress).toBe(0);
  });

  /**
   * TEST : Initialisation avec une étape personnalisée
   * 
   * OBJECTIF : Vérifier qu'on peut démarrer à une autre étape (utile pour les tests)
   * 
   * RÉSULTAT ATTENDU : currentStep doit être l'étape passée en paramètre
   */
  it("peut démarrer à une étape spécifique", () => {
    const { result } = renderHook(() => useWorkflow(2));

    expect(result.current.currentStep).toBe(2);
  });

  /**
   * TEST : Condition pour accéder à l'étape 2
   * 
   * OBJECTIF : Vérifier que l'étape 2 n'est accessible que si audio ET lyrics sont chargés
   * 
   * ÉTAPES :
   * 1. Vérifier qu'on ne peut pas aller à l'étape 2 initialement
   * 2. Charger seulement l'audio → toujours bloqué
   * 3. Charger aussi les lyrics → débloqué
   * 
   * RÉSULTAT ATTENDU : canGoToStep(2) = true seulement si les 2 conditions sont vraies
   */
  it("débloque l'étape 2 quand audio ET lyrics sont chargés", () => {
    const { result } = renderHook(() => useWorkflow());

    // Initialement bloqué
    expect(result.current.canGoToStep(2)).toBe(false);

    // Charger seulement l'audio : toujours bloqué
    act(() => {
      result.current.updateConditions({ isAudioLoaded: true });
    });

    expect(result.current.canGoToStep(2)).toBe(false);

    // Charger aussi les lyrics : débloqué
    act(() => {
      result.current.updateConditions({ isLyricsLoaded: true });
    });

    expect(result.current.canGoToStep(2)).toBe(true);
    expect(result.current.workflowState.canGoToStep2).toBe(true);
  });

  /**
   * TEST : Condition pour accéder à l'étape 3
   * 
   * OBJECTIF : Vérifier que l'étape 3 nécessite audio + lyrics + au moins 1 ligne synced
   * 
   * RÉSULTAT ATTENDU : canGoToStep(3) = true seulement si les 3 conditions sont vraies
   */
  it("débloque l'étape 3 quand audio, lyrics et au moins une ligne sont synchronisés", () => {
    const { result } = renderHook(() => useWorkflow());

    // Initialement bloqué
    expect(result.current.canGoToStep(3)).toBe(false);

    // Charger audio et lyrics : toujours bloqué (pas de ligne synced)
    act(() => {
      result.current.updateConditions({
        isAudioLoaded: true,
        isLyricsLoaded: true,
      });
    });

    expect(result.current.canGoToStep(3)).toBe(false);

    // Ajouter une ligne synchronisée : débloqué
    act(() => {
      result.current.updateConditions({ hasSyncedLines: true });
    });

    expect(result.current.canGoToStep(3)).toBe(true);
    expect(result.current.workflowState.canGoToStep3).toBe(true);
  });

  /**
   * TEST : L'étape 1 est toujours accessible
   * 
   * OBJECTIF : Vérifier qu'on peut toujours revenir à l'étape d'upload
   * 
   * POURQUOI : L'utilisateur doit pouvoir modifier l'audio ou les lyrics à tout moment
   * 
   * RÉSULTAT ATTENDU : canGoToStep(1) doit toujours retourner true
   */
  it("permet toujours de revenir à l'étape 1", () => {
    const { result } = renderHook(() => useWorkflow(3));

    // Même depuis l'étape 3, on peut retourner à l'étape 1
    expect(result.current.canGoToStep(1)).toBe(true);
  });

  /**
   * TEST : Navigation vers l'étape suivante
   * 
   * OBJECTIF : Vérifier que goToNextStep() avance d'une étape si les conditions sont remplies
   * 
   * ÉTAPES :
   * 1. Être à l'étape 1
   * 2. Essayer d'avancer sans remplir les conditions → reste à l'étape 1
   * 3. Remplir les conditions → passe à l'étape 2
   * 
   * RÉSULTAT ATTENDU : currentStep doit s'incrémenter seulement si les conditions sont OK
   */
  it("avance vers l'étape suivante avec goToNextStep() si les conditions sont remplies", () => {
    const { result } = renderHook(() => useWorkflow());

    // Essayer d'avancer sans conditions : reste à l'étape 1
    act(() => {
      result.current.goToNextStep();
    });

    expect(result.current.currentStep).toBe(1);

    // Remplir les conditions pour l'étape 2
    act(() => {
      result.current.updateConditions({
        isAudioLoaded: true,
        isLyricsLoaded: true,
      });
    });

    // Maintenant on peut avancer
    act(() => {
      result.current.goToNextStep();
    });

    expect(result.current.currentStep).toBe(2);
  });

  /**
   * TEST : Navigation vers l'étape précédente
   * 
   * OBJECTIF : Vérifier que goToPreviousStep() recule d'une étape (toujours autorisé)
   * 
   * RÉSULTAT ATTENDU : currentStep doit décrémenter
   */
  it("recule vers l'étape précédente avec goToPreviousStep()", () => {
    const { result } = renderHook(() => useWorkflow(2));

    act(() => {
      result.current.goToPreviousStep();
    });

    expect(result.current.currentStep).toBe(1);
  });

  /**
   * TEST : Ne peut pas reculer en dessous de l'étape 1
   * 
   * OBJECTIF : Vérifier que goToPreviousStep() ne fait rien si on est déjà à l'étape 1
   * 
   * RÉSULTAT ATTENDU : currentStep reste à 1
   */
  it("ne recule pas en dessous de l'étape 1", () => {
    const { result } = renderHook(() => useWorkflow(1));

    act(() => {
      result.current.goToPreviousStep();
    });

    expect(result.current.currentStep).toBe(1);
  });

  /**
   * TEST : Ne peut pas avancer au-delà de l'étape 3
   * 
   * OBJECTIF : Vérifier que goToNextStep() ne fait rien si on est déjà à la dernière étape
   * 
   * RÉSULTAT ATTENDU : currentStep reste à 3
   */
  it("n'avance pas au-delà de l'étape 3", () => {
    const { result } = renderHook(() => useWorkflow(3));

    act(() => {
      result.current.goToNextStep();
    });

    expect(result.current.currentStep).toBe(3);
    expect(result.current.isLastStep).toBe(true);
  });

  /**
   * TEST : Navigation directe vers une étape spécifique
   * 
   * OBJECTIF : Vérifier que goToStep() permet d'aller directement à une étape
   * si les conditions sont remplies
   * 
   * RÉSULTAT ATTENDU : 
   * - Ne peut pas sauter à l'étape 3 sans conditions
   * - Peut sauter directement si les conditions sont OK
   */
  it("navigue directement vers une étape avec goToStep() si autorisé", () => {
    const { result } = renderHook(() => useWorkflow());

    // Essayer d'aller directement à l'étape 3 sans conditions : reste à l'étape 1
    act(() => {
      result.current.goToStep(3);
    });

    expect(result.current.currentStep).toBe(1);

    // Remplir toutes les conditions
    act(() => {
      result.current.updateConditions({
        isAudioLoaded: true,
        isLyricsLoaded: true,
        hasSyncedLines: true,
      });
    });

    // Maintenant on peut sauter directement à l'étape 3
    act(() => {
      result.current.goToStep(3);
    });

    expect(result.current.currentStep).toBe(3);
  });

  /**
   * TEST : Mise à jour partielle des conditions
   * 
   * OBJECTIF : Vérifier que updateConditions() permet de mettre à jour
   * une ou plusieurs conditions sans affecter les autres
   * 
   * RÉSULTAT ATTENDU : Les conditions spécifiées sont mises à jour, les autres restent inchangées
   */
  it("met à jour partiellement les conditions avec updateConditions()", () => {
    const { result } = renderHook(() => useWorkflow());

    // Mettre à jour seulement isAudioLoaded
    act(() => {
      result.current.updateConditions({ isAudioLoaded: true });
    });

    expect(result.current.canGoToStep(2)).toBe(false); // lyrics pas encore chargées

    // Mettre à jour seulement isLyricsLoaded
    act(() => {
      result.current.updateConditions({ isLyricsLoaded: true });
    });

    expect(result.current.canGoToStep(2)).toBe(true); // Maintenant les deux sont true
  });

  /**
   * TEST : Calcul de la progression
   * 
   * OBJECTIF : Vérifier que la propriété progress reflète l'avancement (0%, 50%, 100%)
   * 
   * RÉSULTAT ATTENDU :
   * - Étape 1 → 0%
   * - Étape 2 → 50%
   * - Étape 3 → 100%
   * 
   * NOTE : Le hook useWorkflow calcule progress basé sur currentStep au moment du render.
   * Après avoir appelé goToStep, il faut attendre le prochain render pour voir le changement.
   */
  it("calcule correctement le pourcentage de progression", () => {
    const { result } = renderHook(() => useWorkflow(1));

    expect(result.current.progress).toBe(0);

    // Passer à l'étape 2
    act(() => {
      result.current.updateConditions({
        isAudioLoaded: true,
        isLyricsLoaded: true,
      });
    });
    
    act(() => {
      result.current.goToStep(2);
    });

    // Maintenant progress devrait être 50
    expect(result.current.progress).toBe(50);
    expect(result.current.currentStep).toBe(2);

    // Passer à l'étape 3
    act(() => {
      result.current.updateConditions({ hasSyncedLines: true });
    });
    
    act(() => {
      result.current.goToStep(3);
    });

    expect(result.current.progress).toBe(100);
    expect(result.current.currentStep).toBe(3);
  });

  /**
   * TEST : Indicateurs isFirstStep et isLastStep
   * 
   * OBJECTIF : Vérifier que les flags isFirstStep et isLastStep sont corrects
   * 
   * RÉSULTAT ATTENDU :
   * - Étape 1 : isFirstStep=true, isLastStep=false
   * - Étape 2 : isFirstStep=false, isLastStep=false
   * - Étape 3 : isFirstStep=false, isLastStep=true
   */
  it("met à jour correctement les flags isFirstStep et isLastStep", () => {
    const { result } = renderHook(() => useWorkflow(1));

    // Étape 1
    expect(result.current.isFirstStep).toBe(true);
    expect(result.current.isLastStep).toBe(false);

    // Aller à l'étape 2
    act(() => {
      result.current.updateConditions({
        isAudioLoaded: true,
        isLyricsLoaded: true,
      });
    });
    
    act(() => {
      result.current.goToStep(2);
    });

    expect(result.current.currentStep).toBe(2);
    expect(result.current.isFirstStep).toBe(false);
    expect(result.current.isLastStep).toBe(false);

    // Aller à l'étape 3
    act(() => {
      result.current.updateConditions({ hasSyncedLines: true });
    });
    
    act(() => {
      result.current.goToStep(3);
    });

    expect(result.current.currentStep).toBe(3);
    expect(result.current.isFirstStep).toBe(false);
    expect(result.current.isLastStep).toBe(true);
  });

  /**
   * TEST : État du workflow (workflowState)
   * 
   * OBJECTIF : Vérifier que workflowState est calculé correctement et reflète
   * l'état actuel et les possibilités de navigation
   * 
   * RÉSULTAT ATTENDU : workflowState contient currentStep, canGoToStep2, canGoToStep3
   */
  it("calcule correctement l'état du workflow (workflowState)", () => {
    const { result } = renderHook(() => useWorkflow());

    expect(result.current.workflowState).toMatchObject({
      currentStep: 1,
      canGoToStep2: false,
      canGoToStep3: false,
    });

    act(() => {
      result.current.updateConditions({
        isAudioLoaded: true,
        isLyricsLoaded: true,
        hasSyncedLines: true,
      });
    });

    expect(result.current.workflowState).toMatchObject({
      currentStep: 1,
      canGoToStep2: true,
      canGoToStep3: true,
    });
  });
});
