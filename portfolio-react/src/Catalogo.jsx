import useListaPublica from './useListaPublica.js';

function Catalogo() {
  const lista = useListaPublica('tecnologias');
  const tecnologias = lista?.dados ?? [];

  return (
    <section className="catalogo">
      <h2>Catálogo de tecnologias</h2>
      {!lista && <p role="status">Carregando tecnologias...</p>}
      {lista?.origem === 'copia' && <p className="nota-reserva" role="status">Exibindo uma cópia de reserva do catálogo.</p>}
      {lista?.origem === 'erro' && <p className="erro" role="alert">Não foi possível carregar o catálogo. Tente novamente mais tarde.</p>}
      {lista && lista.origem !== 'erro' && tecnologias.length === 0 && <p>Nenhuma tecnologia cadastrada.</p>}
      <ul>
        {tecnologias.map((t) => (
          <li key={t.id}>{t.nome} · {t.categoria}</li>
        ))}
      </ul>
    </section>
  );
}

export default Catalogo;
