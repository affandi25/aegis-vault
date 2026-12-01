import React from 'react';
import { Lock, ArrowRight } from 'lucide-react';

export default function DocumentGridCard({ note, onSelect }) {
  // Gradasi warna cerah mencolok per level khas NoteWise
  const levelStyles = {
    LEVEL_1: {
      gradient: 'from-emerald-600 via-emerald-700 to-teal-800',
      badge: 'bg-black/30 text-emerald-200 border-white/20',
      border: 'border-emerald-400/35 hover:border-emerald-300',
      shadow: 'shadow-lg shadow-emerald-950/40'
    },
    LEVEL_2: {
      gradient: 'from-sky-600 via-sky-700 to-blue-800',
      badge: 'bg-black/30 text-sky-200 border-white/20',
      border: 'border-sky-400/35 hover:border-sky-300',
      shadow: 'shadow-lg shadow-sky-950/40'
    },
    LEVEL_3: {
      gradient: 'from-purple-600 via-violet-700 to-indigo-800',
      badge: 'bg-black/30 text-purple-200 border-white/20',
      border: 'border-purple-400/35 hover:border-purple-300',
      shadow: 'shadow-lg shadow-purple-950/40'
    },
    LEVEL_4: {
      gradient: 'from-rose-600 via-rose-700 to-red-800',
      badge: 'bg-black/30 text-rose-200 border-white/20',
      border: 'border-rose-400/35 hover:border-rose-300',
      shadow: 'shadow-lg shadow-rose-950/40'
    },
  };

  const theme = levelStyles[note.security_level] || levelStyles.LEVEL_1;

  return (
    <div
      data-level={note.security_level}
      onClick={() => onSelect(note)}
      className={`nb-card curled-sticky group cursor-pointer p-4 rounded-2xl flex flex-col justify-between min-h-[160px] select-none bg-gradient-to-br ${theme.gradient} text-white border ${theme.border} ${theme.shadow} hover:-translate-y-1 hover:shadow-2xl transition-all duration-200`}
    >
      <div>
        {/* Header Tag */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className={`nb-card-badge text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded-full border backdrop-blur-md ${theme.badge}`}>
            {note.security_level.replace('_', ' ')}
          </span>
          <span className="nb-card-algo text-[11px] font-mono text-white/80 font-medium">
            {note.algorithm_name}
          </span>
        </div>

        {/* Title */}
        <h4 className="nb-card-title font-bold text-sm text-white group-hover:text-white/95 transition-colors line-clamp-1 drop-shadow-sm">
          {note.title}
        </h4>

        {/* Masked Ciphertext Box */}
        <div className="nb-card-cipher mt-2.5 p-2 rounded-xl bg-black/25 backdrop-blur-md border border-white/10 font-mono text-[11px] text-white/90 truncate tracking-wider">
          {note.ciphertext}
        </div>
      </div>

      {/* Footer Info */}
      <div className="nb-card-footer flex items-center justify-between text-white/80 pt-3 border-t border-white/15 text-[11px] pr-7">
        <span className="flex items-center gap-1 font-mono text-[10px]">
          <Lock className="w-3 h-3 text-white" />
          Tersimpan Aman
        </span>
        <div className="nb-card-action flex items-center gap-1 font-semibold text-white group-hover:translate-x-0.5 transition-transform">
          <span>Buka</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </div>
      </div>
    </div>
  );
}
