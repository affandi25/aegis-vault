from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import VaultNote
from app.schemas import NoteCreate, NoteResponse

router = APIRouter(prefix="/api/notes", tags=["Vault Documents"])

@router.get("", response_model=List[NoteResponse])
def get_all_notes(
    algorithm: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """
    Mengambil semua catatan terenkripsi dari PostgreSQL.
    Bisa difilter berdasarkan algoritma (L1/L2/L3/L4) atau kata kunci judul.
    """
    query = db.query(VaultNote)
    if algorithm and algorithm != "all":
        query = query.filter(VaultNote.cipher_algorithm == algorithm.lower())
    if search:
        query = query.filter(VaultNote.title.ilike(f"%{search}%"))
    
    notes = query.order_by(VaultNote.created_at.desc()).all()
    return notes


@router.post("", response_model=NoteResponse, status_code=status.HTTP_201_CREATED)
def create_note(payload: NoteCreate, db: Session = Depends(get_db)):
    """
    Menyimpan catatan rahasia baru ke database (Zero-Knowledge: HANYA ciphertext).
    """
    new_note = VaultNote(
        title=payload.title,
        ciphertext=payload.ciphertext,
        cipher_algorithm=payload.cipher_algorithm.lower(),
        hill_matrix_size=payload.hill_matrix_size or 2
    )
    db.add(new_note)
    db.commit()
    db.refresh(new_note)
    return new_note


@router.get("/{note_id}", response_model=NoteResponse)
def get_note_by_id(note_id: int, db: Session = Depends(get_db)):
    """
    Mengambil 1 catatan spesifik berdasarkan ID.
    """
    note = db.query(VaultNote).filter(VaultNote.id == note_id).first()
    if not note:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Catatan tidak ditemukan di brankas.")
    return note


@router.delete("/{note_id}", status_code=status.HTTP_200_OK)
def delete_note(note_id: int, db: Session = Depends(get_db)):
    """
    Menghapus catatan rahasia dari brankas secara permanen.
    """
    note = db.query(VaultNote).filter(VaultNote.id == note_id).first()
    if not note:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Catatan tidak ditemukan di brankas.")
    
    db.delete(note)
    db.commit()
    return {"status": "success", "message": f"Catatan ID {note_id} berhasil dihapus secara permanen."}
