import pytest
import json
import db
from main import app
from httpx import ASGITransport, AsyncClient


@pytest.fixture(autouse=True)
def assegurar_carta_7():
    dades_originals = [dict(carta) for carta in db.cartes]
    if not any(carta["id"] == 7 for carta in db.cartes):
        db.cartes.append({
            "id": 7,
            "remitent": "Test",
            "destinatari": "Test",
            "contingut": "Test",
            "personatge": "Test",
            "usuari_id": None,
        })
        db.guardar_cartes(db.cartes)
    yield
    db.cartes[:] = dades_originals
    db.guardar_cartes(db.cartes)

@pytest.mark.asyncio
async def test_persistencia_post():
    with open(db.DATA_FILE, "r", encoding="utf-8") as f:
        dades_abans = json.load(f)

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        payload = {"remitent": "Test", "destinatari": "Test", "contingut": "Test", "personatge": "Test"}
        await ac.post("/cartas", json=payload)

    with open(db.DATA_FILE, "r", encoding="utf-8") as f:
        dades_despres = json.load(f)

    assert len(dades_despres) == len(dades_abans) + 1

@pytest.mark.asyncio
async def test_delete_carta():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.delete("/cartas/7")
        assert response.status_code == 204

    with open(db.DATA_FILE, "r", encoding="utf-8") as f:
        dades = json.load(f)
    assert not any(c["id"] == 7 for c in dades)
