from fastapi import APIRouter, HTTPException, Request, Response

import db

router = APIRouter(tags=["Usuaris"])


@router.post("/login")
def login_simulat(nom_usuari: str, response: Response):
    response.set_cookie(
        key="usuari_id",
        value=nom_usuari,
        max_age=30 * 24 * 60 * 60,
        path="/",
    )
    return {"missatge": f"Benvingut, {nom_usuari}!"}


@router.get("/perfil")
def perfil(request: Request):
    usuari = request.cookies.get("usuari_id")
    if not usuari:
        raise HTTPException(status_code=401, detail="No hi ha sessió activa")

    cartes_usuari = [carta for carta in db.cartes if carta.get("usuari_id") == usuari]
    return {"usuari_id": usuari, "cartes": cartes_usuari}


@router.delete("/logout")
def logout(response: Response):
    response.delete_cookie(key="usuari_id", path="/")
    return {"missatge": "Sessió tancada"}