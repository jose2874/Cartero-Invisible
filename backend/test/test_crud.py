import pytest
import db
from main import app
from httpx import ASGITransport, AsyncClient


@pytest.fixture(autouse=True)
def assegurar_carta_7():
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

@pytest.mark.asyncio
async def test_update_carta():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        payload = {"remitent": "Nou", "destinatari": "Nou", "contingut": "Nou", "personatge": "Nou"}
        response = await ac.put("/cartas/7", json=payload)
        assert response.status_code == 200
        assert response.json()["remitent"] == "Nou"

@pytest.mark.asyncio
async def test_update_carta_not_found():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        payload = {"remitent": "X", "destinatari": "X", "contingut": "X", "personatge": "X"}
        response = await ac.put("/cartas/999", json=payload)
        assert response.status_code == 404
