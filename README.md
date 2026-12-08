# portfolio-angular

Projeto da matéria de Desenvolvimento Web II (IFPR). Front-end em Angular e
back-end em Node.js + Express + MariaDB (a API PHP permanece como histórico).

Versões: npm 11.9.0, Node v24.14.0, Angular CLI 21.2.13, PHP 8+, MariaDB.

## Estrutura

    .
    ├── api/
    │   ├── projetos.php      # lista projetos publicados (e detalhe via ?id=N)
    │   └── tecnologias.php   # catálogo de tecnologias ativas
    ├── conexao.php           # conexão PDO com o MariaDB (reutilizável)
    ├── sql/
    │   └── setup.sql         # cria o banco, as tabelas e popula os dados
    └── portfolio-angular/    # aplicação Angular (front-end)

## Back-end anterior (API PHP + MariaDB, histórico)

### 1. Pré-requisitos
- PHP 8 ou superior (`php -v`)
- MariaDB (ou MySQL) rodando

### 2. Criar o banco
O script cria o banco `dwii_db`, as tabelas e os dados; crie o usuário separadamente:

    sudo mariadb < sql/setup.sql

(ou, já dentro do cliente: `SOURCE sql/setup.sql;`)

### 3. Subir a API
Na raiz do repositório, usando o servidor embutido do PHP:

    /usr/bin/php -S localhost:8000

### 4. Endpoints
- Lista de projetos:  http://localhost:8000/api/projetos.php
- Detalhe de um projeto:  http://localhost:8000/api/projetos.php?id=3
- Catálogo de tecnologias:  http://localhost:8000/api/tecnologias.php
- Envio de contato: http://localhost:8000/api/contato.php

Todos respondem em JSON, com `Content-Type: application/json` e CORS liberado.

## Front-end (Angular)

    cd portfolio-angular
    npm install
    ng serve

Acesse http://localhost:4200/.

Se a API estiver em outro endereço, altere a constante em
`portfolio-angular/src/app/api-url.ts`.

### Etapas
- Aula 16: Angular Router, páginas Home/Sobre, Angular Material, rota ativa
  com `routerLinkActive`, componentes standalone.
- Aula 17: integração com a API PHP (projetos e tecnologias).

## Tecnologias
Angular, TypeScript, Angular Material, HTML, CSS, PHP, PDO, MariaDB.

## 🎯 Autoavaliação — Aula 17

Conceito pretendido: B

Justificativa:

- Consumo da API (Projetos): `portfolio-angular/src/app/projeto.service.ts` faz o GET dos projetos e `portfolio-angular/src/app/projetos/projetos.ts` recebe a lista. A tela usa `@for` e mostra carregamento, erro e estado vazio em `portfolio-angular/src/app/projetos/projetos.html`.
- Catálogo + botão GitHub: `portfolio-angular/src/app/tecnologia.service.ts` busca as tecnologias e `portfolio-angular/src/app/catalogo/catalogo.html` mostra carregamento, erro e a mensagem quando não há itens. O botão "Ver no GitHub" está em `portfolio-angular/src/app/projetos/projetos.html` com `[href]`.
- Boas práticas: a URL base da API está em `portfolio-angular/src/app/api-url.ts`; as requisições HTTP ficam nos services e os componentes cuidam só dos dados da tela.
- Autoavaliação: esta seção do README.

## 🎯 Autoavaliação — Aula 18

Conceito pretendido: B

- Formulário reativo e erros por campo: `portfolio-angular/src/app/contato/contato.ts`, linhas 18–47, cria o formulário com `Validators`; `portfolio-angular/src/app/contato/contato.html`, linhas 7–38, mostra as mensagens só depois de o campo ser tocado.
- POST e estados de envio: `portfolio-angular/src/app/contato.service.ts`, linhas 13–18, faz o POST; em `contato.ts`, linhas 37–46, o `subscribe` trata sucesso com `reset()` e erro sem deixar o botão travado.
- Endpoint: `api/contato.php`, linhas 20–52, lê o JSON, valida novamente no servidor e grava com `prepare` e `execute`, respondendo 201 ou 400.
- Feedback na tela: `contato.html`, linhas 26–38, mostra o envio, a confirmação e a mensagem de erro em texto.

## 🎯 Autoavaliação — Aula 19

Conceito pretendido: B

- API por verbo e status: `api/projetos.php`, linhas 65–133, trata GET, POST, PUT, DELETE e OPTIONS. O parâmetro `?todos=1` é usado apenas pela gestão para incluir rascunhos.
- Gestão pelo service: `portfolio-angular/src/app/gestao/gestao.ts`, linhas 36–117, só chama `ProjetoService`; as URLs e o `HttpClient` ficam em `portfolio-angular/src/app/projeto.service.ts`, linhas 25–45.
- Formulário e atualização: `portfolio-angular/src/app/gestao/gestao.html`, linhas 7–69, tem validação de nome e ano, escolha entre rascunho e publicado e mostra o status em texto. Em `gestao.ts`, linhas 51–117, a lista é carregada de novo depois de salvar e o formulário volta para adicionar.
- Exclusão: `gestao.ts`, linhas 89–102, pede confirmação com o nome e remove o item da lista assim que a API confirma a exclusão.

## Aula 19: como a API atende quatro ações

O endereço continua o mesmo porque o servidor também olha o método da requisição. GET consulta dados; POST cria; PUT altera o projeto indicado pelo `id`; DELETE remove esse mesmo projeto. Assim, a rota fica única e cada ação continua explícita.

## Aula 19: testes com curl

Com a API e o banco locais ligados, os retornos conferidos foram:

    HTTP/1.1 400 Bad Request
    {"erro":"Nome e ano válidos são obrigatórios."}

    HTTP/1.1 400 Bad Request
    {"erro":"Informe o id do projeto."}

    HTTP/1.1 404 Not Found
    {"erro":"Projeto não encontrado."}

    HTTP/1.1 405 Method Not Allowed
    {"erro":"Método não permitido."}

Também foi conferido um POST com status 201, um PUT com status 200, um DELETE com status 204 e o OPTIONS com status 204 e `Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS`.

## Aula 19: atualização da lista

Depois de salvar, a tela pede a lista novamente à API para trazer os dados como ficaram no banco. Ao excluir, ela remove o item do array local, porque já sabe exatamente qual linha saiu. A primeira opção faz uma viagem a mais à rede; a segunda é mais rápida, mas pode deixar a tela desatualizada se outra alteração acontecer fora dela.

