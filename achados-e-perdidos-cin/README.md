# Achados e Perdidos do CIn

Mural acadêmico para registrar e localizar itens perdidos ou encontrados no Centro de Informática da UFPE. É um miniprojeto individual do módulo Full Stack da Trilha. O recurso principal é o **anúncio**, com tipo, item, local, data, descrição e situação, além de hora, nome, e-mail e foto opcionais.

No mural, você pode publicar um anúncio, pesquisar por item ou local, filtrar por tipo, editar, marcar como resolvido e excluir. A aplicação começa com um banco vazio.

A hora se refere ao momento em que o objeto foi perdido ou encontrado. Quem preencher o nome ou o e-mail compartilha esses dados com as pessoas que acessam o mural. Quando preenchido, o e-mail aparece como texto selecionável no anúncio.

A foto pode ser JPG, PNG ou WebP de até 5 MB. Ela aparece no cartão do anúncio e pode ser trocada ou removida na edição. A API valida a imagem, redimensiona fotos maiores para até 1600 px por lado e guarda um JPEG sem os metadados do arquivo original no SQLite.

## Como rodar no Windows

Use Python 3.10 ou superior e Node.js 22.12 ou superior. Execute os comandos abaixo no PowerShell, a partir da pasta do projeto.

**API, no primeiro terminal**

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn main:app --reload
```

**Interface, em outro terminal**

```powershell
cd frontend
npm install
npm run dev
```

Abra [o mural](http://127.0.0.1:5173). A API roda na porta 8000 e a documentação interativa fica em [Swagger](http://127.0.0.1:8000/docs). O Vite encaminha os pedidos para `/api` à API.

Em Linux ou macOS, use `python3 -m venv .venv` e substitua `.\.venv\Scripts\python.exe` por `./.venv/bin/python`.

### Demonstração

Na pasta `backend`, execute `.\.venv\Scripts\python.exe demo.py` para inserir três anúncios fictícios em um banco vazio. Execute esse comando antes de abrir o mural, ou recarregue o mural depois. A demonstração usa um ambiente local, com edição e exclusão disponíveis diretamente na interface.

Uma sequência curta para a apresentação é publicar um item, recarregar a página para mostrar que ele foi salvo, editar a situação para **Resolvido** e excluir o anúncio.

### Rodar com um único servidor

Depois de instalar as dependências, execute `npm run build` na pasta `frontend`. Inicie ou reinicie o Uvicorn na pasta `backend`. O FastAPI serve o mural compilado e a API em [http://127.0.0.1:8000](http://127.0.0.1:8000).

## Rotas

| Método | Rota | Resultado |
| --- | --- | --- |
| GET | `/api/anuncios` | Lista anúncios do mais recente ao mais antigo pela ordem de cadastro. |
| GET | `/api/anuncios/{id}` | Consulta um anúncio; retorna `404` se o ID não existir. |
| GET | `/api/anuncios/{id}/foto` | Retorna a foto em JPEG, ou `404` se o anúncio não tiver foto ou não existir. |
| POST | `/api/anuncios` | Cria um anúncio e retorna `201` e seu endereço no cabeçalho `Location`. |
| PUT | `/api/anuncios/{id}` | Atualiza os dados do anúncio. |
| DELETE | `/api/anuncios/{id}` | Exclui o anúncio e retorna `204`. |

Exemplo de JSON para a criação:

```json
{
  "tipo": "encontrei",
  "item": "Garrafa azul",
  "local": "Sala de aula",
  "data": "2026-12-04",
  "hora": "14:30",
  "nome": "Ana (exemplo)",
  "email": "ana@example.com",
  "descricao": "Garrafa metálica azul. Deixei na recepção."
}
```

A situação inicial é `aberto`. Na edição via `PUT`, envie os campos obrigatórios, incluindo `situacao`, que aceita `aberto` ou `resolvido`. Omitir `hora`, `nome` ou `email` preserva o valor anterior. Envie `null` ou uma string vazia para apagar um desses valores. O formato da hora é `HH:MM` em 24 horas. Pydantic valida os dados e a API retorna `422` para entradas inválidas. Consulta, edição e exclusão retornam `404` para IDs inexistentes.

Para anexar uma foto pela API, envie `foto_base64` com o conteúdo do arquivo codificado em Base64, sem o prefixo de data URL. No `PUT`, omita esse campo para manter a foto anterior ou envie `null` para removê-la. A resposta traz `foto_url` quando o anúncio tem imagem.

## Onde está cada parte

- `frontend/src/App.jsx` exibe o mural, a busca e os filtros. O formulário está em `DialogoAnuncio.jsx`, e `services/api.js` concentra os pedidos HTTP.
- `backend/main.py` contém as rotas do FastAPI. `anuncios.py` reúne os schemas Pydantic e o modelo SQLAlchemy.
- `backend/banco.py` abre uma sessão com o SQLite para cada requisição. O arquivo `backend/achados.sqlite3` é criado na primeira execução. Se o banco já existe, as novas colunas opcionais são adicionadas na inicialização, preservando os anúncios. A variável `ACHADOS_BANCO` permite usar outro arquivo em uma demonstração ou teste.

## Uso de IA

O ChatGPT ajudou a interpretar o enunciado da Trilha, definir o escopo e implementar o frontend, a API e o banco. O projeto foi organizado para que seja possível acompanhar na apresentação como o formulário envia os dados, como a API valida a entrada e como o SQLAlchemy grava o anúncio no SQLite.
