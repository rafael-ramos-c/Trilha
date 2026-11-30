"""API de eventos do Trilha UFPE · Atividade 1.

Rode o servidor com:
    uvicorn app.main:app --reload

E abra a documentação interativa em http://127.0.0.1:8000/docs
"""
from datetime import date
from itertools import count

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="Eventos do Trilha")


class EventInput(BaseModel):
    """O contrato: o que o cliente precisa mandar para criar um evento."""

    title: str = Field(min_length=1, pattern=r"\S")
    date: date
    capacity: int = Field(gt=0)


# "Banco" em memória: um dicionário que liga o id ao evento.
# Ele some toda vez que o servidor reinicia (na Aula 8 isso vira um banco de verdade).
events = {
    1: {"id": 1, "title": "Oficina de Python", "date": date(2026, 10, 10), "capacity": 2},
}
next_event_id = count(max(events, default=0) + 1)


@app.get("/events")
def list_events():
    """Lista todos os eventos. Já está pronto: use como modelo."""
    return list(events.values())


@app.get("/events/{event_id}")
def get_event(event_id: int):
    event = events.get(event_id)
    if event is None:
        raise HTTPException(status_code=404, detail="Evento não encontrado")
    return event


@app.post("/events", status_code=201)
def create_event(event: EventInput):
    event_id = next(next_event_id)
    created_event = {"id": event_id, **event.model_dump()}
    events[event_id] = created_event
    return created_event


@app.delete("/events/{event_id}", status_code=204)
def delete_event(event_id: int):
    if events.pop(event_id, None) is None:
        raise HTTPException(status_code=404, detail="Evento não encontrado")