## Aula 19: uma operação na aba Network

Ao adicionar um projeto, a requisição é POST e a API responde 201 com `Content-Type: application/json`. Ao apagar, a requisição é DELETE e a resposta é 204 porque não há conteúdo para devolver depois de remover o registro.

## Aula 19: clique duplo ao salvar

Enquanto o projeto está sendo salvo, `salvando` fica como `true` e o botão é bloqueado. Isso evita que dois cliques rápidos enviem dois POSTs e criem o mesmo projeto duas vezes.

## API em Node — Aulas 21, 22 e 23

A API em uso pelo Angular é **Node.js na porta 3000**. A API PHP não precisa
estar rodando. Projetos, catálogo, gestão e contato usam a nova API.

### Como rodar

Na raiz do repositório, prepare o banco:

```bash
sudo service mariadb start
# Somente no primeiro uso, com banco e usuário ainda inexistentes:
sudo mariadb < sql/setup.sql
cd api-node
npm ci
read -rsp "Senha do banco: " DB_PASSWORD; echo
export DB_PASSWORD
npm start
```

Em outro terminal, na raiz:

```bash
cd portfolio-angular
npm install
npm start -- --host 0.0.0.0
```

Abra `http://localhost:4200`. No Codespaces, torne a porta **3000 pública**
no painel PORTS e abra a URL encaminhada da porta 4200. `api-url.ts` deduz a
URL da porta 3000 a partir do nome do Codespace. Para outro servidor, ajuste
essa constante. O Node escuta em `0.0.0.0` para o encaminhamento funcionar.

`sql/setup.sql` é para instalação inicial, não uma migração de banco existente.
Ele preserva Harpia e acrescenta Portfólio Angular e Desenvolvimento Web II,
com links reais, além de um rascunho para conferir o filtro. Portanto, neste
banco são **três projetos publicados**, não os cinco exemplos do professor.
Se já existe `dwii_db`, mantenha seus dados; não execute o setup novamente.
Os INSERTs novos no final do arquivo podem ser executados uma única vez,
se desejar acrescentar esses projetos à instalação existente.

### Configuração do banco

Em uma instalação nova, crie o usuário no console `sudo mariadb`,
substituindo o marcador por uma senha escolhida por você:

```sql
CREATE USER 'dwii_user'@'localhost' IDENTIFIED BY '<sua-senha>';
GRANT ALL PRIVILEGES ON dwii_db.* TO 'dwii_user'@'localhost';
FLUSH PRIVILEGES;
```

Se o usuário já existe no Codespace, use a senha atual no prompt antes de
`npm start`. A senha da API Node não fica no código nem no Git. A API PHP
histórica conserva a configuração antiga; ela não é usada pelo Angular.


`api-node/db.js` usa `mysql2/promise`, pool de dez conexões, `dwii_db`,
`dwii_user`, senha fornecida por `DB_PASSWORD` e socket `/run/mysqld/mysqld.sock`,
como no ambiente das aulas. É possível substituir os valores por
`DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_SOCKET`; para TCP, informe `DB_HOST`
e opcionalmente `DB_PORT`. `PORT` altera a porta HTTP.

### Contrato e rotas

| Método | Caminho | Resultado |
| --- | --- | --- |
| GET | `/api/projetos` | 200, publicados com os seis campos originais |
| GET | `/api/projetos/:id` | 200, objeto publicado; 404 se ausente ou rascunho |
| GET | `/api/projetos?todos=1` | 200, lista de gestão, com status e rascunhos |
| GET | `/api/tecnologias` | 200, tecnologias ativas |
| GET | `/api/tecnologias/:id` | 200, tecnologia ativa; 404 se ausente |
| POST | `/api/tecnologias` | 201 com id; 400 para dados inválidos; exige Bearer |
| PUT | `/api/tecnologias/:id` | 200; 400 para dados ou id inválido; 404 se ausente; exige Bearer |
| DELETE | `/api/tecnologias/:id` | 204 sem corpo; 400 para id inválido; 404 se ausente; exige Bearer |
| POST | `/api/projetos` | 201 com id; 400 para dados inválidos |
| PUT | `/api/projetos/:id` | 200; 404 para id inexistente |
| DELETE | `/api/projetos/:id` | 204 sem corpo; 404 na segunda exclusão |
| OPTIONS | rotas da API | 204, cabeçalhos de CORS para o pré-voo |
| POST | `/api/contato` | 201, contato gravado; 400 com erros por campo |

As escritas em projetos e tecnologias exigem JWT. A consulta de projetos com
`?todos=1` também é protegida.

O POST aceita nome e ano, como no curl das aulas; descrição e tecnologias
omitidas viram texto vazio, link ausente vira `null` e o status padrão é
`publicado`. A gestão pode enviar `rascunho` ou `publicado`, inclusive no PUT.
O formulário Angular conserva sua validação de descrição e tecnologias.
SQL com `?` separa os valores do comando. Falhas do banco retornam 500 em JSON,
sem stack nem dados internos; a API permanece atendendo e o pool se recupera.
JSON malformado recebe 400. DELETE sem id recebe 404 porque essa rota não existe.

### O que foi aprendido em cada aula

- **21:** Node executa JavaScript fora do navegador; Express cria o servidor;
  npm instala dependências locais e o lockfile fixa a instalação. O Angular
  depende de endereço, verbo e formato JSON, por isso a mudança de linguagem
  no servidor preserva os cards. `cors()` libera a chamada de outra origem.
- **22:** `await` espera a promessa da consulta; o array de linhas é o primeiro
  item devolvido por mysql2. Sem await, a promessa pendente não é a lista.
  `node ordem.js` demonstra A, C, B: enquanto o banco responde, o restante do
  arquivo continua. O pool reaproveita conexões e cria novas quando necessário.
- **23:** `express.json()` transforma o corpo JSON em `req.body` antes das rotas.
  `insertId` identifica o novo registro; `affectedRows` permite detectar id
  inexistente em UPDATE e DELETE. O PUT repetido com os mesmos valores ainda
  retorna 200. OPTIONS é o pré-voo enviado pelo navegador para permitir a escrita.

### Verificação executada em 05/10/2026

- Build de produção do Angular concluído.
- Angular: cinco arquivos de teste, seis testes aprovados. O teste do App foi
  atualizado para fornecer o Router e conferir a toolbar real do portfólio.
- `cd api-node && npm test`: teste de contrato HTTP aprovado, com banco simulado,
  cobrindo CRUD, filtro, CORS, validação, contato e recuperação após erro.
