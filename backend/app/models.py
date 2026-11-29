from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func
from app.database import Base

class VaultNote(Base):
    """
    Model ORM untuk tabel 'vault_notes'.
    Mewakili baris catatan terenkripsi di database PostgreSQL.
    
    Arsitektur Zero-Knowledge:
    - Hanya menyimpan ciphertext.
    - Plaintext dan Kunci Enkripsi TIDAK PERNAH disimpan di database.
    """
    __tablename__ = "vault_notes"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    ciphertext = Column(Text, nullable=False)
    cipher_algorithm = Column(String(50), nullable=False, index=True)  # caesar, vigenere, playfair, hill
    hill_matrix_size = Column(Integer, default=2, nullable=True)        # 2 atau 3 (khusus hill)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    def __repr__(self):
        return f"<VaultNote(id={self.id}, title='{self.title}', algorithm='{self.cipher_algorithm}')>"
