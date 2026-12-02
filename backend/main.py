import os

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# S'ha de carregar abans d'importar els routers que consulten GEMINI_API_KEY.
load_dotenv()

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


@app.get("/")
def root():
    return {"missatge": "Hola, món!"}


@app.get("/config")
def config():
    return {"debug": DEBUG, "ia_configurada": bool(GEMINI_API_KEY)}