- MariaDB **10.11.14 real**, banco criado a partir de `sql/setup.sql`: consultas,
  POST 201/400, PUT 200/404 (incluindo repetição sem mudança), DELETE 204/404,
  rascunho, publicação, catálogo, contato e OPTIONS conferidos com curl.
- Banco parado de propósito: GET e POST responderam 500 em JSON. Após religar
  o MariaDB, GET voltou a 200 **sem reiniciar o Node**.

O MariaDB usado na verificação foi isolado via TCP na porta 3307, com
`DB_HOST=127.0.0.1 DB_PORT=3307`; o padrão do Codespace continua sendo o socket.
Os registros de teste foram excluídos pelo próprio CRUD. As respostas reais,
incluindo os curls das cinco operações exigidas, estão abaixo.

### Autoavaliação por arquivo

- `api-node/server.js`: servidor, middleware, contrato, leitura e CRUD com status;
  rotas de catálogo e contato; tratamento de erros JSON.
- `api-node/db.js`: pool mysql2/promise, mesmo banco da API PHP.
- `api-node/package.json` e `package-lock.json`: dependências e scripts reproduzíveis.
- `api-node/ordem.js`: exercício de execução assíncrona da Aula 22.
- `sql/setup.sql`: projetos reais e um rascunho para verificar a filtragem pública.
- `portfolio-angular/src/app/api-url.ts` e services: integração com Node,
  sem `.php`, e PUT/DELETE usando o id no caminho.
- `.gitignore`: dependências e configurações locais fora do Git.
- `README.md`: como rodar, conceitos, rotas e evidência das respostas.

Os requisitos de código dos níveis A das aulas 21–23 estão implementados.
O ciclo HTTP foi verificado com banco real e a compilação Angular passou;
a interação da gestão na aba Network do navegador não foi inspecionada nesta
execução. A abertura da porta pública e o teste no celular dependem do seu
Codespace. A autenticação com login e JWT está descrita na seção da Aula 24.

### Curls e respostas reais

