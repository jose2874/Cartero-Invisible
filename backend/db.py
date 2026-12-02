# backend/db.py
import json
import os

DATA_FILE = os.path.join(os.path.dirname(__file__), "cartas.json")

def cargar_cartes():
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    return []

def guardar_cartes(cartes):
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(cartes, f, indent=2, ensure_ascii=False)

# La llista compartida per tots els routers (es carrega un cop en arrencar)
cartes = cargar_cartes()

def nou_id():
    return max((c["id"] for c in cartes), default=0) + 1
