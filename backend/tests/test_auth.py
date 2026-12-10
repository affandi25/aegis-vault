"""Test isolasi akun: registrasi, login, dan kepemilikan catatan."""

import os
import tempfile

# Set DATABASE_URL sebelum app diimpor agar engine memakai SQLite sementara,
# bukan PostgreSQL lokal.
_TEST_DB = os.path.join(tempfile.gettempdir(), "aegis_vault_auth_test.db")
os.environ["DATABASE_URL"] = f"sqlite:///{_TEST_DB}"
os.environ.setdefault("JWT_SECRET", "test-secret-aegisvault-0123456789abcdef")
os.environ.setdefault("ALLOW_SIGNUP", "1")

# pyrefly: ignore[missing-import]
import pytest
# pyrefly: ignore[missing-import]
from fastapi.testclient import TestClient

from app.database import Base, engine
from app.main import app

PASSWORD = "rahasia123"


@pytest.fixture(scope="module")
def client():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    with TestClient(app) as test_client:
        yield test_client


def register(client, username):
    res = client.post(
        "/api/auth/register", json={"username": username, "password": PASSWORD}
    )
    assert res.status_code == 201, res.text
    return res.json()["access_token"]


def auth(token):
    return {"Authorization": f"Bearer {token}"}


def make_note(client, token, title="Catatan Rahasia"):
    res = client.post(
        "/api/notes",
        headers=auth(token),
        json={
            "title": title,
            "ciphertext": "KHOOR ZRUOG",
            "cipher_algorithm": "caesar",
            "raw_key": 3,
        },
    )
    assert res.status_code == 201, res.text
    return res.json()


def test_register_returns_token_and_me(client):
    token = register(client, "alice")

    me = client.get("/api/auth/me", headers=auth(token))
    assert me.status_code == 200
    assert me.json()["username"] == "alice"


def test_duplicate_username_rejected(client):
    register(client, "bob")
    res = client.post(
        "/api/auth/register", json={"username": "bob", "password": PASSWORD}
    )
    assert res.status_code == 409


def test_login_returns_token(client):
    register(client, "carol")
    res = client.post(
        "/api/auth/login", json={"username": "carol", "password": PASSWORD}
    )
    assert res.status_code == 200
    assert res.json()["access_token"]


def test_wrong_password_rejected(client):
    register(client, "dave")
    res = client.post(
        "/api/auth/login", json={"username": "dave", "password": "salah-sekali"}
    )
    assert res.status_code == 401


def test_short_password_rejected(client):
    res = client.post(
        "/api/auth/register", json={"username": "eve", "password": "pendek"}
    )
    assert res.status_code == 422


def test_notes_require_authentication(client):
    assert client.get("/api/notes").status_code == 401
    assert client.get("/api/auth/me").status_code == 401
    res = client.post(
        "/api/notes",
        json={"title": "Tanpa Login", "ciphertext": "ABC", "cipher_algorithm": "caesar"},
    )
    assert res.status_code == 401


def test_notes_are_scoped_per_user(client):
    alice_token = register(client, "alice_scope")
    bob_token = register(client, "bob_scope")

    alice_note = make_note(client, alice_token, title="Milik Alice")

    assert len(client.get("/api/notes", headers=auth(alice_token)).json()) == 1
    assert client.get("/api/notes", headers=auth(bob_token)).json() == []


def test_user_cannot_read_other_users_note(client):
    alice_token = register(client, "alice_read")
    bob_token = register(client, "bob_read")
    note = make_note(client, alice_token, title="Rahasia Alice")

    res = client.get(f"/api/notes/{note['id']}", headers=auth(bob_token))
    assert res.status_code == 404


def test_user_cannot_delete_other_users_note(client):
    alice_token = register(client, "alice_delete")
    bob_token = register(client, "bob_delete")
    note = make_note(client, alice_token, title="Jangan Dihapus")

    res = client.delete(f"/api/notes/{note['id']}", headers=auth(bob_token))
    assert res.status_code == 404

    # Catatan Alice harus tetap ada.
    still_there = client.get(f"/api/notes/{note['id']}", headers=auth(alice_token))
    assert still_there.status_code == 200


