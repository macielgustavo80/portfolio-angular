import { useState } from 'react';
import { API_INDISPONIVEL, buscarNaApi, lerJson } from './api.js';

const ANO_ATUAL = new Date().getFullYear();

function NovoProjeto(props) {
  return <FormularioProjeto key={props.projeto?.id ?? 'novo'} {...props} />;
}

function FormularioProjeto({ token, projeto, onSalvo, onCancelar, onUnauthorized }) {
  const [nome, setNome] = useState(() => projeto?.nome ?? '');
  const [descricao, setDescricao] = useState(() => projeto?.descricao ?? '');
  const [tecnologias, setTecnologias] = useState(() => projeto?.tecnologias ?? '');
  const [ano, setAno] = useState(() => String(projeto?.ano ?? ANO_ATUAL));
  const [linkGithub, setLinkGithub] = useState(() => projeto?.link_github ?? '');
  const [aviso, setAviso] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function salvar(e) {
    e.preventDefault();
    setAviso('');
    setErro('');
    setSalvando(true);
    const editando = Boolean(projeto);
    const dadosProjeto = {
      nome,
      descricao,
      tecnologias,
      ano: Number(ano),
      link_github: linkGithub,
      ...(projeto?.status ? { status: projeto.status } : {}),
    };

    try {
      const resposta = await buscarNaApi(
        '/api/projetos' + (editando ? '/' + projeto.id : ''),
        {
          method: editando ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + token,
          },
          body: JSON.stringify(dadosProjeto),
        },
      );
      const dados = await lerJson(resposta);
      if (resposta.status === 401) {
        onUnauthorized();
        return;
      }
      if (!resposta.ok) throw new Error(dados.erro || API_INDISPONIVEL);
      const confirmado = editando
        ? resposta.status === 200 && typeof dados.mensagem === 'string'
        : resposta.status === 201 && Number.isInteger(dados.id);
      if (!confirmado) throw new Error(API_INDISPONIVEL);
      setAviso(editando ? 'Projeto atualizado.' : 'Projeto ' + dados.id + ' cadastrado.');
      if (!editando) {
        setNome('');
        setDescricao('');
        setTecnologias('');
        setAno(String(new Date().getFullYear()));
        setLinkGithub('');
      }
      await onSalvo(dadosProjeto);
    } catch (falha) {
      setErro('Não foi possível salvar: ' + falha.message);
    } finally {
      setSalvando(false);
    }
  }

  function limparFormulario() {
    setNome('');
    setDescricao('');
    setTecnologias('');
    setAno(String(new Date().getFullYear()));
    setLinkGithub('');
    setAviso('');
    setErro('');
    onCancelar();
  }

  return (
    <form className="form-projeto" onSubmit={salvar}>
      <h3>{projeto ? 'Editar projeto' : 'Novo projeto'}</h3>
      <label>Nome<input name="nome" value={nome} onChange={(e) => setNome(e.target.value)} required maxLength={120} /></label>
      <label>Descrição<textarea name="descricao" value={descricao} onChange={(e) => setDescricao(e.target.value)} /></label>
      <label>Tecnologias<input name="tecnologias" value={tecnologias} onChange={(e) => setTecnologias(e.target.value)} maxLength={200} /></label>
      <label>Ano<input name="ano" type="number" min="2000" max="2100" value={ano} onChange={(e) => setAno(e.target.value)} required /></label>
      <label>Link do GitHub<input name="link_github" type="url" value={linkGithub} onChange={(e) => setLinkGithub(e.target.value)} maxLength={300} /></label>
      <div className="acoes-formulario">
        <button type="submit" disabled={salvando}>{salvando ? 'Salvando...' : projeto ? 'Salvar alterações' : 'Salvar'}</button>
        {projeto && <button type="button" className="botao-secundario" onClick={limparFormulario}>Cancelar edição</button>}
      </div>
      {aviso && <p className="aviso" role="status">{aviso}</p>}
      {erro && <p className="erro" role="alert">{erro}</p>}
    </form>
  );
}

export default NovoProjeto;
