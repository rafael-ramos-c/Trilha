from datetime import date
from enum import Enum
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, computed_field, field_validator
from sqlalchemy import CheckConstraint, LargeBinary, String
from sqlalchemy.orm import Mapped, mapped_column

from banco import Base

RECURSO = "/api/anuncios"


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
    foto: Mapped[bytes | None] = mapped_column(LargeBinary, deferred=True)
    foto_versao: Mapped[str | None] = mapped_column(String(64))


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


class DadosComFoto(DadosAnuncio):
    foto_base64: str | None = Field(
        default=None, description="Foto JPG, PNG ou WebP de até 5 MB codificada em base64."
    )


class NovoAnuncio(DadosComFoto):
    situacao: Situacao = Situacao.ABERTO


class AnuncioEditado(DadosComFoto):
    situacao: Situacao


class AnuncioResposta(DadosAnuncio):
    model_config = ConfigDict(from_attributes=True)
    id: int
    situacao: Situacao
    foto_versao: str | None = Field(exclude=True)

    @computed_field
    @property
    def foto_url(self) -> str | None:
        if self.foto_versao:
            return f"{RECURSO}/{self.id}/foto?v={self.foto_versao}"
        return None
