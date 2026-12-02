import pytest
from httpx import ASGITransport, AsyncClient

from main import app


@pytest.mark.asyncio
async def test_swagger_documenta_els_routers_amb_prefixos_i_tags():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        docs = await ac.get("/docs")
        openapi = await ac.get("/openapi.json")

    assert docs.status_code == 200
    assert openapi.status_code == 200
    paths = openapi.json()["paths"]

    assert paths["/cartas"]["get"]["tags"] == ["Cartes"]
    assert paths["/cartas"]["post"]["tags"] == ["Cartes"]
    assert paths["/cartas/{id}"]["get"]["tags"] == ["Cartes"]
    assert paths["/cartas/{id}"]["put"]["tags"] == ["Cartes"]
    assert paths["/cartas/{id}"]["delete"]["tags"] == ["Cartes"]

    assert paths["/login"]["post"]["tags"] == ["Usuaris"]
    assert paths["/perfil"]["get"]["tags"] == ["Usuaris"]
    assert paths["/logout"]["delete"]["tags"] == ["Usuaris"]
