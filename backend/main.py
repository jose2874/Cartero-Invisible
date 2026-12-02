import os
import sys
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Vercel imports this module as backend.main, while local development may run
# it as main from inside backend/.
BACKEND_DIR = str(Path(__file__).resolve().parent)
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

load_dotenv(Path(BACKEND_DIR) / ".env")

from routers import cartes, estadistiques, ia, usuaris

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
DEBUG = os.getenv("DEBUG", "False").lower() == "true"

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5500", "http://localhost:5500"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(cartes.router)
app.include_router(usuaris.router)
app.include_router(ia.router)
app.include_router(estadistiques.router)


@app.get("/api/health")
def health():
    return {"missatge": "Hola, món!"}


@app.get("/config")
def config():
    return {"debug": DEBUG, "ia_configurada": bool(GEMINI_API_KEY)}


app.frontend("/", directory=Path(BACKEND_DIR).parent / "frontend")
