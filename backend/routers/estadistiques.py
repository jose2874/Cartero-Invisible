import os
from collections import Counter
from fastapi import APIRouter
import db

router = APIRouter(prefix="/estadistiques", tags=["Estadístiques"])

def calcular_estadistiques(cartes: list[dict]) -> dict:
    """Funció pura: rep la llista de cartes i retorna les xifres. No toca ni el fitxer ni HTTP."""
    personatges = Counter(c["personatge"] for c in cartes if c.get("personatge"))
    socis = {c["usuari_id"] for c in cartes if c.get("usuari_id")}
    paraules = [len(c.get("contingut", "").split()) for c in cartes]
    return {
        "total_cartes": len(cartes),
        "total_personatges": len(personatges),
        "total_usuaris": len(socis),
        "paraules_mitjanes": round(sum(paraules) / len(paraules)) if paraules else 0,
        "personatges": [{"nom": nom, "cartes": n} for nom, n in personatges.most_common(5)],
    }

@router.get("")  # → GET /estadistiques
def estadistiques():
    dades = calcular_estadistiques(db.cartes)
    dades["ia_configurada"] = bool(os.getenv("GEMINI_API_KEY"))
    return dades
