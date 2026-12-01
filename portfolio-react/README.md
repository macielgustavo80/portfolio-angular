# Portfólio React

Portfólio de Gustavo Maciel, feito com React, Vite e React Router. A tela inicial consulta projetos e tecnologias na API Node. A área `/gestao` autentica e permite cadastrar, listar, editar e excluir projetos.

## Como rodar no Codespace

1. Inicie o banco e confirme que `dwii_db`, as tabelas e `dwii_user` estão preparados conforme `../README.md`.
2. Em um terminal, inicie a API na porta 3000. A senha do banco é lida sem eco e não fica salva em arquivo:

   ```bash
   cd api-node
   npm install
   read -rsp 'Senha do MariaDB para dwii_user: ' DB_PASSWORD; echo
   DB_PASSWORD="$DB_PASSWORD" npm start
   ```

3. Em PORTS, marque 3000 como **Public**. Atualize `src/api.js` com o endereço encaminhado da porta, sem barra no final.
4. Em outro terminal:

   ```bash
   cd portfolio-react
   npm install
   npm run dev
   ```

5. Marque 5173 como **Public** e abra o endereço encaminhado. `/` mostra projetos, catálogo e contato. `/gestao` abre a administração. Qualquer outro caminho mostra a página não encontrada.

A conta de gestão precisa ser criada uma vez com `node criar-usuario.js`, conforme o passo no README da raiz. Use o endereço de e-mail e a senha criados ali.

## Rotas e API

| Tela | Pedido | Token |
| --- | --- | --- |
| Início | `GET /api/projetos`, `GET /api/tecnologias` | Não |
| Login | `POST /api/login` | Não |
| Gestão, lista | `GET /api/projetos?todos=1` | Sim |
| Gestão, criação | `POST /api/projetos` | Sim |
| Gestão, edição | `PUT /api/projetos/:id` | Sim |
| Gestão, exclusão | `DELETE /api/projetos/:id` | Sim |
| Contato | Ainda não chama a API | Não |

O endereço-base fica em `src/api.js`. As listas públicas usam `fetch` em `useEffect` com `[]`, verificam `resposta.ok` e mostram carregamento, erro e estado vazio. A gestão usa os cinco campos do projeto e atualiza a lista sem recarregar a página. Um 401 em uma operação protegida remove o token e devolve a pessoa ao login com um aviso.

## Limites atuais

- O contato apenas mostra uma confirmação local; ainda não salva na API.
- O token não é renovado automaticamente: depois de duas horas, é preciso entrar novamente.

Esconder `/gestao` só muda o que aparece no navegador. Uma pessoa ainda poderia chamar a API por fora do site. Por isso, a API valida o token em cada operação protegida. A senha de acesso fica guardada como hash no banco, e não no código.

```bash
npm run build
npm run lint
```