Os primeiros exemplos registram as Aulas 21–23, antes da tranca da Aula 24.
Os [sete curls da tranca](#sete-curls-da-tranca) registram o contrato atual.

```bash
curl -sS -i -X GET http://localhost:3000/api/projetos
```

```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: *
Content-Type: application/json; charset=utf-8
Content-Length: 834
ETag: W/"342-z5XCF9vc7AHdzXPFCTPve03hK2c"
Date: Mon, 05 Oct 2026 19:36:08 GMT
Connection: keep-alive
Keep-Alive: timeout=5

[{"id":1,"nome":"Harpia","descricao":"Plataforma de gestao de pessoas e operacoes internas, com funcionarios, tarefas, solicitacoes, onboarding, offboarding e recursos de IA.","tecnologias":"Next.js, TypeScript, Tailwind CSS, Prisma e PostgreSQL","link_github":"https://github.com/macielhgustavo/harpia","ano":2026},{"id":2,"nome":"Portfólio Angular","descricao":"Portfólio da disciplina Desenvolvimento Web II com catálogo, contato e gestão de projetos.","tecnologias":"Angular, TypeScript, Node.js, Express, MariaDB","link_github":"https://github.com/macielgustavo80/portfolio-angular","ano":2026},{"id":3,"nome":"Desenvolvimento Web II","descricao":"Repositório de atividades da disciplina Desenvolvimento Web II.","tecnologias":"HTML, CSS, JavaScript","link_github":"https://github.com/macielgustavo80/2026-DWII","ano":2026}]
```

```bash
curl -sS -i -X GET http://localhost:3000/api/projetos/1
```

```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: *
Content-Type: application/json; charset=utf-8
Content-Length: 314
ETag: W/"13a-fRADFcEUVqJ6EjXxGkUtvf6uRkk"
Date: Mon, 05 Oct 2026 19:36:08 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"id":1,"nome":"Harpia","descricao":"Plataforma de gestao de pessoas e operacoes internas, com funcionarios, tarefas, solicitacoes, onboarding, offboarding e recursos de IA.","tecnologias":"Next.js, TypeScript, Tailwind CSS, Prisma e PostgreSQL","link_github":"https://github.com/macielhgustavo/harpia","ano":2026}
```

```bash
curl -sS -i -X GET http://localhost:3000/api/projetos/4
```

```http
HTTP/1.1 404 Not Found
X-Powered-By: Express
Access-Control-Allow-Origin: *
Content-Type: application/json; charset=utf-8
Content-Length: 35
ETag: W/"23-NfHgPUQh9VORHsyYyMU0vPiaRAA"
Date: Mon, 05 Oct 2026 19:36:08 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"erro":"Projeto não encontrado."}
```

```bash
curl -sS -i -X GET http://localhost:3000/api/tecnologias
```

```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: *
Content-Type: application/json; charset=utf-8
Content-Length: 736
ETag: W/"2e0-YsLaqBHneUGffU2LLDy0uiQELLo"
Date: Mon, 05 Oct 2026 19:36:08 GMT
Connection: keep-alive
Keep-Alive: timeout=5

[{"id":4,"nome":"PHP","categoria":"Backend","descricao":"Linguagem server-side para web dinamica.","ano_criacao":1994},{"id":5,"nome":"MariaDB","categoria":"Banco de Dados","descricao":"SGBD relacional open-source.","ano_criacao":2009},{"id":6,"nome":"Git","categoria":"DevOps","descricao":"Sistema de controle de versao distribuido.","ano_criacao":2005},{"id":2,"nome":"CSS","categoria":"Frontend","descricao":"Linguagem de estilos para apresentacao visual.","ano_criacao":1996},{"id":1,"nome":"HTML","categoria":"Frontend","descricao":"Linguagem de marcacao para estrutura de paginas.","ano_criacao":1993},{"id":3,"nome":"JavaScript","categoria":"Frontend","descricao":"Linguagem de programacao para o navegador.","ano_criacao":1995}]
```

```bash
curl -sS -i -X GET http://localhost:3000/api/tecnologias/1
```

```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: *
Content-Type: application/json; charset=utf-8
Content-Length: 127
ETag: W/"7f-DxYwQ63M9sxxOJIkHtkZxajIbgA"
Date: Mon, 05 Oct 2026 19:36:08 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"id":1,"nome":"HTML","categoria":"Frontend","descricao":"Linguagem de marcacao para estrutura de paginas.","ano_criacao":1993}
```

```bash
curl -sS -i -X GET http://localhost:3000/api/tecnologias/999
```

```http
HTTP/1.1 404 Not Found
X-Powered-By: Express
Access-Control-Allow-Origin: *
Content-Type: application/json; charset=utf-8
Content-Length: 38
ETag: W/"26-F9J3YTspIMeJmBDhmkRDI6QUYZk"
Date: Mon, 05 Oct 2026 19:36:08 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"erro":"Tecnologia não encontrada."}
```

```bash
curl -sS -i -X POST http://localhost:3000/api/projetos -H 'Content-Type: application/json' -d '{"nome": "Projeto de teste", "ano": 2026}'
```

```http
HTTP/1.1 201 Created
X-Powered-By: Express
Access-Control-Allow-Origin: *
Content-Type: application/json; charset=utf-8
Content-Length: 8
ETag: W/"8-4U72Xq+/t/P6Xscj7oQblSpGEbo"
Date: Mon, 05 Oct 2026 19:36:08 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"id":5}
```

```bash
curl -sS -i -X GET http://localhost:3000/api/projetos/5
```

```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: *
Content-Type: application/json; charset=utf-8
Content-Length: 96
ETag: W/"60-Qvp3gszUrD11vVPuxMBv6BVmR/k"
Date: Mon, 05 Oct 2026 19:36:08 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"id":5,"nome":"Projeto de teste","descricao":"","tecnologias":"","link_github":null,"ano":2026}
```

```bash
curl -sS -i -X POST http://localhost:3000/api/projetos -H 'Content-Type: application/json' -d '{"ano": 2026}'
```

```http
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Access-Control-Allow-Origin: *
Content-Type: application/json; charset=utf-8
Content-Length: 48
ETag: W/"30-6qQNDbPx1Z+bMjlVfpOmb4Kjvlk"
Date: Mon, 05 Oct 2026 19:36:08 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"erro":"Informe pelo menos o nome do projeto."}
```

```bash
curl -sS -i -X PUT http://localhost:3000/api/projetos/5 -H 'Content-Type: application/json' -d '{"nome": "Projeto de teste (editado)", "ano": 2026}'
```

```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: *
Content-Type: application/json; charset=utf-8
Content-Length: 34
ETag: W/"22-WlwvzjIGcwA3nQKMcbrfWqZ2nUU"
Date: Mon, 05 Oct 2026 19:36:08 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"mensagem":"Projeto atualizado."}
```

```bash
curl -sS -i -X PUT http://localhost:3000/api/projetos/5 -H 'Content-Type: application/json' -d '{"nome": "Projeto de teste (editado)", "ano": 2026}'
```

```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: *
Content-Type: application/json; charset=utf-8
Content-Length: 34
ETag: W/"22-WlwvzjIGcwA3nQKMcbrfWqZ2nUU"
Date: Mon, 05 Oct 2026 19:36:08 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"mensagem":"Projeto atualizado."}
```

```bash
curl -sS -i -X PUT http://localhost:3000/api/projetos/999 -H 'Content-Type: application/json' -d '{"nome": "Projeto de teste (editado)", "ano": 2026}'
```

```http
HTTP/1.1 404 Not Found
X-Powered-By: Express
Access-Control-Allow-Origin: *
Content-Type: application/json; charset=utf-8
Content-Length: 35
ETag: W/"23-NfHgPUQh9VORHsyYyMU0vPiaRAA"
Date: Mon, 05 Oct 2026 19:36:08 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"erro":"Projeto não encontrado."}
```

```bash
curl -sS -i -X OPTIONS http://localhost:3000/api/projetos/5 -H 'Origin: http://localhost:4200' -H 'Access-Control-Request-Method: PUT' -H 'Access-Control-Request-Headers: content-type'
```

```http
HTTP/1.1 204 No Content
X-Powered-By: Express
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET,HEAD,PUT,PATCH,POST,DELETE
Vary: Access-Control-Request-Headers
Access-Control-Allow-Headers: content-type
Content-Length: 0
Date: Mon, 05 Oct 2026 19:36:08 GMT
Connection: keep-alive
Keep-Alive: timeout=5
```

```bash
curl -sS -i -X DELETE http://localhost:3000/api/projetos/5
```

```http
HTTP/1.1 204 No Content
X-Powered-By: Express
Access-Control-Allow-Origin: *
Date: Mon, 05 Oct 2026 19:36:08 GMT
Connection: keep-alive
Keep-Alive: timeout=5
```

```bash
curl -sS -i -X DELETE http://localhost:3000/api/projetos/5
```

```http
HTTP/1.1 404 Not Found
X-Powered-By: Express
Access-Control-Allow-Origin: *
Content-Type: application/json; charset=utf-8
Content-Length: 35
ETag: W/"23-NfHgPUQh9VORHsyYyMU0vPiaRAA"
Date: Mon, 05 Oct 2026 19:36:08 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"erro":"Projeto não encontrado."}
```

```bash
curl -sS -i -X DELETE http://localhost:3000/api/projetos
```

```http
HTTP/1.1 404 Not Found
X-Powered-By: Express
Access-Control-Allow-Origin: *
Content-Type: application/json; charset=utf-8
Content-Length: 32
ETag: W/"20-AAHZ9THTELImc9gwfV3j/c0rvFI"
Date: Mon, 05 Oct 2026 19:36:08 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"erro":"Rota não encontrada."}
```

```bash
curl -sS -i -X POST http://localhost:3000/api/projetos -H 'Content-Type: application/json' -d '{"nome": "Rascunho de teste", "ano": 2026, "status": "rascunho"}'
```

```http
HTTP/1.1 201 Created
X-Powered-By: Express
Access-Control-Allow-Origin: *
Content-Type: application/json; charset=utf-8
Content-Length: 8
ETag: W/"8-v0WR02X6LTiYi/5IvepyWXxki5M"
Date: Mon, 05 Oct 2026 19:36:08 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"id":6}
```

```bash
curl -sS -i -X GET http://localhost:3000/api/projetos/6
```

```http
HTTP/1.1 404 Not Found
X-Powered-By: Express
Access-Control-Allow-Origin: *
Content-Type: application/json; charset=utf-8
Content-Length: 35
ETag: W/"23-NfHgPUQh9VORHsyYyMU0vPiaRAA"
Date: Mon, 05 Oct 2026 19:36:08 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"erro":"Projeto não encontrado."}
```

```bash
curl -sS -i -X GET 'http://localhost:3000/api/projetos?todos=1'
```

```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: *
Content-Type: application/json; charset=utf-8
Content-Length: 1180
ETag: W/"49c-fX1kBOLwxBHs2m/qsQePmsYoGFw"
Date: Mon, 05 Oct 2026 19:36:08 GMT
Connection: keep-alive
Keep-Alive: timeout=5

[{"id":6,"nome":"Rascunho de teste","descricao":"","tecnologias":"","link_github":null,"ano":2026,"status":"rascunho"},{"id":4,"nome":"Próximo projeto","descricao":"Planejamento de um projeto ainda não publicado.","tecnologias":"","link_github":null,"ano":2026,"status":"rascunho"},{"id":3,"nome":"Desenvolvimento Web II","descricao":"Repositório de atividades da disciplina Desenvolvimento Web II.","tecnologias":"HTML, CSS, JavaScript","link_github":"https://github.com/macielgustavo80/2026-DWII","ano":2026,"status":"publicado"},{"id":2,"nome":"Portfólio Angular","descricao":"Portfólio da disciplina Desenvolvimento Web II com catálogo, contato e gestão de projetos.","tecnologias":"Angular, TypeScript, Node.js, Express, MariaDB","link_github":"https://github.com/macielgustavo80/portfolio-angular","ano":2026,"status":"publicado"},{"id":1,"nome":"Harpia","descricao":"Plataforma de gestao de pessoas e operacoes internas, com funcionarios, tarefas, solicitacoes, onboarding, offboarding e recursos de IA.","tecnologias":"Next.js, TypeScript, Tailwind CSS, Prisma e PostgreSQL","link_github":"https://github.com/macielhgustavo/harpia","ano":2026,"status":"publicado"}]
```

```bash
curl -sS -i -X PUT http://localhost:3000/api/projetos/6 -H 'Content-Type: application/json' -d '{"nome": "Agora publicado", "ano": 2026, "status": "publicado"}'
```

```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: *
Content-Type: application/json; charset=utf-8
Content-Length: 34
ETag: W/"22-WlwvzjIGcwA3nQKMcbrfWqZ2nUU"
Date: Mon, 05 Oct 2026 19:36:08 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"mensagem":"Projeto atualizado."}
```

```bash
curl -sS -i -X GET http://localhost:3000/api/projetos/6
```

```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: *
Content-Type: application/json; charset=utf-8
Content-Length: 95
ETag: W/"5f-M8LEaq2HODOba2atgHSPGnCg8MI"
Date: Mon, 05 Oct 2026 19:36:08 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"id":6,"nome":"Agora publicado","descricao":"","tecnologias":"","link_github":null,"ano":2026}
```

```bash
curl -sS -i -X DELETE http://localhost:3000/api/projetos/6
```

```http
HTTP/1.1 204 No Content
X-Powered-By: Express
Access-Control-Allow-Origin: *
Date: Mon, 05 Oct 2026 19:36:08 GMT
Connection: keep-alive
Keep-Alive: timeout=5
```

```bash
curl -sS -i -X POST http://localhost:3000/api/contato -H 'Content-Type: application/json' -d '{"nome": "Aluno", "email": "aluno@example.com", "mensagem": "Teste de contato Node."}'
```

```http
HTTP/1.1 201 Created
X-Powered-By: Express
Access-Control-Allow-Origin: *
Content-Type: application/json; charset=utf-8
Content-Length: 44
ETag: W/"2c-ZUH1nDDuTAE5dhUHJ/L15D0o5xE"
Date: Mon, 05 Oct 2026 19:36:08 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"mensagem":"Mensagem enviada com sucesso."}
```

```bash
curl -sS -i -X GET http://localhost:3000/api/projetos
```

```http
HTTP/1.1 500 Internal Server Error
X-Powered-By: Express
Access-Control-Allow-Origin: *
Content-Type: application/json; charset=utf-8
Content-Length: 29
ETag: W/"1d-ck0c+opfaBRY0hP+3tFzq4Un0W8"
Date: Mon, 05 Oct 2026 19:36:09 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"erro":"Falha no servidor."}
```

```bash
curl -sS -i -X POST http://localhost:3000/api/projetos -H 'Content-Type: application/json' -d '{"nome": "Banco fora", "ano": 2026}'
```

```http
HTTP/1.1 500 Internal Server Error
X-Powered-By: Express
Access-Control-Allow-Origin: *
Content-Type: application/json; charset=utf-8
Content-Length: 29
ETag: W/"1d-ck0c+opfaBRY0hP+3tFzq4Un0W8"
Date: Mon, 05 Oct 2026 19:36:09 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"erro":"Falha no servidor."}
```

```bash
curl -sS -i -X GET http://localhost:3000/api/projetos
```

```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: *
Content-Type: application/json; charset=utf-8
Content-Length: 834
ETag: W/"342-z5XCF9vc7AHdzXPFCTPve03hK2c"
Date: Mon, 05 Oct 2026 19:36:09 GMT
Connection: keep-alive
Keep-Alive: timeout=5

[{"id":1,"nome":"Harpia","descricao":"Plataforma de gestao de pessoas e operacoes internas, com funcionarios, tarefas, solicitacoes, onboarding, offboarding e recursos de IA.","tecnologias":"Next.js, TypeScript, Tailwind CSS, Prisma e PostgreSQL","link_github":"https://github.com/macielhgustavo/harpia","ano":2026},{"id":2,"nome":"Portfólio Angular","descricao":"Portfólio da disciplina Desenvolvimento Web II com catálogo, contato e gestão de projetos.","tecnologias":"Angular, TypeScript, Node.js, Express, MariaDB","link_github":"https://github.com/macielgustavo80/portfolio-angular","ano":2026},{"id":3,"nome":"Desenvolvimento Web II","descricao":"Repositório de atividades da disciplina Desenvolvimento Web II.","tecnologias":"HTML, CSS, JavaScript","link_github":"https://github.com/macielgustavo80/2026-DWII","ano":2026}]
```

#### Sete curls da tranca

Executados em 08/12/2026 com Express e MariaDB isolado, inicializado pelos
scripts `sql/setup.sql` e `sql/usuarios.sql`. Para repetir, crie uma conta de
teste conforme a [Aula 24](#aula-24-a-tranca), inicie a API e ajuste `API` para
o endereço usado. Os comandos usam `jq` para guardar o JWT e o id.

```bash
API=http://localhost:3000/api
read -rp 'Email da conta de teste: ' EMAIL_TESTE
read -rsp 'Senha da conta de teste: ' SENHA_TESTE
printf '\n'
RESPOSTA=$(mktemp)

dados_login() {
  EMAIL_TESTE="$EMAIL_TESTE" SENHA_TESTE="$1" node -p \
    'JSON.stringify({email: process.env.EMAIL_TESTE, senha: process.env.SENHA_TESTE})'
}

# 1. Login correto
dados_login "$SENHA_TESTE" | curl -sS "$API/login" \
  -H 'Content-Type: application/json' --data-binary @- \
  -o "$RESPOSTA" -w 'HTTP %{http_code}\n'
TOKEN=$(jq -er '.token' "$RESPOSTA")
jq -c '.token = "[omitido]"' "$RESPOSTA"

# 2. Login com senha errada
dados_login 'senha-incorreta' | curl -sS -i "$API/login" \
  -H 'Content-Type: application/json' --data-binary @-
unset SENHA_TESTE EMAIL_TESTE

# 3. POST sem token
curl -sS -i "$API/projetos" -H 'Content-Type: application/json' \
  -d '{"nome":"Teste da tranca","ano":2026}'

# 4. POST com token
curl -sS "$API/projetos" -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' -d '{"nome":"Teste da tranca","ano":2026}' \
  -o "$RESPOSTA" -w 'HTTP %{http_code}\n'
cat "$RESPOSTA"
ID=$(jq -er '.id' "$RESPOSTA")
rm -f "$RESPOSTA"

# 5. PUT com token
curl -sS -i -X PUT "$API/projetos/$ID" -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' -d '{"nome":"Teste da tranca editado","ano":2026}'

# 6. DELETE sem token
curl -sS -i -X DELETE "$API/projetos/$ID"

# 7. GET público sem token
curl -sS -i "$API/projetos"

# Limpeza do registro temporário
curl -sS -i -X DELETE "$API/projetos/$ID" -H "Authorization: Bearer $TOKEN"
```

Respostas observadas. O JWT foi ocultado e o GET mostra apenas o projeto
criado para o teste.

| Curl | HTTP | Corpo |
| --- | --- | --- |
| 1. Login correto | 200 | `{"token":"[omitido]"}` |
| 2. Login errado | 401 | `{"erro":"Email ou senha invalidos"}` |
| 3. POST sem token | 401 | `{"erro":"Token ausente"}` |
| 4. POST com token | 201 | `{"id":5}` |
| 5. PUT com token | 200 | `{"mensagem":"Projeto atualizado."}` |
| 6. DELETE sem token | 401 | `{"erro":"Token ausente"}` |
| 7. GET público sem token | 200 | `{"id":5,"nome":"Teste da tranca editado","descricao":"","tecnologias":"","link_github":null,"ano":2026}` |

O DELETE com token confirmou a remoção com HTTP 204. O login com e-mail
inexistente recebeu o mesmo HTTP 401 e corpo que o login com senha incorreta.

#### Escritas no catálogo

A criação e a edição recebem `nome` e `categoria` obrigatórios. `descricao` e
`ano_criacao` são opcionais. O status padrão é `ativo`. Use `inativo` para
ocultar uma tecnologia nas leituras públicas. O PUT substitui os campos.

```bash
curl -sS -i "$API/tecnologias" -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"nome":"Tecnologia de teste","categoria":"Backend","ano_criacao":2010}'
# Use o id retornado pelo POST
read -rp 'Id da tecnologia de teste: ' TEC_ID
curl -sS -i -X PUT "$API/tecnologias/$TEC_ID" -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"nome":"Tecnologia de teste editada","categoria":"Backend","ano_criacao":2010,"status":"inativo"}'
curl -sS -i -X DELETE "$API/tecnologias/$TEC_ID" -H "Authorization: Bearer $TOKEN"
unset TOKEN TEC_ID ID
```

No banco de teste, POST devolveu HTTP 201 com `{"id":7}`, PUT devolveu HTTP 200
com `{"mensagem":"Tecnologia atualizada."}` e DELETE devolveu HTTP 204 sem corpo.
Os três pedidos sem o cabeçalho Bearer devolveram HTTP 401 com
`{"erro":"Token ausente"}`. Após o PUT para `inativo`, o item sumiu da lista
pública e o GET por id devolveu 404. A segunda exclusão devolveu 404.

### Aula 24: a tranca

A senha é armazenada como hash bcrypt. O login devolve um token com validade de duas horas.
Escolhi duas horas para permitir o uso da gestão durante a aula e limitar por quanto tempo um token exposto funciona.
Uma mensagem única para e-mail inexistente e senha incorreta evita revelar, pela resposta do login, quais e-mails estão cadastrados.
POST, PUT e DELETE de projetos e tecnologias exigem `Authorization: Bearer` com esse token.
As leituras públicas continuam disponíveis; a listagem com `?todos=1` exige login.

Para criar a tabela e o usuário de Gustavo Maciel, na raiz do repositório:

```bash
sudo mariadb dwii_db < sql/usuarios.sql
cd api-node
npm install
read -rp 'Email de acesso de Gustavo Maciel: ' EMAIL_GUSTAVO
read -rsp 'Senha para o acesso de Gustavo Maciel: ' SENHA_GUSTAVO; echo
NEW_USER_EMAIL="$EMAIL_GUSTAVO" NEW_USER_PASSWORD="$SENHA_GUSTAVO" node criar-usuario.js
unset SENHA_GUSTAVO EMAIL_GUSTAVO
npm start
```

A senha é escolhida no terminal e não é salva no repositório. Sem `JWT_SECRET`,
a API gera uma chave aleatória ao iniciar; nesse caso, reiniciar invalida os tokens.
Para manter a chave entre reinícios, defina `JWT_SECRET` no ambiente antes de iniciar.

Com a API ligada, em outro terminal, faça login e guarde o token:

```bash
read -rp 'Email de acesso de Gustavo Maciel: ' EMAIL_GUSTAVO
read -rsp 'Senha de Gustavo Maciel: ' SENHA_GUSTAVO; echo
TOKEN=$(EMAIL_GUSTAVO="$EMAIL_GUSTAVO" SENHA_GUSTAVO="$SENHA_GUSTAVO" node -e 'process.stdout.write(JSON.stringify({email:process.env.EMAIL_GUSTAVO,senha:process.env.SENHA_GUSTAVO}))' | curl -fsS http://localhost:3000/api/login -H 'Content-Type: application/json' --data-binary @- | node -e 'let texto="";process.stdin.on("data",p=>texto+=p);process.stdin.on("end",()=>process.stdout.write(JSON.parse(texto).token))')
unset SENHA_GUSTAVO EMAIL_GUSTAVO
curl -i http://localhost:3000/api/projetos?todos=1 -H "Authorization: Bearer $TOKEN"
```

`npm test` dentro de `api-node` verifica login, token ausente, inválido e expirado,
bloqueio das escritas de projetos e tecnologias e manutenção das leituras públicas
usando um banco simulado. Os [sete curls da tranca](#sete-curls-da-tranca) registram
as respostas com MariaDB real.

#### Limites da API

- A API ainda não revoga tokens individualmente. Sair pela gestão apaga o token
  do navegador, e o JWT emitido permanece válido até expirar.
- Todas as contas autenticadas têm a mesma permissão de escrita. A API ainda não
  separa permissões por perfil ou pelo dono do registro.

### Aula 25: Portfólio em React

Portfólio de Gustavo Maciel em React com Vite. Para rodar, na raiz do repositório:

```bash
cd portfolio-react
npm install
npm run dev
```

Abra `http://localhost:5173` ou a porta 5173 na aba PORTS do Codespace.
Esta aula usa dados nas props e funciona sem ligar a API. Os quatro links do menu
ficam com `href="#"`, conforme a aula; a navegação por rotas será feita na Aula 28.

O nível B do checkpoint está implementado:

- `portfolio-react/src/Cabecalho.jsx`: nome de Gustavo Maciel e quatro links.
- `portfolio-react/src/CardProjeto.jsx`: recebe os cinco campos por props e só mostra o link quando `link_github` existe.
- `portfolio-react/src/App.jsx`: três cards com Harpia, Portfólio Angular e Desenvolvimento Web II, já registrados neste repositório.
- `portfolio-react/src/Rodape.jsx`: nome, curso, IFPR e ano.
- `portfolio-react/src/index.css`: barra azul, cards e rodapé, com ajuste para telas estreitas.

Para conferir a compilação e o código:

```bash
cd portfolio-react
npm run build
npm run lint
```

### Aulas 26–28: estado, API, rotas e gestão em React

#### Como rodar do zero no Codespace

1. Inicie o MariaDB e, somente se o banco ainda não existir, crie as tabelas e os dados:

   ```bash
   sudo service mariadb start
   sudo mariadb < sql/setup.sql
   sudo mariadb dwii_db < sql/usuarios.sql
   ```

   O usuário `dwii_user` precisa ter acesso ao banco `dwii_db`. Se ainda não foi criado, crie-o no MariaDB e conceda os privilégios. Use a senha que você definiu para esse usuário.

2. Em um terminal, instale e inicie a API. Informe a senha do banco quando o terminal pedir:

   ```bash
   cd api-node
   npm install
   read -rsp 'Senha do MariaDB para dwii_user: ' DB_PASSWORD; echo
   DB_PASSWORD="$DB_PASSWORD" npm start
   ```

3. No painel **PORTS**, marque a porta **3000** como **Public**. Copie o endereço encaminhado e coloque-o, sem a barra final, em `portfolio-react/src/api.js`.

4. Em outro terminal, instale e inicie o front:

   ```bash
   cd portfolio-react
   npm install
   npm run dev
   ```

5. Marque a porta **5173** como **Public** e abra o endereço encaminhado. A raiz `/` mostra o portfólio; `/gestao` abre o login e a administração; outros caminhos mostram a tela de endereço não encontrado.

Para criar a conta da gestão, primeiro confirme que a tabela `usuarios` foi criada no passo 1. Em `api-node`, informe e-mail e senha no terminal. As variáveis evitam colocar a senha como argumento do comando:

```bash
read -rp 'E-mail de acesso: ' EMAIL_GESTAO
read -rsp 'Senha da conta de gestão: ' SENHA_GESTAO; echo
read -rsp 'Senha do MariaDB para dwii_user: ' DB_PASSWORD; echo
NEW_USER_EMAIL="$EMAIL_GESTAO" NEW_USER_PASSWORD="$SENHA_GESTAO" DB_PASSWORD="$DB_PASSWORD" node criar-usuario.js
unset EMAIL_GESTAO SENHA_GESTAO DB_PASSWORD
```

A senha da conta é armazenada pela API como hash bcrypt. Ela não deve ser colocada no código nem no README.

#### Telas e pedidos à API

| Tela | Pedido à API | Precisa de token? |
| --- | --- | --- |
| Início (`/`) | `GET /api/projetos` e `GET /api/tecnologias` | Não |
| Gestão (`/gestao`), login | `POST /api/login` | Não |
| Gestão, lista | `GET /api/projetos?todos=1` | Sim |
| Gestão, cadastro | `POST /api/projetos` | Sim |
| Gestão, edição | `PUT /api/projetos/:id` | Sim |
| Gestão, exclusão | `DELETE /api/projetos/:id` | Sim |
| Contato | O formulário só mostra uma confirmação local | Não |

Projetos e tecnologias são buscados com `fetch` dentro de `useEffect` com `[]`. As respostas HTTP são verificadas com `resposta.ok`. As telas mostram carregamento, erro e mensagem própria para lista vazia. O endereço-base da API fica centralizado em `portfolio-react/src/api.js`. A gestão usa os cinco campos do projeto, atualiza a lista após salvar ou excluir e manda o token Bearer. Se uma operação protegida recebe 401, o front apaga o token e volta ao login com um aviso.

#### O que este front ainda não faz

- O formulário de contato não envia os dados à API; a confirmação é apenas local.
- O token não é renovado automaticamente; depois de duas horas, é necessário entrar novamente.

#### Por que esconder a tela não protege os dados

Esconder a página só muda o que o navegador mostra. A API ainda precisa conferir o token em cada operação protegida. Sem essa conferência, alguém poderia chamar os endereços da API por fora do site. A senha da conta fica como hash no banco, não no código.

#### Quatro commits das Aulas 25 a 28

Para o histórico exigido na rubrica, mantenha um commit por aula, com mensagens que expliquem o conteúdo:

1. `Aula 25: cria portfólio React com cards`
2. `Aula 26: adiciona estado e formulário de contato`
3. `Aula 27: busca projetos e tecnologias da API`
4. `Aula 28: adiciona rotas e gestão autenticada`

Confira antes do push se `node_modules`, arquivos `.env` e senhas não foram incluídos no Git.

## Aula 29 — Entrega C: O Portfólio Publicado

- Repositório público: [macielgustavo80/portfolio-angular](https://github.com/macielgustavo80/portfolio-angular).
- Endereço do GitHub Pages: [macielgustavo80.github.io/portfolio-angular/](https://macielgustavo80.github.io/portfolio-angular/).
- O frontend publicado está em `portfolio-react/`. O Angular original está em `portfolio-angular/`.
- O backend atual está em `api-node/` (Node.js e Express). A API PHP das aulas anteriores está em `api/`.
- O MariaDB usa os scripts `sql/setup.sql` (esquema e dados iniciais) e `sql/usuarios.sql` (contas da gestão).

### Executar localmente

1. Inicie o MariaDB. Se o banco ainda não existir, execute os scripts abaixo na raiz do repositório. Crie o usuário do banco como explicado em [Configuração do banco](#configuração-do-banco).

   ```bash
   sudo service mariadb start
   sudo mariadb < sql/setup.sql
   sudo mariadb dwii_db < sql/usuarios.sql
   ```

2. Em um terminal, instale as dependências da API e exporte a senha do banco antes de iniciá-la. Para cadastrar uma conta da gestão, use as variáveis `NEW_USER_EMAIL` e `NEW_USER_PASSWORD` conforme a Aula 28.

   ```bash
   cd api-node
   npm ci
   read -rsp 'Senha do MariaDB: ' DB_PASSWORD && printf '\n'
   export DB_PASSWORD
   npm start
   ```

3. Em outro terminal, a partir da raiz, configure e inicie o React. Abra `http://localhost:5173/`.

   ```bash
   cd portfolio-react
   npm ci
   cp .env.example .env
   npm run dev
   ```

### Variáveis de ambiente

| Variável | Onde configurar | Uso |
| --- | --- | --- |
| `VITE_API_URL` | `portfolio-react/.env` em desenvolvimento | URL base da API, sem `/api`. O exemplo usa `http://localhost:3000`. No Codespace, use a URL HTTPS da porta pública 3000. |
| `VITE_API_URL` | `portfolio-react/.env.production.local` para personalizar a publicação | Substitui o endereço público padrão de `.env.production`. Deixe vazio para iniciar diretamente pelas cópias. O Vite incorpora o endereço com `import.meta.env` na hora do build. |
| `DB_PASSWORD`, `DB_USER`, `DB_NAME`, `DB_SOCKET` | Ambiente da API Node | Senha e configuração do MariaDB. Para TCP, use `DB_HOST` e, se necessário, `DB_PORT`. |
| `JWT_SECRET`, `PORT` | Ambiente da API Node | Segredo do token e porta HTTP. Sem `JWT_SECRET`, a API gera outra chave a cada início. |

O prefixo `VITE_` torna o valor público no JavaScript. Guarde senhas e segredos apenas no ambiente do servidor. Ao iniciar a API PHP histórica, forneça também `DB_PASSWORD` ao processo PHP.

### Publicar novamente

Na raiz do repositório, com o ambiente de produção já configurado:

```bash
cd portfolio-react
npm ci
npm run publicar
cd ..
git add docs
git commit -m "chore: atualiza publicação do portfólio"
git push origin main
```

Se houver alterações nos fontes ou nas cópias, inclua esses arquivos no mesmo commit. Na primeira publicação, em **Settings → Pages**, selecione **Deploy from a branch**, **main**, **/docs** e salve. Confirme o resultado da implantação em **Actions**. O script prepara `docs/index.html`, `docs/gestao/index.html`, `docs/404.html`, os recursos estáticos e as cópias JSON.

Antes de apresentar, abra o endereço do Pages em uma janela anônima. Confira projetos, catálogo, acesso direto e recarga de `/portfolio-angular/gestao/` e um caminho inexistente. Para demonstrar a gestão, ligue o MariaDB e a API, deixe pública a porta 3000 do Codespace e confirme que a URL do build responde aos dois endpoints públicos. Para demonstrar as cópias, teste com a API desligada.

### Comportamento com e sem API

| Recurso | Com API disponível | Com API indisponível |
| --- | --- | --- |
| Projetos | Mostra os projetos publicados retornados pela API, inclusive o estado de lista vazia. | Mostra `public/dados/projetos.json` com um aviso discreto. Se a cópia falhar, mostra uma mensagem em português. |
| Catálogo | Mostra as tecnologias da API e indica o carregamento e a lista vazia. | Mostra `public/dados/tecnologias.json` com aviso. Se a cópia falhar, mostra o erro sem manter o carregamento aberto. |
| Gestão | Permite login e cadastro, edição e exclusão com token, confirmados pela API. | Mostra a indisponibilidade em português. As operações dependem de confirmação da API para exibir sucesso. |
| Páginas e arquivos estáticos | O GitHub Pages serve a navegação, a página desconhecida e os recursos estáticos. | A navegação e os recursos continuam disponíveis no Pages com o Codespace desligado. |

As cópias em `portfolio-react/public/dados/` foram exportadas dos endpoints públicos da API Node com o MariaDB inicializado pelo `sql/setup.sql`. Elas contêm três projetos publicados e seis tecnologias ativas.

### Dados dinâmicos e alterações no código

O navegador consulta a API quando carrega os projetos. Se um projeto for publicado no banco, a próxima consulta já recebe o dado novo. O CSS faz parte dos arquivos do build, por isso uma alteração de estilo só chega ao Pages depois de gerar e publicar os arquivos novamente.

### Autoavaliação da Entrega C

| Critérios da atividade | Evidências |
| --- | --- |
| C — Publicação e rotas | `portfolio-react/package.json` define o script `publicar`, `src/main.jsx` aplica o caminho base e `scripts/publicar.js` gera os arquivos de rotas em `docs/`. O HTML traz título e idioma. A publicação é confirmada pelo acesso anônimo à URL do Pages. |
| B — Projetos e ambiente | `public/dados/projetos.json` contém os projetos públicos do banco. `src/api.js`, `.env.example` e `src/useListaPublica.js` mostram a configuração, a prioridade da API e a cópia. Esta seção documenta os dois modos. |
| A — Catálogo, gestão e acabamento | `public/dados/tecnologias.json` e `src/Catalogo.jsx` cobrem os estados do catálogo. `src/Gestao.jsx` e `src/NovoProjeto.jsx` exibem indisponibilidade e exigem confirmação da API para gravações. `index.html` e `public/favicon.png` personalizam a aba e os metadados. |

Conceito pretendido: **A**, com a confirmação da publicação e dos fluxos no endereço do Pages.
