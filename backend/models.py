# backend/models.py
from pydantic import BaseModel, Field

class Carta(BaseModel):
    remitent: str = Field(min_length=1)
    destinatari: str = Field(min_length=1)
    contingut: str = Field(min_length=1)
    personatge: str = ""
    usuari_id: str | None = None
