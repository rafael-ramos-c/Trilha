import { useEffect, useState } from 'react';
import { CalendarDays, Check, CircleHelp, Clock3, Mail, MapPin, PackageOpen, PackageSearch, Pencil, Plus, Search, Trash2, UserRound } from 'lucide-react';
import cinLogo from './assets/cin-logo.svg?inline';
import DialogoAnuncio from './DialogoAnuncio.jsx';
import { excluirAnuncio, listarAnuncios, salvarAnuncio } from './services/api.js';

const filtros = [
  { valor: 'todos', rotulo: 'Todos' },
  { valor: 'perdi', rotulo: 'Perdidos' },
  { valor: 'encontrei', rotulo: 'Encontrados' },
  { valor: 'resolvido', rotulo: 'Resolvidos' },
];

function normalizar(texto) {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

function CartaoAnuncio({ anuncio, editar, excluir }) {
  const encontrado = anuncio.tipo === 'encontrei';
  const Icone = encontrado ? PackageOpen : CircleHelp;
  const data = anuncio.data.split('-').reverse().join('/');

  return (
    <article className="cartao">
      <div className="cartao-topo">
        <span className={'selo ' + (encontrado ? 'encontrado' : 'perdido')}>
          <Icone size={15} aria-hidden="true" />
          {encontrado ? 'Encontrado' : 'Perdido'}
        </span>
        {anuncio.situacao === 'resolvido' && (
          <span className="resolvido"><Check size={15} aria-hidden="true" /> Resolvido</span>
        )}
      </div>
      <h3>{anuncio.item}</h3>
      <p className="descricao">{anuncio.descricao}</p>
      {anuncio.foto_url && (
        <img className="foto-anuncio" src={anuncio.foto_url} alt={`Foto de ${anuncio.item}`} loading="lazy" />
      )}
      <div className="metadados">
        <span><MapPin size={16} aria-hidden="true" /> {anuncio.local}</span>
        <time dateTime={anuncio.data}><CalendarDays size={16} aria-hidden="true" /> {data}</time>
        {anuncio.hora && (
          <time dateTime={anuncio.hora}><Clock3 size={16} aria-hidden="true" /> {anuncio.hora}</time>
        )}
      </div>
      {(anuncio.nome || anuncio.email) && (
        <div className="cartao-contato">
          {anuncio.nome && <span><UserRound size={16} aria-hidden="true" /> {anuncio.nome}</span>}
          {anuncio.email && (
            <span className="cartao-email">
              <Mail size={16} aria-hidden="true" />
              <span><span className="sr-only">E-mail: </span>{anuncio.email}</span>
            </span>
          )}
        </div>
      )}
      <div className="cartao-acoes">
        <button className="acao" onClick={editar} aria-label={'Editar ' + anuncio.item}>
          <Pencil size={15} aria-hidden="true" /> Editar
        </button>
        <button className="acao acao-excluir" onClick={excluir} aria-label={'Excluir ' + anuncio.item}>
          <Trash2 size={15} aria-hidden="true" /> Excluir
        </button>
      </div>
    </article>
  );
}

export default function App() {
  const [anuncios, setAnuncios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [tentativa, setTentativa] = useState(0);
  const [filtro, setFiltro] = useState('todos');
  const [busca, setBusca] = useState('');
  const [dialogo, setDialogo] = useState(null);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    const controle = new AbortController();
    listarAnuncios(controle.signal)
      .then(setAnuncios)
      .catch((falha) => {
        if (!controle.signal.aborted) setErro(falha.message);
      })
      .finally(() => {
        if (!controle.signal.aborted) setCarregando(false);
      });

    return () => controle.abort();
  }, [tentativa]);

  const termo = normalizar(busca.trim());
  const visiveis = anuncios.filter((anuncio) => {
    const correspondeTipo = filtro === 'todos' || filtro === anuncio.tipo || filtro === anuncio.situacao;
    const texto = [anuncio.item, anuncio.local, anuncio.descricao].join(' ');
    return correspondeTipo && normalizar(texto).includes(termo);
  });

  function abrirDialogo(modo, anuncio) {
    setAviso('');
    setDialogo({ modo, anuncio });
  }

  async function confirmar(dados) {
    const { modo, anuncio } = dialogo;
    if (modo === 'excluir') {
      await excluirAnuncio(anuncio.id);
      setAnuncios((atuais) => atuais.filter((registro) => registro.id !== anuncio.id));
      setAviso('Anúncio excluído.');
    } else {
      const salvo = await salvarAnuncio(dados, anuncio?.id);
      if (modo === 'editar') {
        setAnuncios((atuais) => atuais.map((registro) => registro.id === salvo.id ? salvo : registro));
        setAviso('Alterações salvas.');
      } else {
        setAnuncios((atuais) => [salvo, ...atuais]);
        setFiltro('todos');
        setBusca('');
        setAviso('Anúncio publicado.');
      }
    }
    setDialogo(null);
  }

  return (
    <>
      <header className="cabecalho" id="inicio">
        <div className="largura cabecalho-conteudo">
          <a className="marca" href="#inicio">
            <img src={cinLogo} alt="Centro de Informática da UFPE" width="798" height="276" />
            <span>Achados e Perdidos</span>
          </a>
          <button className="botao botao-primario" onClick={() => abrirDialogo('criar')} disabled={carregando || Boolean(erro)}>
            <Plus size={19} aria-hidden="true" /> Novo anúncio
          </button>
        </div>
      </header>
      <main className="principal">
        <section className="introducao" aria-labelledby="titulo">
          <div className="largura introducao-conteudo">
            <div>
              <h1 id="titulo">Achados e Perdidos<br />do CIn</h1>
              <p>Perdeu ou encontrou um objeto no Centro de Informática? Consulte o mural ou publique um anúncio.</p>
              <a className="atalho" href="#mural">Ver mural</a>
            </div>
            <div className="introducao-ilustracao" aria-hidden="true">
              <PackageSearch strokeWidth={1.15} />
            </div>
          </div>
        </section>

        <section className="largura mural" id="mural" aria-labelledby="titulo-mural">
          <div className="mural-titulo">
            <div>
              <h2 id="titulo-mural" tabIndex={-1}>Mural de anúncios</h2>
              {!carregando && !erro && (
                <p className="contagem" aria-live="polite">{visiveis.length} {visiveis.length === 1 ? 'anúncio exibido' : 'anúncios exibidos'}</p>
              )}
            </div>
            <label className="busca">
              <Search size={19} aria-hidden="true" />
              <span className="sr-only">Buscar anúncio</span>
              <input type="search" placeholder="Buscar item ou local" value={busca} onChange={(evento) => setBusca(evento.target.value)} />
            </label>
          </div>
          <div className="filtros" role="group" aria-label="Filtrar anúncios">
            {filtros.map(({ valor, rotulo }) => (
              <button key={valor} className="filtro" aria-pressed={filtro === valor} onClick={() => setFiltro(valor)}>{rotulo}</button>
            ))}
          </div>
          <div role="status" className={aviso ? 'aviso' : 'sr-only'}>{aviso}</div>

          {carregando && <p className="painel-vazio" role="status">Carregando anúncios…</p>}
          {erro && (
            <div className="painel-vazio">
              <p role="alert">{erro}</p>
              <button className="botao botao-secundario" onClick={() => {
                setErro('');
                setCarregando(true);
                setTentativa((valor) => valor + 1);
              }}>Tentar novamente</button>
            </div>
          )}
          {!carregando && !erro && visiveis.length === 0 && (
            <div className="painel-vazio">
              <PackageOpen size={36} aria-hidden="true" />
              <h3>{busca || filtro !== 'todos' ? 'Nenhum anúncio para esta busca' : 'O mural ainda está vazio'}</h3>
              {busca || filtro !== 'todos' ? (
                <button className="botao botao-secundario" onClick={() => { setBusca(''); setFiltro('todos'); }}>Limpar filtros</button>
              ) : (
                <button className="botao botao-secundario" onClick={() => abrirDialogo('criar')}>Publicar o primeiro anúncio</button>
              )}
            </div>
          )}
          <div className="grade">
            {visiveis.map((anuncio) => (
              <CartaoAnuncio
                key={anuncio.id} anuncio={anuncio}
                editar={() => abrirDialogo('editar', anuncio)}
                excluir={() => abrirDialogo('excluir', anuncio)}
              />
            ))}
          </div>
        </section>
      </main>
      <footer className="rodape">
        <div className="largura rodape-conteudo">
          <a href="https://portal.cin.ufpe.br/">Portal do CIn</a>
        </div>
      </footer>
      {dialogo && (
        <DialogoAnuncio
          modo={dialogo.modo} anuncio={dialogo.anuncio} confirmar={confirmar}
          fechar={() => setDialogo(null)}
        />
      )}
    </>
  );
}
