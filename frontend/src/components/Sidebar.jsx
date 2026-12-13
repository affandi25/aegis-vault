import React from 'react';
import { Shield, Lock } from 'lucide-react';
import { SECURITY_LEVELS } from '../data/securityLevels';

export default function Sidebar({ activeFilter, onSelectFilter, totalNotes, countsPerLevel }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <div className="brand">
          <div className="brand-mark">
            <Shield size={17} />
          </div>
          <div>
            <h1 className="brand-name">AegisVault</h1>
            <p className="brand-sub">Brankas catatan terenkripsi</p>
          </div>
        </div>

        <nav className="nav-group" aria-label="Tingkat keamanan">
          <p className="nav-label">Tingkat keamanan</p>

          {SECURITY_LEVELS.map((level) => {
            const isActive = activeFilter === level.id;
            const count = countsPerLevel?.[level.id] || 0;
            return (
              <button
                key={level.id}
                onClick={() => onSelectFilter(level.id)}
                aria-current={isActive ? 'true' : undefined}
                className="nav-item"
              >
                <span>
                  <span className="nav-title">{level.label}</span>
                  <span className="nav-sub">{level.sublabel}</span>
                </span>
                <span className="nav-count">{count}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-foot">
        <span>
          <Lock size={13} />
          Total tersimpan
        </span>
        <span className="sidebar-total">{totalNotes} catatan</span>
      </div>
    </aside>
  );
}
