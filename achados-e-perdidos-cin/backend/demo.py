from datetime import date, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from anuncios import Anuncio, Situacao, Tipo
from banco import engine, preparar_banco


def criar_exemplos():
    preparar_banco()
    hoje = date.today()

    with Session(engine) as sessao:
        if sessao.scalar(select(Anuncio.id).limit(1)) is not None:
            print("O mural já tem anúncios. Os exemplos exigem um banco vazio.")
            return

        sessao.add_all([
            Anuncio(
                tipo=Tipo.ENCONTREI, item="Fone de ouvido", local="Área de convivência",
                data=hoje - timedelta(days=2),
                descricao="Encontrei perto dos bancos. O item já foi entregue ao dono.",
                situacao=Situacao.RESOLVIDO,
            ),
            Anuncio(
                tipo=Tipo.PERDI, item="Estojo preto", local="Corredor dos laboratórios",
                data=hoje - timedelta(days=1),
                descricao="Estojo pequeno com zíper. Se encontrar, deixe na recepção.",
                situacao=Situacao.ABERTO,
            ),
            Anuncio(
                tipo=Tipo.ENCONTREI, item="Garrafa azul", local="Sala de aula",
                data=hoje, descricao="Garrafa metálica azul. Deixei na recepção.",
                hora="14:30", nome="Ana (exemplo)", email="ana@example.com",
                situacao=Situacao.ABERTO,
            ),
        ])
        sessao.commit()
        print("Três anúncios fictícios adicionados.")


if __name__ == "__main__":
    criar_exemplos()
