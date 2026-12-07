const API = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '') ?? '';

export const API_INDISPONIVEL = 'A API do portfólio está indisponível. Tente novamente quando ela estiver no ar.';
export const TEMPO_LIMITE = 6000;

export async function buscarNaApi(caminho, opcoes) {
  if (!API) throw new Error(API_INDISPONIVEL);

  const resposta = await fetch(API + caminho, {
    ...opcoes,
    cache: 'no-store',
    signal: AbortSignal.timeout(TEMPO_LIMITE),
  }).catch(() => { throw new Error(API_INDISPONIVEL); });

  if (resposta.status >= 500) throw new Error(API_INDISPONIVEL);
  return resposta;
}

export async function lerJson(resposta) {
  try {
    const dados = await resposta.json();
    if (dados && typeof dados === 'object') return dados;
  } catch {
    // Um servidor indisponível pode devolver HTML em vez de JSON.
  }
  throw new Error(API_INDISPONIVEL);
}

export default API;
