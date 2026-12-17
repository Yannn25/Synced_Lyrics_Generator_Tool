"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Guitar, Music2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ROOT_OPTIONS, SCALE_OPTIONS } from "@/utils/chordNotation";
import { UnifiedSong, ScaleMode } from "@/types";

const TIME_SIGNATURES = ["4/4", "3/4", "2/4", "6/8", "12/8"];

export interface AddChordsResult {
  addChords: boolean;
  metadata: Partial<UnifiedSong>;
}

interface AddChordsModalProps {
  open: boolean;
  mode: 'ask' | 'edit';
  initial: UnifiedSong;
  onConfirm: (result: AddChordsResult) => void;
  onCancel: () => void;
}

/**
 * AddChordsModal - Modale "Ajouter des accords ?" (ou édition des infos).
 *
 * Mode "ask"  : question + toggle, puis champs musicaux si "oui".
 * Mode "edit" : champs musicaux directement (depuis l'étape Accords).
 */
export default function AddChordsModal({ open, mode, initial, onConfirm, onCancel }: AddChordsModalProps) {
  const [addChords, setAddChords] = useState(false);

  const [key, setKey] = useState("C");
  const [scale, setScale] = useState<ScaleMode>("major");
  const [timeSignature, setTimeSignature] = useState("4/4");
  const [bpm, setBpm] = useState("");

  useEffect(() => {
    if (open) {
      setAddChords(false);
      setKey(initial.key || "C");
      setScale(initial.scale || "major");
      setTimeSignature(initial.timeSignature || "4/4");
      setBpm(initial.bpm ? String(initial.bpm) : "");
    }
  }, [open, initial]);

  const showFields = mode === 'edit' || addChords;

  const handleConfirm = () => {
    onConfirm({
      addChords: mode === 'edit' ? true : addChords,
      metadata: {
        key,
        scale,
        timeSignature,
        bpm: bpm ? parseInt(bpm, 10) || 0 : 0,
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onCancel()}>
      <DialogContent className="sm:max-w-lg overflow-hidden rounded-2xl border-white/10 bg-gradient-to-b from-slate-900 via-slate-900/95 to-slate-950 shadow-2xl backdrop-blur-xl">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15">
              <Guitar className="h-5 w-5 text-primary" />
            </span>
            {mode === 'edit' ? 'Informations du chant' : 'Ajouter des accords ?'}
          </DialogTitle>
          <DialogDescription>
            {mode === 'edit'
              ? 'Modifie les informations musicales du chant.'
              : 'Faut-il accompagner les paroles d\'accords synchronisés (pour apprentissage du chant) ?'}
          </DialogDescription>
        </DialogHeader>

        {/* Toggle principal (mode ask uniquement) */}
        {mode === 'ask' && (
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/50 px-4 py-4">
            <div className="flex items-center gap-3">
              <Music2 className="h-5 w-5 text-purple-400" />
              <div>
                <p className="text-sm font-medium text-foreground">Ajouter des accords</p>
                <p className="text-xs text-muted-foreground">Ouvre une étape dédiée pour placer les accords.</p>
              </div>
            </div>
            <Switch checked={addChords} onCheckedChange={setAddChords} />
          </div>
        )}

        <AnimatePresence initial={false}>
          {showFields && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Tonalité</Label>
                  <Select value={key} onValueChange={setKey}>
                    <SelectTrigger className="h-10 bg-slate-950/50 border-white/10 text-sm font-mono">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ROOT_OPTIONS.map((r) => (
                        <SelectItem key={r} value={r}><span className="font-mono">{r}</span></SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Gamme</Label>
                  <Select value={scale} onValueChange={(v: ScaleMode) => setScale(v)}>
                    <SelectTrigger className="h-10 bg-slate-950/50 border-white/10 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SCALE_OPTIONS.map((s) => (
                        <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Signature rythmique</Label>
                  <Select value={timeSignature} onValueChange={setTimeSignature}>
                    <SelectTrigger className="h-10 bg-slate-950/50 border-white/10 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TIME_SIGNATURES.map((sig) => (
                        <SelectItem key={sig} value={sig}>{sig}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">BPM <span className="text-muted-foreground/50">(facultatif)</span></Label>
                  <Input
                    type="number"
                    placeholder="—"
                    className="h-10 bg-slate-950/50 border-white/10 text-sm"
                    value={bpm}
                    onChange={(e) => setBpm(e.target.value)}
                  />
                </div>


              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Actions */}
        <div className="flex items-center justify-between gap-3 pt-2">
          <Button variant="ghost" onClick={onCancel} className="text-muted-foreground">
            {mode === 'edit' ? 'Annuler' : 'Retour'}
          </Button>
          <Button onClick={handleConfirm} className="gap-2">
            {mode === 'edit' ? 'Enregistrer' : 'Continuer'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}