# pyrefly: ignore[missing-import]
from sqlalchemy import Column, Integer, String, Text, DateTime
# pyrefly: ignore[missing-import]
from sqlalchemy.sql import func
from app.database import Base

class VaultNote(Base):
    """
    Model tabel vault_notes (Zero-Knowledge: HANYA ciphertext + key_hash).
    """
    __tablename__ = "vault_notes"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    ciphertext = Column(Text, nullable=False)
    cipher_algorithm = Column(String(50), nullable=False, index=True)
    hill_matrix_size = Column(Integer, default=2, nullable=True)
    key_hash = Column(String(64), nullable=True)  # SHA-256 sidik jari kunci rahasia
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
