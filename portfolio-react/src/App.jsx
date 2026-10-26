import Cabecalho from './Cabecalho.jsx';
import CardProjeto from './CardProjeto.jsx';
import Rodape from './Rodape.jsx';

function App() {
  return (
    <>
      <Cabecalho />
      <main>
        <h2>Projetos</h2>
        <div className="cards">
          <CardProjeto
            nome="Harpia"
            descricao="Plataforma de gestão de pessoas e operações internas, com funcionários, tarefas e solicitações."
            tecnologias="Next.js, TypeScript, Tailwind CSS, Prisma e PostgreSQL"
            link_github="https://github.com/macielhgustavo/harpia"
            ano={2026}
          />
          <CardProjeto
            nome="Portfólio Angular"
            descricao="Meu portfólio de Desenvolvimento Web II, com catálogo, formulário de contato e gestão de projetos."
            tecnologias="Angular, TypeScript, Node.js, Express e MariaDB"
            link_github="https://github.com/macielgustavo80/portfolio-angular"
            ano={2026}
          />
          <CardProjeto
            nome="Desenvolvimento Web II"
            descricao="Atividades e exercícios que desenvolvo na disciplina de Desenvolvimento Web II do IFPR."
            tecnologias="HTML, CSS e JavaScript"
            link_github="https://github.com/macielgustavo80/2026-DWII"
            ano={2026}
          />
        </div>
      </main>
      <Rodape />
    </>
  );
}

export default App;
