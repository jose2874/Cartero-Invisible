import pytest
from httpx import ASGITransport, AsyncClient

from main import app
from routers import ia
from routers.estadistiques import calcular_estadistiques


def test_calcular_estadistiques():
    cartes = [
        {"personatge": "Einstein", "usuari_id": "a", "contingut": "Una carta curta"},
        {"personatge": "Einstein", "usuari_id": "a", "contingut": "Una altra carta amb més paraules"},
        {"personatge": "Frida", "contingut": "Hola"},
    ]

    dades = calcular_estadistiques(cartes)

    assert dades["total_cartes"] == 3
    assert dades["total_personatges"] == 2
    assert dades["total_usuaris"] == 1
    assert dades["paraules_mitjanes"] == 3
    assert dades["personatges"][0] == {"nom": "Einstein", "cartes": 2}


@pytest.mark.asyncio
async def test_estadistiques_endpoint():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/estadistiques")

    assert response.status_code == 200
    assert set(("total_cartes", "total_personatges", "total_usuaris", "paraules_mitjanes", "personatges", "ia_configurada")) <= set(response.json())


@pytest.mark.asyncio
async def test_ia_sense_clau(monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.post(
            "/ia/resposta",
            json={"personatge": "Einstein", "carta": "Hola"},
        )

    assert response.status_code == 500
    assert "GEMINI_API_KEY" in response.json()["detail"]


@pytest.mark.asyncio
async def test_ia_resposta(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "clau-prova")
    monkeypatch.setattr(
        ia,
        "obtenir_resposta_personatge",
        lambda personatge, carta: f"Resposta de {personatge}",
    )
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.post(
            "/ia/resposta",
            json={"personatge": "Einstein", "carta": "Hola"},
        )

    assert response.status_code == 200
    assert response.json() == {"resposta": "Resposta de Einstein"}
