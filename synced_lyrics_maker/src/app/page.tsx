'use client'
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import Footer from "@/components/layout/Footer";
import StepIndicator from "@/components/workflow/StepIndicator";
import StepInput from "@/components/workflow/StepInput";
import StepChords from "@/components/workflow/StepChords";
import StepSync from "@/components/workflow/StepSync";
import StepExport from "@/components/workflow/StepExport";
import AddChordsModal, { AddChordsResult } from "@/components/workflow/AddChordsModal";
import LyricsPreviewModal from "@/components/LyricsPreview/LyricsPreviewModal";
import { useAudio } from "@/hooks/useAudio";
import { useExport } from "@/hooks/useExport";
import { useWorkflow } from "@/hooks/useWorkflow";
import { useUnifiedSync } from "@/hooks/useUnifiedSync";
import { UnifiedSong, ChordNotation } from "@/types";

export default function Home() {
  const audio = useAudio();
  const exporter = useExport();

  // Feature flags "Paved Path"
  const [addChords, setAddChords] = useState(false);
  const [notation, setNotation] = useState<ChordNotation>('english');
  const [chordsModalMode, setChordsModalMode] = useState<'ask' | 'edit'>('ask');
  const [showChordsModal, setShowChordsModal] = useState(false);

  const {
    currentStep,
    steps,
    canGoToStep,
    goToStep,
    goToNextStep,
    goToPreviousStep,
    updateConditions,
  } = useWorkflow(addChords);

  const {
    lines,
    selectedLineId,
    loadContent,
    selectLine,
    syncLine,
    clearTimestamp,
    updateTimestamp,
    updateLineContent,
    deleteLine,
    clearAll,
  } = useUnifiedSync();

  const [showPreview, setShowPreview] = useState(false);
  const lastLoadedContentRef = useRef<string>("");
  const [songData, setSongData] = useState<UnifiedSong>({
    bpm: 0,
    timeSignature: "4/4",
    key: "C",
    scale: "major",
    content: "",
  });

  const hasInputContent = songData.content.trim().length > 0;
  const hasSyncedLines = lines.some((line) => line.isSynced);

  useEffect(() => {
    updateConditions({
      isAudioLoaded: audio.isLoaded,
      isLyricsLoaded: hasInputContent,
      hasSyncedLines,
    });
  }, [audio.isLoaded, hasInputContent, hasSyncedLines, updateConditions]);

  useEffect(() => {
    if (currentStep === "sync" && songData.content !== lastLoadedContentRef.current) {
      loadContent(songData.content);
      lastLoadedContentRef.current = songData.content;
    }
  }, [currentStep, songData.content, loadContent]);

  const handleSyncLine = useCallback(() => {
    if (!audio.isLoaded || selectedLineId === null) return;
    syncLine(selectedLineId, audio.getCurrentTimestamp());
  }, [audio, selectedLineId, syncLine]);

  const handleOpenPreview = useCallback(() => setShowPreview(true), []);
  const handleClosePreview = useCallback(() => setShowPreview(false), []);

  const updateContent = useCallback((content: string) => {
    setSongData((prev) => ({ ...prev, content }));
  }, []);

  const openChordsModal = useCallback((mode: 'ask' | 'edit') => {
    setChordsModalMode(mode);
    setShowChordsModal(true);
  }, []);

  const handleChordsModalConfirm = useCallback((result: AddChordsResult) => {
    setAddChords(result.addChords);
    setSongData((prev) => ({ ...prev, ...result.metadata }));
    setShowChordsModal(false);
    // En mode "ask", on route vers Accords ou Sync ; en mode "edit", on reste.
    if (chordsModalMode === 'ask') {
      if (result.addChords) goToStep("chords");
      else goToStep("sync");
    }
  }, [chordsModalMode, goToStep]);

  const handleChordsModalCancel = useCallback(() => setShowChordsModal(false), []);

  return (
    <div className="app-shell">
      <audio ref={audio.audioRef} />
      <StepIndicator
        currentStep={currentStep}
        steps={steps}
        canGoToStep={canGoToStep}
        onStepClick={goToStep}
      />
      <main className="mx-auto w-full max-w-5xl xl:max-w-6xl px-0 pt-6 sm:pt-10">
        <AnimatePresence mode="wait">
          {currentStep === "input" && (
            <StepInput
              key="step-input"
              audio={audio}
              content={songData.content}
              onContentChange={updateContent}
              onContinue={() => openChordsModal('ask')}
            />
          )}
          {currentStep === "chords" && (
            <StepChords
              key="step-chords"
              audio={audio}
              content={songData.content}
              onContentChange={updateContent}
              songKey={songData.key}
              scale={songData.scale || "major"}
              notation={notation}
              onKeyChange={(key) => setSongData((prev) => ({ ...prev, key }))}
              onScaleChange={(scale) => setSongData((prev) => ({ ...prev, scale }))}
              onNotationChange={setNotation}
              onEditSettings={() => openChordsModal('edit')}
              onBack={goToPreviousStep}
              onContinue={goToNextStep}
            />
          )}
          {currentStep === "sync" && (
            <StepSync
              key="step-sync"
              audio={audio}
              lines={lines}
              selectedLineId={selectedLineId}
              onSelectLine={selectLine}
              onClearTimestamp={clearTimestamp}
              onUpdateTimestamp={updateTimestamp}
              onUpdateLineContent={updateLineContent}
              onDeleteLine={deleteLine}
              onClearList={clearAll}
              onSyncLine={handleSyncLine}
              onContinue={goToNextStep}
              onPreviewLyrics={handleOpenPreview}
              onBack={goToPreviousStep}
              addChords={addChords}
            />
          )}
          {currentStep === "export" && (
            <StepExport
              key="step-export"
              audio={audio}
              lyrics={lines}
              chords={[]}
              metadata={songData}
              audioBaseName={audio.audioBaseName}
              exporter={exporter}
              onBack={goToPreviousStep}
              onPreviewLyrics={handleOpenPreview}
              addChords={addChords}
            />
          )}
        </AnimatePresence>
      </main>
      <Footer />

      {/* Modale "Ajouter des accords ?" / édition des infos */}
      <AddChordsModal
        open={showChordsModal}
        mode={chordsModalMode}
        initial={songData}
        onConfirm={handleChordsModalConfirm}
        onCancel={handleChordsModalCancel}
      />

      <LyricsPreviewModal
        isOpen={showPreview}
        onClose={handleClosePreview}
        lyrics={lines}
        currentTime={audio.currentTime}
        duration={audio.duration}
        isPlaying={audio.isPlaying}
        onPlay={audio.play}
        onPause={audio.pause}
        onSeek={audio.seek}
        allowChords={addChords}
      />
    </div>
  );
}