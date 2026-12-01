# Aula 8 · Atividade 2 de Full Stack

A atividade modela eventos, usuários e inscrições em SQLite. O esquema valida a capacidade e impede que a mesma pessoa se inscreva duas vezes no mesmo evento. As cinco consultas filtram eventos, cruzam tabelas com `JOIN` e contam inscrições por evento.

- [Esquema](atividade-2/schema.sql)
- [Dados de exemplo](atividade-2/dados.sql)
- [Consultas Q1 a Q5](atividade-2/consultas.sql)

## Como testar

Na pasta `aula8codigo`, instale o pytest no seu ambiente Python e rode a suíte oficial.

```powershell
python -m pip install pytest
python -m pytest tests/test_sql.py
```

Para testar no [SQLite Online](https://sqliteonline.com), selecione SQLite, rode `PRAGMA foreign_keys = ON;` e execute `schema.sql`, `dados.sql` e `consultas.sql`, nessa ordem.

[Enunciado original](https://github.com/TrilhaUFPE/trilhaufpe-fullstack/tree/main/atividade-2)
