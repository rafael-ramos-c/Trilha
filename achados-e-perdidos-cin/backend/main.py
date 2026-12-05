from contextlib import asynccontextmanager
from hashlib import sha256
from pathlib import Path
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Response, status
from fastapi.staticfiles import StaticFiles
from sqlalchemy import select
from sqlalchemy.orm import Session

from anuncios import RECURSO, Anuncio, AnuncioEditado, AnuncioResposta, NovoAnuncio
from banco import obter_sessao, preparar_banco
from fotos import normalizar_foto


@asynccontextmanager
async def lifespan(_app: FastAPI):
    preparar_banco()
    yield


app = FastAPI(title="Achados e Perdidos do CIn", lifespan=lifespan)
Sessao = Annotated[Session, Depends(obter_sessao)]
NAO_ENCONTRADO = {404: {"description": "Anúncio não encontrado"}}


def buscar_anuncio(anuncio_id: int, sessao: Session) -> Anuncio:
    anuncio = sessao.get(Anuncio, anuncio_id)
    if anuncio is None:
        raise HTTPException(status_code=404, detail="Anúncio não encontrado.")
    return anuncio


def atualizar_foto(anuncio: Anuncio, foto_base64: str | None):
    try:
        foto = normalizar_foto(foto_base64) if foto_base64 is not None else None
    except ValueError as erro:
        raise HTTPException(status_code=422, detail=str(erro)) from erro
    anuncio.foto = foto
    anuncio.foto_versao = sha256(foto).hexdigest() if foto is not None else None


@app.get(RECURSO, response_model=list[AnuncioResposta])
def listar_anuncios(sessao: Sessao):
    return sessao.scalars(select(Anuncio).order_by(Anuncio.id.desc())).all()


@app.get(RECURSO + "/{anuncio_id}", response_model=AnuncioResposta, responses=NAO_ENCONTRADO)
def consultar_anuncio(anuncio_id: int, sessao: Sessao):
    return buscar_anuncio(anuncio_id, sessao)


@app.get(RECURSO + "/{anuncio_id}/foto", response_class=Response, responses={
    200: {"content": {"image/jpeg": {}}},
    404: {"description": "Foto não encontrada"},
})
def consultar_foto(anuncio_id: int, sessao: Sessao):
    foto = sessao.scalar(select(Anuncio.foto).where(Anuncio.id == anuncio_id))
    if foto is None:
        raise HTTPException(status_code=404, detail="Foto não encontrada.")
    return Response(foto, media_type="image/jpeg", headers={
        "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff",
    })


@app.post(RECURSO, response_model=AnuncioResposta, status_code=status.HTTP_201_CREATED)
def criar_anuncio(dados: NovoAnuncio, resposta: Response, sessao: Sessao):
    anuncio = Anuncio(**dados.model_dump(exclude={"foto_base64"}))
    atualizar_foto(anuncio, dados.foto_base64)
    sessao.add(anuncio)
    sessao.commit()
    sessao.refresh(anuncio)
    resposta.headers["Location"] = f"{RECURSO}/{anuncio.id}"
    return anuncio


@app.put(RECURSO + "/{anuncio_id}", response_model=AnuncioResposta, responses=NAO_ENCONTRADO)
def editar_anuncio(anuncio_id: int, dados: AnuncioEditado, sessao: Sessao):
    anuncio = buscar_anuncio(anuncio_id, sessao)
    if "foto_base64" in dados.model_fields_set:
        atualizar_foto(anuncio, dados.foto_base64)
    for campo, valor in dados.model_dump(exclude_unset=True, exclude={"foto_base64"}).items():
        setattr(anuncio, campo, valor)
    sessao.commit()
    sessao.refresh(anuncio)
    return anuncio


@app.delete(RECURSO + "/{anuncio_id}", status_code=status.HTTP_204_NO_CONTENT, responses=NAO_ENCONTRADO)
def excluir_anuncio(anuncio_id: int, sessao: Sessao):
    anuncio = buscar_anuncio(anuncio_id, sessao)
    sessao.delete(anuncio)
    sessao.commit()


# O Vite atende a interface durante o desenvolvimento. Após o build,
# o FastAPI pode servir o mural e a API pelo mesmo endereço.
frontend = Path(__file__).resolve().parents[1] / "frontend" / "dist"
if (frontend / "index.html").is_file():
    app.mount("/", StaticFiles(directory=frontend, html=True), name="mural")