def test_crypto_endpoints_require_authentication(client):
    assert (
        client.post(
            "/api/crypto/encrypt",
            json={"algorithm": "caesar", "plaintext": "HELLO", "key": 3},
        ).status_code
        == 401
    )
    assert (
        client.post(
            "/api/crypto/decrypt",
            json={"algorithm": "caesar", "ciphertext": "KHOOR", "key": 3},
        ).status_code
        == 401
    )
    assert client.get("/api/crypto/random-hill-key?size=2").status_code == 401


def test_decrypt_rejects_other_users_note(client):
    alice_token = register(client, "alice_crypto")
    bob_token = register(client, "bob_crypto")
    note = make_note(client, alice_token, title="Rahasia Crypto")

    res = client.post(
        "/api/crypto/decrypt",
        headers=auth(bob_token),
        json={
            "algorithm": "caesar",
            "ciphertext": "KHOOR ZRUOG",
            "key": 3,
            "note_id": note["id"],
        },
    )
    assert res.status_code == 404


def test_decrypt_checks_key_hash_for_owner(client):
    token = register(client, "carol_crypto")
    note = make_note(client, token, title="Milik Carol")

    wrong = client.post(
        "/api/crypto/decrypt",
        headers=auth(token),
        json={
            "algorithm": "caesar",
            "ciphertext": "KHOOR ZRUOG",
            "key": 5,
            "note_id": note["id"],
        },
    )
    assert wrong.status_code == 403

    right = client.post(
        "/api/crypto/decrypt",
        headers=auth(token),
        json={
            "algorithm": "caesar",
            "ciphertext": "KHOOR ZRUOG",
            "key": 3,
            "note_id": note["id"],
        },
    )
    assert right.status_code == 200
    assert right.json()["plaintext"] == "HELLO WORLD"


def test_admin_reset_disabled_when_token_not_configured(client, monkeypatch):
    monkeypatch.delenv("ADMIN_RESET_TOKEN", raising=False)
    register(client, "frank_off")
    res = client.post(
        "/api/auth/admin-reset-password",
        json={"username": "frank_off", "new_password": "passwordBaru1"},
    )
    assert res.status_code == 403


def test_admin_reset_rejects_wrong_token(client, monkeypatch):
    monkeypatch.setenv("ADMIN_RESET_TOKEN", "token-admin-uji")
    register(client, "gina_wrong")
    res = client.post(
        "/api/auth/admin-reset-password",
        headers={"X-Admin-Token": "token-salah"},
        json={"username": "gina_wrong", "new_password": "passwordBaru1"},
    )
    assert res.status_code == 403


def test_admin_reset_swaps_password(client, monkeypatch):
    monkeypatch.setenv("ADMIN_RESET_TOKEN", "token-admin-uji")
    register(client, "hilda_reset")

    res = client.post(
        "/api/auth/admin-reset-password",
        headers={"X-Admin-Token": "token-admin-uji"},
        json={"username": "hilda_reset", "new_password": "passwordBaru1"},
    )
    assert res.status_code == 200
    assert res.json()["username"] == "hilda_reset"

    old = client.post(
        "/api/auth/login", json={"username": "hilda_reset", "password": PASSWORD}
    )
    assert old.status_code == 401

    new = client.post(
        "/api/auth/login",
        json={"username": "hilda_reset", "password": "passwordBaru1"},
    )
    assert new.status_code == 200


def test_admin_reset_unknown_user_returns_404(client, monkeypatch):
    monkeypatch.setenv("ADMIN_RESET_TOKEN", "token-admin-uji")
    res = client.post(
        "/api/auth/admin-reset-password",
        headers={"X-Admin-Token": "token-admin-uji"},
        json={"username": "tidak_ada_orang", "new_password": "passwordBaru1"},
    )
    assert res.status_code == 404


