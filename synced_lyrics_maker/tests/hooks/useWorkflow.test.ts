/**
 * Tests pour useWorkflow (workflow dynamique).
 *
 * La séquence dépend de `addChords` :
 *  - sans accords : input → sync → export
 *  - avec accords : input → chords → sync → export
 *
 * CONDITIONS :
 *  - input  : toujours accessible
 *  - chords : audio + lyrics chargés
 *  - sync   : audio + lyrics chargés
 *  - export : audio + lyrics + au moins une ligne synchronisée
 */

import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useWorkflow } from "@/hooks/useWorkflow";

const loadAudioAndLyrics = (result: any) => {
  act(() => result.current.updateConditions({ isAudioLoaded: true, isLyricsLoaded: true }));
};

describe("useWorkflow", () => {
  it("sans accords : séquence input → sync → export", () => {
    const { result } = renderHook(() => useWorkflow(false));
    expect(result.current.currentStep).toBe("input");
    expect(result.current.steps).toEqual(["input", "sync", "export"]);
    expect(result.current.isFirstStep).toBe(true);
    expect(result.current.isLastStep).toBe(false);
    expect(result.current.progress).toBe(0);
  });

  it("avec accords : séquence input → chords → sync → export", () => {
    const { result } = renderHook(() => useWorkflow(true));
    expect(result.current.steps).toEqual(["input", "chords", "sync", "export"]);
  });

  it("input est toujours accessible", () => {
    const { result } = renderHook(() => useWorkflow(false));
    expect(result.current.canGoToStep("input")).toBe(true);
    act(() => result.current.updateConditions({ isAudioLoaded: true, isLyricsLoaded: true, hasSyncedLines: true }));
    expect(result.current.canGoToStep("input")).toBe(true);
  });

  it("sync nécessite audio + lyrics", () => {
    const { result } = renderHook(() => useWorkflow(false));
    expect(result.current.canGoToStep("sync")).toBe(false);
    act(() => result.current.updateConditions({ isAudioLoaded: true }));
    expect(result.current.canGoToStep("sync")).toBe(false);
    act(() => result.current.updateConditions({ isLyricsLoaded: true }));
    expect(result.current.canGoToStep("sync")).toBe(true);
  });

  it("chords nécessite audio + lyrics", () => {
    const { result } = renderHook(() => useWorkflow(true));
    expect(result.current.canGoToStep("chords")).toBe(false);
    loadAudioAndLyrics(result);
    expect(result.current.canGoToStep("chords")).toBe(true);
  });

  it("export nécessite au moins une ligne synchronisée", () => {
    const { result } = renderHook(() => useWorkflow(false));
    loadAudioAndLyrics(result);
    expect(result.current.canGoToStep("export")).toBe(false);
    act(() => result.current.updateConditions({ hasSyncedLines: true }));
    expect(result.current.canGoToStep("export")).toBe(true);
  });

  it("goToNextStep avance dans la séquence (sans accords)", () => {
    const { result } = renderHook(() => useWorkflow(false));
    loadAudioAndLyrics(result);

    act(() => result.current.goToNextStep());
    expect(result.current.currentStep).toBe("sync");

    act(() => result.current.updateConditions({ hasSyncedLines: true }));
    act(() => result.current.goToNextStep());
    expect(result.current.currentStep).toBe("export");
    expect(result.current.isLastStep).toBe(true);
  });

  it("goToNextStep passe par l'étape accords quand addChords", () => {
    const { result } = renderHook(() => useWorkflow(true));
    loadAudioAndLyrics(result);

    act(() => result.current.goToNextStep());
    expect(result.current.currentStep).toBe("chords");

    act(() => result.current.goToNextStep());
    expect(result.current.currentStep).toBe("sync");
  });

  it("goToPreviousStep recule dans la séquence", () => {
    const { result } = renderHook(() => useWorkflow(false));
    act(() => result.current.updateConditions({ isAudioLoaded: true, isLyricsLoaded: true, hasSyncedLines: true }));
    act(() => result.current.goToStep("export"));
    expect(result.current.currentStep).toBe("export");

    act(() => result.current.goToPreviousStep());
    expect(result.current.currentStep).toBe("sync");

    act(() => result.current.goToPreviousStep());
    expect(result.current.currentStep).toBe("input");

    // Ne recule pas avant la première étape
    act(() => result.current.goToPreviousStep());
    expect(result.current.currentStep).toBe("input");
  });

  it("calcule le progress (3 étapes : 0 / 50 / 100)", () => {
    const { result } = renderHook(() => useWorkflow(false));
    expect(result.current.progress).toBe(0);

    loadAudioAndLyrics(result);
    act(() => result.current.goToStep("sync"));
    expect(result.current.progress).toBe(50);

    act(() => result.current.updateConditions({ hasSyncedLines: true }));
    act(() => result.current.goToStep("export"));
    expect(result.current.progress).toBe(100);
  });

  it("calcule le progress (4 étapes avec accords)", () => {
    const { result } = renderHook(() => useWorkflow(true));
    loadAudioAndLyrics(result);
    act(() => result.current.goToStep("chords"));
    expect(result.current.progress).toBeCloseTo(100 / 3);
  });

  it("met à jour les conditions partiellement", () => {
    const { result } = renderHook(() => useWorkflow(false));
    act(() => result.current.updateConditions({ isAudioLoaded: true }));
    expect(result.current.canGoToStep("sync")).toBe(false);

    act(() => result.current.updateConditions({ isLyricsLoaded: true }));
    expect(result.current.canGoToStep("sync")).toBe(true);
  });

  it("bloque la navigation vers une étape invalide", () => {
    const { result } = renderHook(() => useWorkflow(false));
    act(() => result.current.goToStep("export"));
    expect(result.current.currentStep).toBe("input");
  });
});