const anuncios = '/api/anuncios';

async function requisicao(caminho, opcoes) {
  let resposta;
  try {
    resposta = await fetch(caminho, opcoes);
  } catch (erro) {
    if (erro.name === 'AbortError') throw erro;
    throw new Error('Sem conexão com a API. Tente novamente.');
  }

  if (!resposta.ok) {
    const corpo = await resposta.json().catch(() => null);
    if (resposta.status === 422) {
      const detalhe = typeof corpo?.detail === 'string' && corpo.detail;
      throw new Error(detalhe || 'Revise os campos e preencha os dados do anúncio.');
    }
    throw new Error(corpo?.detail || 'O mural está indisponível. Tente novamente.');
  }

  if (resposta.status === 204) return;
  return resposta.json();
}

function enviar(caminho, method, dados) {
  return requisicao(caminho, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados),
  });
}

export function listarAnuncios(signal) {
  return requisicao(anuncios, { signal });
}

export function salvarAnuncio(dados, id) {
  if (id) return enviar(anuncios + '/' + id, 'PUT', dados);
  return enviar(anuncios, 'POST', dados);
}

export function excluirAnuncio(id) {
  return requisicao(anuncios + '/' + id, { method: 'DELETE' });
}
