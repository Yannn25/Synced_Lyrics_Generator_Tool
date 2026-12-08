/**
 * Tests pour le hook useAudio
 * 
 * CE QUI EST TESTÉ :
 * - Chargement d'un fichier audio et extraction du nom de base
 * - Lecture et pause de l'audio
 * - Toggle play/pause
 * - Récupération du timestamp actuel (critique pour la synchronisation)
 * - Seek (navigation dans l'audio)
 * - Gestion des événements de l'élément audio HTML5
 * 
 * COMMENT C'EST TESTÉ :
 * - Utilisation de renderHook de @testing-library/react pour tester les hooks
 * - Simulation des événements audio (loadedmetadata, timeupdate, ended, error)
 * - Mock de HTMLAudioElement via le fichier setup.ts
 * 
 * POURQUOI C'EST TESTÉ :
 * - useAudio est le hook central de gestion audio, il doit fonctionner parfaitement
 * - La synchronisation des paroles dépend de la précision du timestamp
 * - Les événements HTML5 doivent être correctement écoutés et nettoyés
 * 
 * RÉSULTATS ATTENDUS :
 * - L'état audio (isPlaying, currentTime, duration, isLoaded) doit être mis à jour correctement
 * - Les méthodes play/pause doivent modifier l'état de lecture
 * - getCurrentTimestamp doit retourner le temps précis de l'audio
 * - Le nom de base du fichier doit être extrait sans extension
 */

