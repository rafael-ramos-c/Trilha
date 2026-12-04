from datetime import date
from enum import Enum
from typing import Annotated

from pydantic import BaseModel, ConfigDict, StringConstraints, field_validator
from sqlalchemy import CheckConstraint, String
from sqlalchemy.orm import Mapped, mapped_column

from banco import Base


class Tipo(str, Enum):
    PERDI = "perdi"
    ENCONTREI = "encontrei"


class Situacao(str, Enum):
    ABERTO = "aberto"
    RESOLVIDO = "resolvido"


class Anuncio(Base):
    __tablename__ = "anuncios"
    __table_args__ = (
        CheckConstraint("tipo IN ('perdi', 'encontrei')"),
        CheckConstraint("situacao IN ('aberto', 'resolvido')"),
        {"sqlite_autoincrement": True},
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    tipo: Mapped[str] = mapped_column(String(12))
    item: Mapped[str] = mapped_column(String(80))
    local: Mapped[str] = mapped_column(String(100))
    data: Mapped[date]
    hora: Mapped[str | None] = mapped_column(String(5))
    nome: Mapped[str | None] = mapped_column(String(100))
    email: Mapped[str | None] = mapped_column(String(254))
    descricao: Mapped[str] = mapped_column(String(400))
    situacao: Mapped[str] = mapped_column(String(12))


class DadosAnuncio(BaseModel):
    model_config = ConfigDict(extra="forbid")

    tipo: Tipo
    item: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=80)]
    local: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=100)]
    data: date
    hora: Annotated[str, StringConstraints(pattern=r"^([01][0-9]|2[0-3]):[0-5][0-9]$")] | None = None
    nome: Annotated[str, StringConstraints(max_length=100)] | None = None
    email: Annotated[
        str,
        StringConstraints(max_length=254, pattern=r"^[^\s@<>]+@[^\s@<>.]+(?:\.[^\s@<>.]+)+$"),
    ] | None = None
    descricao: Annotated[str, StringConstraints(strip_whitespace=True, min_length=5, max_length=400)]

    @field_validator("hora", "nome", "email", mode="before")
    @classmethod
    def normalizar_opcional(cls, valor):
        if isinstance(valor, str):
            return valor.strip() or None
        return valor


class NovoAnuncio(DadosAnuncio):
    situacao: Situacao = Situacao.ABERTO


class AnuncioEditado(DadosAnuncio):
    situacao: Situacao


class AnuncioResposta(AnuncioEditado):
    model_config = ConfigDict(from_attributes=True)
    id: int
