import pytest
import db


@pytest.fixture(autouse=True)
def dades_aillades(tmp_path, monkeypatch):
    monkeypatch.setattr(db, "DATA_FILE", str(tmp_path / "cartas.json"))
    db.cartes.clear()
    db.cartes.extend([
        {"id": 1, "remitent": "Maria", "destinatari": "Joan", "contingut": "Hola, com estàs?", "personatge": "Einstein"},
        {"id": 2, "remitent": "Joan", "destinatari": "Maria", "contingut": "T'escric des del passat.", "personatge": "Frida"},
    ])
    db.guardar_cartes(db.cartes)
    yield
