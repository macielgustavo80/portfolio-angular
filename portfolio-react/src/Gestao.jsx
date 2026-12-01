import { useCallback, useEffect, useState } from 'react';
import API from './api.js';
import NovoProjeto from './NovoProjeto.jsx';

function Gestao() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [token, setToken] = useState(() => localStorage.getItem('token') ?? '');
  const [avisoLogin, setAvisoLogin] = useState('');
  const [erroLogin, setErroLogin] = useState('');
  const [projetos, setProjetos] = useState([]);
  const [carregando, setCarregando] = useState(() => Boolean(localStorage.getItem('token')));
  const [erroLista, setErroLista] = useState('');
  const [projetoEditando, setProjetoEditando] = useState(null);

  const encerrarSessao = useCallback((mensagem = '') => {
    localStorage.removeItem('token');
    setToken('');
    setProjetos([]);
    setProjetoEditando(null);
    setAvisoLogin(mensagem);
  }, []);

  const buscarProjetos = useCallback(async (credencial = token) => {
    setErroLista('');
    try {
      const resposta = await fetch(API + '/api/projetos?todos=1', {
        headers: { Authorization: 'Bearer ' + credencial },
      });
      const dados = await resposta.json();
      if (!resposta.ok) {
        if (resposta.status === 401) {
          encerrarSessao('Sua sessão expirou. Entre novamente.');
          return;
        }
        throw new Error(dados.erro || 'a API respondeu ' + resposta.status);
      }
      setProjetos(dados);
    } catch (falha) {
      setErroLista('Não foi possível carregar os projetos: ' + falha.message);
    } finally {
      setCarregando(false);
    }
  }, [encerrarSessao, token]);

  useEffect(() => {
    if (token) buscarProjetos(token);
  }, [token, buscarProjetos]);

  async function entrar(e) {
    e.preventDefault();
    setErroLogin('');
    setAvisoLogin('');
    try {
      const resposta = await fetch(API + '/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha }),
      });
      const dados = await resposta.json();
      if (!resposta.ok) throw new Error(dados.erro || 'Não foi possível entrar.');
      setCarregando(true);
      localStorage.setItem('token', dados.token);
      setToken(dados.token);
      setSenha('');
    } catch (falha) {
      setErroLogin(falha.message);
    }
  }

  async function excluirProjeto(projeto) {
    if (!window.confirm('Excluir o projeto “' + projeto.nome + '”?')) return;
    setErroLista('');
    try {
      const resposta = await fetch(API + '/api/projetos/' + projeto.id, {
        method: 'DELETE',
        headers: { Authorization: 'Bearer ' + token },
      });
      if (resposta.status === 401) {
        encerrarSessao('Sua sessão expirou. Entre novamente.');
        return;
      }
      if (!resposta.ok) {
        const dados = await resposta.json();
        throw new Error(dados.erro || 'a API respondeu ' + resposta.status);
      }
      setProjetos((atuais) => atuais.filter((item) => item.id !== projeto.id));
      if (projetoEditando?.id === projeto.id) setProjetoEditando(null);
    } catch (falha) {
      setErroLista('Não foi possível excluir o projeto: ' + falha.message);
    }
  }

  function sair() {
    encerrarSessao('Você saiu da sua conta.');
  }

  if (!token) {
    return (
      <section className="gestao">
        <h2>Gestão</h2>
        {avisoLogin && <p className="aviso">{avisoLogin}</p>}
        <form onSubmit={entrar}>
          <label>E-mail<input name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
          <label>Senha<input name="senha" type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required /></label>
          <button type="submit">Entrar</button>
        </form>
        {erroLogin && <p className="erro">{erroLogin}</p>}
      </section>
    );
  }

  return (
    <section className="gestao">
      <div className="gestao-titulo">
        <div><h2>Gestão</h2><p>Gerencie os projetos do portfólio.</p></div>
        <button type="button" className="botao-secundario" onClick={sair}>Sair</button>
      </div>
      <NovoProjeto
        token={token}
        projeto={projetoEditando}
        onSalvo={async () => { setCarregando(true); await buscarProjetos(token); }}
        onCancelar={() => setProjetoEditando(null)}
        onUnauthorized={() => encerrarSessao('Sua sessão expirou. Entre novamente.')}
      />
      <section className="lista-gestao" aria-labelledby="titulo-lista-gestao">
        <h3 id="titulo-lista-gestao">Projetos cadastrados</h3>
        {carregando && <p>Carregando projetos...</p>}
        {erroLista && <p className="erro" role="alert">{erroLista}</p>}
        {!carregando && !erroLista && projetos.length === 0 && <p>Nenhum projeto cadastrado.</p>}
        {projetos.length > 0 && (
          <ul className="itens-gestao">
            {projetos.map((projeto) => (
              <li key={projeto.id}>
                <span><strong>{projeto.nome}</strong>{projeto.status && <small> · {projeto.status}</small>}</span>
                <span className="acoes-gestao">
                  <button type="button" className="botao-secundario" onClick={() => setProjetoEditando(projeto)}>Editar</button>
                  <button type="button" className="botao-perigo" onClick={() => excluirProjeto(projeto)}>Excluir</button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}

export default Gestao;
