# Aula 7 · API de eventos em memória

Atividade 1 do módulo Full Stack da Trilha UFPE. A API usa FastAPI e Pydantic e guarda eventos em um dicionário. Os dados voltam ao estado inicial quando o servidor reinicia.

## Como executar

Na pasta `aula7codigo`, rode:

```powershell
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe -m pytest tests/test_api.py
.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

Com o servidor em execução, abra a [documentação interativa no Swagger](http://127.0.0.1:8000/docs).

| Método | Rota | Resposta |
| --- | --- | --- |
| GET | `/events` | 200 com a lista de eventos |
| GET | `/events/{event_id}` | 200 com o evento ou 404 se ele não existir |
| POST | `/events` | 201 com o novo evento ou 422 para dados inválidos |
| DELETE | `/events/{event_id}` | 204 sem corpo ou 404 se o evento não existir |

Para criar um evento, envie um título com pelo menos um caractere que não seja espaço em branco, uma data no formato `AAAA-MM-DD` e uma capacidade inteira maior que zero.

```json
{"title": "Oficina de FastAPI", "date": "2026-12-03", "capacity": 30}
```

[Repositório original da atividade](https://github.com/TrilhaUFPE/trilhaufpe-fullstack)
