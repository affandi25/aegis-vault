import hashlib
from typing import List, Optional
# pyrefly: ignore[missing-import]
from fastapi import APIRouter, Depends, HTTPException, status
# pyrefly: ignore[missing-import]
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import VaultNote
from app.schemas import NoteCreate, NoteResponse

router = APIRouter(prefix="/api/notes", tags=["Vault Documents"])

def compute_key_hash(algo: str, key) -> str:
    normalized_key = str(key).strip().upper() if isinstance(key, str) else str(key)
    raw = f"{algo.lower()}:{normalized_key}"
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()

@router.get("", response_model=List[NoteResponse])
def get_all_notes(
    algorithm: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(VaultNote)
    if algorithm and algorithm != "all":
        query = query.filter(VaultNote.cipher_algorithm == algorithm.lower())
    if search:
        query = query.filter(VaultNote.title.ilike(f"%{search}%"))
    return query.order_by(VaultNote.created_at.desc()).all()

@router.post("", response_model=NoteResponse, status_code=status.HTTP_201_CREATED)
def create_note(payload: NoteCreate, db: Session = Depends(get_db)):
    final_key_hash = payload.key_hash
    if not final_key_hash and payload.raw_key is not None:
        final_key_hash = compute_key_hash(payload.cipher_algorithm, payload.raw_key)

    new_note = VaultNote(
        title=payload.title,
        ciphertext=payload.ciphertext,
        cipher_algorithm=payload.cipher_algorithm.lower(),
        hill_matrix_size=payload.hill_matrix_size or 2,
        key_hash=final_key_hash
    )
    db.add(new_note)
    db.commit()
    db.refresh(new_note)
    return new_note

@router.get("/{note_id}", response_model=NoteResponse)
def get_note_by_id(note_id: int, db: Session = Depends(get_db)):
    note = db.query(VaultNote).filter(VaultNote.id == note_id).first()
    if not note:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Catatan tidak ditemukan")
    return note

@router.delete("/{note_id}", status_code=status.HTTP_200_OK)
def delete_note(note_id: int, db: Session = Depends(get_db)):
    note = db.query(VaultNote).filter(VaultNote.id == note_id).first()
    if not note:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Catatan tidak ditemukan")
    db.delete(note)
    db.commit()
    return {"status": "success", "message": f"Catatan ID {note_id} berhasil dihapus"}
