import pytest
import json
from main import app
from httpx import ASGITransport, AsyncClient

@pytest.mark.asyncio
async def test_get_carta_not_found():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/cartas/999")
        assert response.status_code == 404
        assert response.json()["detail"] == "Carta no trobada"

@pytest.mark.asyncio
async def test_post_carta_invalid():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        payload = {"remitent": "Pau"}   # falten camps obligatoris
        response = await ac.post("/cartas", json=payload)
        assert response.status_code == 422

@pytest.mark.asyncio
async def test_post_contingut_buit():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        payload = {"remitent": "Pau", "destinatari": "Anna", "contingut": "   ", "personatge": "Einstein"}
        response = await ac.post("/cartas", json=payload)
        assert response.status_code == 422

@pytest.mark.asyncio
async def test_delete_inexistent():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.delete("/cartas/999")
        assert response.status_code == 404
