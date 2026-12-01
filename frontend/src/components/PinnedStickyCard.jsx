import React from 'react';
import { Lock, ArrowUpRight } from 'lucide-react';

export default function PinnedStickyCard({ note, onSelect }) {
  // Gradasi warna cerah khas NoteWise per level
  const levelStyles = {
    LEVEL_1: 'from-emerald-500 to-teal-600 border-emerald-300/40 shadow-emerald-950/50',
    LEVEL_2: 'from-sky-500 to-blue-600 border-sky-300/40 shadow-sky-950/50',
    LEVEL_3: 'from-violet-500 to-purple-600 border-purple-300/40 shadow-purple-950/50',
    LEVEL_4: 'from-rose-500 to-red-600 border-rose-300/40 shadow-rose-950/50',
  };

  const currentStyle = levelStyles[note.security_level] || levelStyles.LEVEL_1;

  return (
    <div 
      data-level={note.security_level}
      onClick={() => onSelect(note)}
      className={`nb-card nb-pinned curled-sticky group cursor-pointer p-5 rounded-2xl bg-gradient-to-br ${currentStyle} text-white flex flex-col justify-between min-h-[185px] border select-none shadow-xl`}
    >
      <div>
        {/* Header Tag */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="nb-card-badge text-[10px] font-mono uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border border-white/25 bg-black/25 backdrop-blur-md">
            {note.security_level.replace('_', ' ')}
          </span>
          <span className="nb-pinned-lock flex items-center gap-1 text-[10px] bg-black/25 px-2 py-0.5 rounded-md text-white/90 font-mono">
            <Lock className="w-3 h-3 text-white" />
            Terkunci
          </span>
        </div>

        {/* Title */}
        <h3 className="nb-card-title font-bold text-sm tracking-tight text-white line-clamp-2 leading-snug drop-shadow-sm">
          {note.title}
        </h3>

        {/* Masked Preview (Hanya Ciphertext) */}
        <div className="nb-card-cipher mt-3 p-2 rounded-xl bg-black/25 border border-white/10">
          <p className="text-[11px] font-mono text-white/90 truncate tracking-wide">
            {note.ciphertext}
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="nb-card-footer flex items-center justify-between text-white/85 pt-3 border-t border-white/15 pr-7">
        <span className="nb-card-algo text-[10px] font-mono font-medium">
          {note.algorithm_name}
        </span>
        <div className="nb-card-action flex items-center gap-1 text-[11px] font-semibold text-white group-hover:translate-x-0.5 transition-transform">
          <span>Buka</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </div>
      </div>
    </div>
  );
}
