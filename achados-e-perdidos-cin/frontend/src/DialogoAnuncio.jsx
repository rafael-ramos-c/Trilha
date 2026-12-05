import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

const limiteFoto = 5 * 1024 * 1024;
const tiposFoto = ['image/jpeg', 'image/png', 'image/webp'];

function dataLocal() {
  const hoje = new Date();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const dia = String(hoje.getDate()).padStart(2, '0');
  return hoje.getFullYear() + '-' + mes + '-' + dia;
}

function lerFoto(arquivo) {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onload = () => resolve(leitor.result.split(',')[1]);
    leitor.onerror = () => reject(new Error('Não foi possível ler a foto. Escolha o arquivo novamente.'));
    leitor.readAsDataURL(arquivo);
  });
}

export default function DialogoAnuncio({ modo, anuncio, fechar, confirmar }) {
  const janela = useRef(null);
  const campoFoto = useRef(null);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const [foto, setFoto] = useState();
  const fotoVisivel = foto === null ? null : foto?.url ?? anuncio?.foto_url;
  const excluindo = modo === 'excluir';
  const editando = modo === 'editar';
  const titulo = excluindo ? 'Excluir anúncio?' : editando ? 'Editar anúncio' : 'Novo anúncio';
  const rotuloConfirmar = excluindo ? 'Excluir anúncio' : editando ? 'Salvar alterações' : 'Publicar anúncio';

  useEffect(() => {
    const elemento = janela.current;
    elemento.showModal();
    return () => elemento.close();
  }, []);

  useEffect(() => {
    if (foto?.url) return () => URL.revokeObjectURL(foto.url);
  }, [foto]);

  function escolherFoto(evento) {
    const arquivo = evento.target.files[0];
    if (!arquivo) return;
    if (arquivo.size > limiteFoto) {
      evento.target.value = '';
      setErro('A foto precisa ter até 5 MB.');
      return;
    }
    if (arquivo.type && !tiposFoto.includes(arquivo.type)) {
      evento.target.value = '';
      setErro('Escolha uma foto em JPG, PNG ou WebP.');
      return;
    }
    setErro('');
    setFoto({ arquivo, url: URL.createObjectURL(arquivo) });
  }

  async function enviar(evento) {
    evento.preventDefault();
    if (ocupado) return;

    const dados = Object.fromEntries(new FormData(evento.currentTarget));
    setOcupado(true);
    setErro('');

    try {
      if (foto === null) dados.foto_base64 = null;
      if (foto) dados.foto_base64 = await lerFoto(foto.arquivo);
      await confirmar(dados);
    } catch (falha) {
      setErro(falha.message);
      setOcupado(false);
    }
  }

  return (
    <dialog ref={janela} className="dialogo" aria-labelledby="titulo-dialogo" onCancel={(evento) => {
      evento.preventDefault();
      if (!ocupado) fechar();
    }}>
      <div className="dialogo-cabecalho">
        <h2 id="titulo-dialogo">{titulo}</h2>
        <button type="button" className="icone-botao" onClick={fechar} aria-label="Fechar" disabled={ocupado}>
          <X size={22} aria-hidden="true" />
        </button>
      </div>
      <form onSubmit={enviar}>
        {excluindo ? (
          <p>O anúncio <strong>{anuncio.item}</strong> será removido do mural.</p>
        ) : (
          <fieldset className="campos" disabled={ocupado}>
            <label>
              Tipo
              <select name="tipo" defaultValue={anuncio?.tipo ?? 'perdi'}>
                <option value="perdi">Perdi um item</option>
                <option value="encontrei">Encontrei um item</option>
              </select>
            </label>
            <label>
              Nome do item
              <input name="item" placeholder="Ex.: Garrafa azul" defaultValue={anuncio?.item} required minLength={2} maxLength={80} />
            </label>
            <label>
              Local no CIn
              <input name="local" placeholder="Ex.: Sala de aula" defaultValue={anuncio?.local} required minLength={2} maxLength={100} />
            </label>
            <div className="linha-campos">
              <label>
                Data
                <input name="data" type="date" defaultValue={anuncio?.data ?? dataLocal()} required />
              </label>
              <label>
                <span>Hora <small className="opcional">(opcional)</small></span>
                <input name="hora" type="time" defaultValue={anuncio?.hora ?? ''} />
              </label>
            </div>
            <label>
              Descrição
              <textarea name="descricao" rows="3" placeholder="Descreva o item e, se souber, onde ele pode ser retirado." defaultValue={anuncio?.descricao} required minLength={5} maxLength={400} />
            </label>
            <div className="foto-formulario">
              <label>
                <span>Foto do objeto <small className="opcional">(opcional)</small></span>
                <input ref={campoFoto} type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  onChange={escolherFoto} aria-describedby="ajuda-foto" />
              </label>
              <p id="ajuda-foto">JPG, PNG ou WebP de até 5 MB. A foto fica visível no mural.</p>
              {fotoVisivel && (
                <div className="previa-foto">
                  <img src={fotoVisivel} alt="Prévia da foto do objeto" />
                  <button className="acao acao-excluir" type="button" onClick={() => {
                    campoFoto.current.value = '';
                    setErro('');
                    setFoto(null);
                  }}>Remover foto</button>
                </div>
              )}
            </div>
            <div className="contato-formulario">
              <h3>Contato</h3>
              <p id="visibilidade-contato">O nome e o e-mail que você informar ficam visíveis a quem acessar o mural.</p>
              <div className="linha-campos">
                <label>
                  <span>Seu nome <small className="opcional">(opcional)</small></span>
                  <input name="nome" autoComplete="name" defaultValue={anuncio?.nome ?? ''} maxLength={100} aria-describedby="visibilidade-contato" />
                </label>
                <label>
                  <span>Seu e-mail <small className="opcional">(opcional)</small></span>
                  <input name="email" type="email" autoComplete="email" defaultValue={anuncio?.email ?? ''} maxLength={254} aria-describedby="visibilidade-contato" />
                </label>
              </div>
            </div>
            {editando && (
              <label>
                Situação
                <select name="situacao" defaultValue={anuncio.situacao}>
                  <option value="aberto">Em aberto</option>
                  <option value="resolvido">Resolvido</option>
                </select>
              </label>
            )}
          </fieldset>
        )}
        {erro && <p className="erro-formulario" role="alert">{erro}</p>}
        <div className="dialogo-acoes">
          <button className="botao botao-secundario" type="button" disabled={ocupado} onClick={fechar}>Cancelar</button>
          <button className={'botao ' + (excluindo ? 'botao-perigo' : 'botao-primario')} disabled={ocupado}>
            {ocupado ? 'Aguarde…' : rotuloConfirmar}
          </button>
        </div>
      </form>
    </dialog>
  );
}
