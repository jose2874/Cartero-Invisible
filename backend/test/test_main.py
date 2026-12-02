import pytest
from httpx import ASGITransport, AsyncClient
from main import app

@pytest.mark.asyncio
async def test_root_mostra_el_frontend():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/")
        assert response.status_code == 200
        assert "El Cartero Invisible" in response.text


@pytest.mark.asyncio
async def test_frontend_serveix_pagines_i_assets():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        for path in ("/portada.html", "/css/style.css", "/js/app.js"):
            response = await ac.get(path)
            assert response.status_code == 200


@pytest.mark.asyncio
async def test_health():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/api/health")
        assert response.status_code == 200
        assert response.json() == {"missatge": "Hola, món!"}
