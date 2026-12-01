-- Atividade 2 · Parte 2: escreva uma consulta (SELECT) embaixo de cada marcador.
-- Não apague nem renomeie as linhas "-- Q1", "-- Q2"... os testes usam elas para achar cada resposta.
-- Selecione exatamente as colunas pedidas, na ordem pedida.

-- Q1 · Título e data de todos os eventos, do mais cedo para o mais tarde.
SELECT title, date
FROM events
ORDER BY date;

-- Q2 · Títulos dos eventos com capacidade de pelo menos 30 pessoas, em ordem alfabética.
SELECT title
FROM events
WHERE capacity >= 30
ORDER BY title;

-- Q3 · Nomes de quem está inscrito na "Oficina de Python", em ordem alfabética.
SELECT u.name
FROM users AS u
JOIN registrations AS r ON r.user_id = u.id
JOIN events AS e ON e.id = r.event_id
WHERE e.title = 'Oficina de Python'
ORDER BY u.name;

-- Q4 · Títulos dos eventos em que a Carla está inscrita, em ordem alfabética.
SELECT e.title
FROM events AS e
JOIN registrations AS r ON r.event_id = e.id
JOIN users AS u ON u.id = r.user_id
WHERE u.name = 'Carla'
ORDER BY e.title;

-- Q5 · Para cada evento com inscrições: o título e o número de inscritos,
--      do mais cheio para o mais vazio (empate: ordem alfabética do título).
SELECT e.title, COUNT(r.id) AS inscritos
FROM events AS e
JOIN registrations AS r ON r.event_id = e.id
GROUP BY e.id, e.title
ORDER BY inscritos DESC, e.title;
