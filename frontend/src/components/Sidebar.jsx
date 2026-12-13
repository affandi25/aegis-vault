import React from 'react';
import { Shield, Lock } from 'lucide-react';
import { SECURITY_LEVELS } from '../data/securityLevels';

export default function Sidebar({ activeFilter, onSelectFilter, totalNotes, countsPerLevel }) {
  return (
    <aside className="glass-sidebar-dark w-64 flex-shrink-0 flex flex-col justify-between p-6 h-screen select-none relative overflow-hidden">
      {/* Specular Light Reflection at Top Edge & Right Bevel */}
      <div className="nb-specular pointer-events-none absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/50 to-transparent" />
      <div className="nb-specular pointer-events-none absolute top-0 right-0 bottom-0 w-[1.5px] bg-gradient-to-b from-white/35 via-white/10 to-transparent" />
      
      <div className="space-y-8 relative z-10">
        {/* Brand Header */}
        <div className="flex items-center gap-3">
          <div className="nb-brand-icon flex items-center justify-center w-10 h-10 rounded-2xl bg-white/10 border border-white/20 text-cyan-300 shadow-lg shadow-cyan-500/20 backdrop-blur-xl">
            <Shield className="w-5 h-5 drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]" />
          </div>
          <div>
            <h1 className="font-bold text-base tracking-tight text-white drop-shadow-sm">AegisVault</h1>
            <p className="text-[11px] text-slate-300">Brankas Dokumen Kaca</p>
          </div>
        </div>

        {/* Kategori Level */}
        <div className="space-y-1.5">
          <p className="nb-sidebar-label text-[11px] font-semibold tracking-wider text-slate-400 uppercase px-2 mb-2">
            Tingkat Keamanan
          </p>

          <div className="space-y-1.5">
            {SECURITY_LEVELS.map((level) => {
              const isActive = activeFilter === level.id;
              const count = countsPerLevel?.[level.id] || 0;
              return (
                <button
                  key={level.id}
                  data-active={isActive ? 'true' : 'false'}
                  onClick={() => onSelectFilter(level.id)}
                  className={`nb-nav-item w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs transition-all cursor-pointer ${
                    isActive 
                      ? 'bg-white/15 text-white font-semibold border border-white/25 backdrop-blur-xl shadow-lg shadow-black/25 ring-1 ring-white/15' 
                      : 'text-slate-300 hover:text-white hover:bg-white/8 backdrop-blur-md font-medium border border-transparent hover:border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`nb-nav-dot w-2 h-2 rounded-full ${level.dotColor} ring-2 ring-white/20 shadow-xs`} />
                    <div className="text-left">
                      <p className={`text-xs ${isActive ? 'font-semibold text-white' : 'text-slate-200'}`}>
                        {level.label}
                      </p>
                      <p className="nb-nav-sublabel text-[10px] text-slate-400">{level.sublabel}</p>
                    </div>
                  </div>
                  <span className={`nb-nav-count text-[10px] px-2 py-0.5 rounded-lg font-mono ${
                    isActive ? 'bg-white/25 text-white font-bold' : 'bg-black/25 text-slate-300 border border-white/5'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="nb-sidebar-footer pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-300 relative z-10">
        <span className="flex items-center gap-1.5 font-medium">
          <Lock className="nb-footer-lock w-3.5 h-3.5 text-cyan-400" />
          Total Tersimpan
        </span>
        <span className="nb-footer-badge font-mono text-cyan-300 font-bold px-2 py-0.5 rounded-lg bg-cyan-950/50 border border-cyan-500/30 backdrop-blur-md shadow-xs">
          {totalNotes} Catatan
        </span>
      </div>
    </aside>
  );
}