import { renderHook, act, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { useAudio } from "@/hooks/useAudio";

describe("useAudio", () => {
  beforeEach(() => {
    // Reset les mocks avant chaque test
    vi.clearAllMocks();
  });

  /**
   * TEST : Chargement d'un fichier audio
   * 
   * OBJECTIF : Vérifier que le fichier audio est correctement chargé et que le nom de base
   * est extrait sans extension
   * 
   * ÉTAPES :
   * 1. Render le hook
   * 2. Créer un fichier audio mock
   * 3. Charger le fichier via loadAudio()
   * 4. Vérifier que audioBaseName est correctement extrait
   * 
   * RÉSULTAT ATTENDU : Le nom du fichier sans extension doit être stocké dans audioBaseName
   */
  it("charge un fichier audio et extrait le nom de base sans extension", () => {
    const { result } = renderHook(() => useAudio());

    const mockFile = new File(["audio content"], "my-song.mp3", { type: "audio/mp3" });

    act(() => {
      result.current.loadAudio(mockFile);
    });

    // Le nom de base doit être extrait (sans l'extension .mp3)
    expect(result.current.audioBaseName).toBe("my-song");
    
    // L'URL doit être créée pour le fichier
    expect(URL.createObjectURL).toHaveBeenCalledWith(mockFile);
  });

  /**
   * TEST : Extraction du nom de base avec des caractères spéciaux
   * 
   * OBJECTIF : Vérifier que les espaces et caractères spéciaux sont préservés
   * lors de l'extraction du nom de fichier
   * 
   * RÉSULTAT ATTENDU : Les espaces et caractères UTF-8 doivent être conservés
   */
  it("gère correctement les noms de fichiers avec espaces et accents", () => {
    const { result } = renderHook(() => useAudio());

    const mockFile = new File(["audio"], "Chant d'Église - Noël.wav", { type: "audio/wav" });

    act(() => {
      result.current.loadAudio(mockFile);
    });

    expect(result.current.audioBaseName).toBe("Chant d'Église - Noël");
  });

  /**
   * TEST : Nom de base par défaut si fichier sans nom
   * 
   * OBJECTIF : S'assurer qu'un fallback existe si le nom de fichier est vide
   * 
   * RÉSULTAT ATTENDU : "synced-lyrics" doit être utilisé par défaut
   */
  it("utilise un nom par défaut si le fichier n'a pas de nom", () => {
    const { result } = renderHook(() => useAudio());

    const mockFile = new File(["audio"], ".mp3", { type: "audio/mp3" });

    act(() => {
      result.current.loadAudio(mockFile);
    });

    expect(result.current.audioBaseName).toBe("synced-lyrics");
  });

  /**
   * TEST : État initial du hook
   * 
   * OBJECTIF : Vérifier que l'état initial est correct avant tout chargement
   * 
   * RÉSULTAT ATTENDU : isPlaying=false, currentTime=0, duration=0, isLoaded=false
   */
  it("initialise avec l'état audio par défaut", () => {
    const { result } = renderHook(() => useAudio());

    expect(result.current.isPlaying).toBe(false);
    expect(result.current.currentTime).toBe(0);
    expect(result.current.duration).toBe(0);
    expect(result.current.isLoaded).toBe(false);
    expect(result.current.error).toBeNull();
    expect(result.current.audioBaseName).toBe("");
  });

  /**
   * TEST : Événement loadedmetadata
   * 
   * OBJECTIF : Vérifier que l'état isLoaded passe à true et que la durée est mise à jour
   * quand les métadonnées audio sont chargées
   * 
   * COMMENT : On simule l'événement 'loadedmetadata' de l'élément audio
   * 
   * RÉSULTAT ATTENDU : isLoaded=true, duration=durée de l'audio
   */
  it("met à jour l'état quand les métadonnées audio sont chargées", async () => {
    const { result } = renderHook(() => useAudio());

    const mockFile = new File(["audio"], "test.mp3", { type: "audio/mp3" });

    act(() => {
      result.current.loadAudio(mockFile);
    });

    // Simuler l'événement loadedmetadata
    const audioElement = result.current.audioRef.current!;
    Object.defineProperty(audioElement, "duration", { value: 180.5, writable: true });

    act(() => {
      audioElement.dispatchEvent(new Event("loadedmetadata"));
    });

    await waitFor(() => {
      expect(result.current.isLoaded).toBe(true);
      expect(result.current.duration).toBe(180.5);
    });
  });

  /**
   * TEST : Méthode play()
   * 
   * OBJECTIF : Vérifier que l'appel à play() lance la lecture si l'audio est chargé
   * 
   * COMMENT : On charge un fichier, on déclenche loadedmetadata, puis on appelle play()
   * 
   * RÉSULTAT ATTENDU : isPlaying passe à true et audio.play() est appelé
   */
  it("lance la lecture de l'audio avec play()", async () => {
    const { result } = renderHook(() => useAudio());

    const mockFile = new File(["audio"], "test.mp3", { type: "audio/mp3" });

    act(() => {
      result.current.loadAudio(mockFile);
    });

    // Marquer l'audio comme chargé
    const audioElement = result.current.audioRef.current!;
    Object.defineProperty(audioElement, "duration", { value: 120, writable: true });

    act(() => {
      audioElement.dispatchEvent(new Event("loadedmetadata"));
    });

    await waitFor(() => expect(result.current.isLoaded).toBe(true));

    // Appeler play
    act(() => {
      result.current.play();
    });

    expect(result.current.isPlaying).toBe(true);
    expect(audioElement.play).toHaveBeenCalled();
  });

  /**
   * TEST : Méthode pause()
   * 
   * OBJECTIF : Vérifier que pause() arrête la lecture
   * 
   * RÉSULTAT ATTENDU : isPlaying passe à false et audio.pause() est appelé
   */
  it("met en pause l'audio avec pause()", () => {
    const { result } = renderHook(() => useAudio());

    act(() => {
      result.current.pause();
    });

    expect(result.current.isPlaying).toBe(false);
    expect(result.current.audioRef.current?.pause).toHaveBeenCalled();
  });

  /**
   * TEST : Toggle play/pause
   * 
   * OBJECTIF : Vérifier que togglePlay() bascule entre lecture et pause
   * 
   * COMMENT : On simule plusieurs appels successifs à togglePlay()
   * 
   * RÉSULTAT ATTENDU : L'état isPlaying doit alterner à chaque appel
   */
  it("bascule entre play et pause avec togglePlay()", async () => {
    const { result } = renderHook(() => useAudio());

    const mockFile = new File(["audio"], "test.mp3", { type: "audio/mp3" });

    act(() => {
      result.current.loadAudio(mockFile);
    });

    const audioElement = result.current.audioRef.current!;
    Object.defineProperty(audioElement, "duration", { value: 120, writable: true });
    Object.defineProperty(audioElement, "paused", { value: true, writable: true });

    act(() => {
      audioElement.dispatchEvent(new Event("loadedmetadata"));
    });

    await waitFor(() => expect(result.current.isLoaded).toBe(true));

    // Premier toggle : doit play (car paused = true)
    act(() => {
      result.current.togglePlay();
    });

    expect(audioElement.play).toHaveBeenCalled();

    // Simuler que l'audio n'est plus en pause
    Object.defineProperty(audioElement, "paused", { value: false, writable: true });

    // Deuxième toggle : doit pause
    act(() => {
      result.current.togglePlay();
    });

    expect(audioElement.pause).toHaveBeenCalled();
  });

  /**
   * TEST : Méthode seek()
   * 
   * OBJECTIF : Vérifier que seek() permet de naviguer dans l'audio
   * 
   * COMMENT : On appelle seek() avec un timestamp et on vérifie que currentTime est modifié
   * 
   * RÉSULTAT ATTENDU : audioElement.currentTime doit être égal au timestamp passé
   */
  it("permet de naviguer dans l'audio avec seek()", () => {
    const { result } = renderHook(() => useAudio());

    const mockFile = new File(["audio"], "test.mp3", { type: "audio/mp3" });

    act(() => {
      result.current.loadAudio(mockFile);
    });

    const audioElement = result.current.audioRef.current!;
    Object.defineProperty(audioElement, "currentTime", { value: 0, writable: true });

    act(() => {
      result.current.seek(45.5);
    });

    expect(audioElement.currentTime).toBe(45.5);
  });

  /**
   * TEST : Récupération du timestamp actuel (getCurrentTimestamp)
   * 
   * OBJECTIF : Vérifier que getCurrentTimestamp() retourne le temps précis de l'audio
   * Cette fonction est CRITIQUE car elle est utilisée lors de la synchronisation
   * 
   * RÉSULTAT ATTENDU : Le timestamp retourné doit correspondre à currentTime de l'audio
   */
  it("retourne le timestamp actuel précis avec getCurrentTimestamp()", () => {
    const { result } = renderHook(() => useAudio());

    const mockFile = new File(["audio"], "test.mp3", { type: "audio/mp3" });

    act(() => {
      result.current.loadAudio(mockFile);
    });

    const audioElement = result.current.audioRef.current!;
    Object.defineProperty(audioElement, "currentTime", { value: 67.89, writable: true });

    const timestamp = result.current.getCurrentTimestamp();

    // Le timestamp doit être précis (important pour la synchro)
    expect(timestamp).toBe(67.89);
  });

  /**
   * TEST : Événement timeupdate
   * 
   * OBJECTIF : Vérifier que currentTime est mis à jour pendant la lecture
   * 
   * COMMENT : On simule l'événement 'timeupdate' qui est déclenché périodiquement
   * pendant la lecture
   * 
   * RÉSULTAT ATTENDU : result.current.currentTime doit refléter le temps de l'audio
   */
  it("met à jour currentTime pendant la lecture (événement timeupdate)", async () => {
    const { result } = renderHook(() => useAudio());

    const mockFile = new File(["audio"], "test.mp3", { type: "audio/mp3" });

    act(() => {
      result.current.loadAudio(mockFile);
    });

    const audioElement = result.current.audioRef.current!;

    // Simuler la progression du temps
    Object.defineProperty(audioElement, "currentTime", { value: 25.3, writable: true });

    act(() => {
      audioElement.dispatchEvent(new Event("timeupdate"));
    });

    await waitFor(() => {
      expect(result.current.currentTime).toBe(25.3);
    });
  });

  /**
   * TEST : Événement ended
   * 
   * OBJECTIF : Vérifier que l'état est réinitialisé quand l'audio se termine
   * 
   * RÉSULTAT ATTENDU : isPlaying=false, currentTime=0
   */
  it("réinitialise l'état quand l'audio se termine (événement ended)", async () => {
    const { result } = renderHook(() => useAudio());

    const mockFile = new File(["audio"], "test.mp3", { type: "audio/mp3" });

    act(() => {
      result.current.loadAudio(mockFile);
    });

    const audioElement = result.current.audioRef.current!;

    // Simuler la fin de l'audio
    act(() => {
      audioElement.dispatchEvent(new Event("ended"));
    });

    await waitFor(() => {
      expect(result.current.isPlaying).toBe(false);
      expect(result.current.currentTime).toBe(0);
    });
  });

  /**
   * TEST : Gestion d'erreur
   * 
   * OBJECTIF : Vérifier que les erreurs audio sont gérées correctement
   * 
   * COMMENT : On déclenche l'événement 'error' de l'audio
   * 
   * RÉSULTAT ATTENDU : error doit contenir un message, isLoaded et isPlaying à false
   */
  it("gère les erreurs de lecture audio (événement error)", async () => {
    const { result } = renderHook(() => useAudio());

    const mockFile = new File(["audio"], "corrupt.mp3", { type: "audio/mp3" });

    act(() => {
      result.current.loadAudio(mockFile);
    });

    const audioElement = result.current.audioRef.current!;

    act(() => {
      audioElement.dispatchEvent(new Event("error"));
    });

    await waitFor(() => {
      expect(result.current.error).toBe("Impossible de lire le fichier audio");
      expect(result.current.isLoaded).toBe(false);
      expect(result.current.isPlaying).toBe(false);
    });
  });
});
