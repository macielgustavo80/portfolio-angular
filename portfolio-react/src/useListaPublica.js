import { useEffect, useState } from 'react';
import { buscarNaApi, lerJson, TEMPO_LIMITE } from './api.js';

async function lerLista(resposta) {
  if (!resposta.ok) throw new Error('Lista indisponível.');
  const dados = await lerJson(resposta);
  if (!Array.isArray(dados)) throw new Error('Lista inválida.');
  return dados;
}

async function carregarLista(recurso) {
  try {
    const dados = await lerLista(await buscarNaApi('/api/' + recurso));
    return { dados, origem: 'api' };
  } catch {
    try {
      const resposta = await fetch(import.meta.env.BASE_URL + 'dados/' + recurso + '.json', {
        signal: AbortSignal.timeout(TEMPO_LIMITE),
      });
      return { dados: await lerLista(resposta), origem: 'copia' };
    } catch {
      return { dados: [], origem: 'erro' };
    }
  }
}

export default function useListaPublica(recurso) {
  const [lista, setLista] = useState(null);

  useEffect(() => {
    let ativa = true;
    carregarLista(recurso).then((resultado) => {
      if (ativa) setLista(resultado);
    });
    return () => { ativa = false; };
  }, [recurso]);

  return lista;
}
