from pathlib import Path
import os

from sqlalchemy import URL, create_engine
from sqlalchemy import inspect
from sqlalchemy.orm import DeclarativeBase, Session

CAMINHO_BANCO = Path(
    os.environ.get("ACHADOS_BANCO", Path(__file__).with_name("achados.sqlite3"))
).resolve()

engine = create_engine(URL.create("sqlite", database=str(CAMINHO_BANCO)))


class Base(DeclarativeBase):
    pass


def preparar_banco():
    with engine.begin() as conexao:
        # Serializa a atualização se dois processos abrirem o mesmo banco.
        conexao.exec_driver_sql("BEGIN IMMEDIATE")
        Base.metadata.create_all(conexao)
        tabela = Base.metadata.tables["anuncios"]
        existentes = {coluna["name"] for coluna in inspect(conexao).get_columns(tabela.name)}
        for nome in ("hora", "nome", "email", "foto", "foto_versao"):
            if nome not in existentes:
                tipo = tabela.c[nome].type.compile(dialect=conexao.dialect)
                conexao.exec_driver_sql(f"ALTER TABLE anuncios ADD COLUMN {nome} {tipo}")


def obter_sessao():
    with Session(engine) as sessao:
        yield sessao
