import CardProjeto from './CardProjeto.jsx';
import Catalogo from './Catalogo.jsx';
import Contato from './Contato.jsx';
import useListaPublica from './useListaPublica.js';

// Inicio: a tela publica do Portfolio. Mora no endereco "/".
function Inicio() {
  const lista = useListaPublica('projetos');
  const projetos = lista?.dados ?? [];

  return (
    <>
      <h2>Projetos</h2>
      {!lista && <p role="status">Carregando projetos...</p>}
      {lista?.origem === 'copia' && <p className="nota-reserva" role="status">Exibindo uma cópia de reserva dos projetos.</p>}
      {lista?.origem === 'erro' && <p className="erro" role="alert">Não foi possível carregar os projetos. Tente novamente mais tarde.</p>}
      {lista && lista.origem !== 'erro' && projetos.length === 0 && (
        <p>Nenhum projeto publicado no momento.</p>
      )}
      <div className="cards">
        {projetos.map((p) => (
          <CardProjeto
            key={p.id}
            nome={p.nome}
            descricao={p.descricao}
            tecnologias={p.tecnologias}
            link_github={p.link_github}
            ano={p.ano}
          />
        ))}
      </div>
      <Catalogo />
      <Contato />
    </>
  );
}

export default Inicio;
