"use client";
import React from "react";
/**
 * Footer - Composant de pied de page de l'application
 */
export default function Footer() {
  return (
    <footer className="relative w-full mt-4">
      {/* Liseré lumineux */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

      <div className="bg-slate-900/60 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 py-7 text-center text-sm text-slate-400 md:px-8">
          © 2026 - Synced Lyrics Maker ·{" "}
          <a
            href="https://github.com/Yannn25/Synced_Lyrics_Generator_Tool"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block font-semibold text-primary-darkest hover:text-primary transition-all duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-px underline decoration-primary-darkest/40 underline-offset-4"
          >
            Code Source
          </a>
        </div>
      </div>
    </footer>
  );
}