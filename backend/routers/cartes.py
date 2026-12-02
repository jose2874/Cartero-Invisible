# backend/routers/cartes.py
from fastapi import APIRouter, HTTPException, Request
import db
from models import Carta

router = APIRouter(prefix="/cartas", tags=["Cartes"]) 

@router.get("")                    # → GET /cartas
def llistar_cartes(limit: int = 100, offset: int = 0, personatge: str | None = None):
    llista = db.cartes
    if personatge:
        llista = [c for c in llista if c["personatge"] == personatge]
    return llista[offset:offset + limit]

@router.get("/{id}")               # → GET /cartas/{id}
def obtenir_carta(id: int):
    for c in db.cartes:
        if c["id"] == id:
            return c
    raise HTTPException(status_code=404, detail="Carta no trobada")

@router.post("", status_code=201)  # → POST /cartas
def crear_carta(carta: Carta, request: Request):
    if not carta.contingut.strip():          # Pydantic accepta «   »; aquí el rebutgem
        raise HTTPException(status_code=422, detail="El contingut no pot estar buit")
    nova_carta = carta.model_dump()
    nova_carta["id"] = db.nou_id()
    nova_carta["usuari_id"] = request.cookies.get("usuari_id") or carta.usuari_id
    db.cartes.append(nova_carta)
    db.guardar_cartes(db.cartes)
    return nova_carta

@router.put("/{id}")               # → PUT /cartas/{id}
def actualitzar_carta(id: int, carta: Carta):
    if not carta.contingut.strip():
        raise HTTPException(status_code=422, detail="El contingut no pot estar buit")
    for i, c in enumerate(db.cartes):
        if c["id"] == id:
            db.cartes[i] = {**c, **carta.model_dump(exclude_unset=True), "id": id}
            db.guardar_cartes(db.cartes)
            return db.cartes[i]
    raise HTTPException(status_code=404, detail="Carta no trobada")

@router.delete("/{id}", status_code=204)   # → DELETE /cartas/{id}
def eliminar_carta(id: int):
    for c in db.cartes:
        if c["id"] == id:
            db.cartes.remove(c)
            db.guardar_cartes(db.cartes)
            return
    raise HTTPException(status_code=404, detail="Carta no trobada")
