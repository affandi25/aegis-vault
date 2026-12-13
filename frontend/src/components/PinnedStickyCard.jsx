import React from 'react';
import { Lock, ArrowUpRight } from 'lucide-react';

export default function PinnedStickyCard({ note, onSelect }) {
  const levelNumber = note.security_level.split('_')[1];

  return (
    <button
      type="button"
      className="note-card note-card--pinned"
      onClick={() => onSelect(note)}
    >
      <div className="note-head">
        <span className="seal" aria-label={`Level ${levelNumber}`}>L{levelNumber}</span>
        <span className="note-algo">{note.algorithm_name}</span>
      </div>

      <div className="note-body">
        <h3 className="note-title">{note.title}</h3>
        <div className="cipher-strip">{note.ciphertext}</div>
      </div>

      <div className="note-foot">
        <span className="note-lock">
          <Lock size={12} />
          Terkunci
        </span>
        <span className="note-open">
          Buka
          <ArrowUpRight size={13} />
        </span>
      </div>
    </button>
  );
}
