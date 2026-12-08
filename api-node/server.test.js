const { test } = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
process.env.JWT_SECRET = 'segredo-exclusivo-do-teste-de-autenticacao';
const { criarApp } = require('./server');

// Testa o contrato HTTP e a falha do banco sem depender de um MariaDB instalado.
test('contrato HTTP, validação, CORS e isolamento de erros', async (t) => {
  const projetos = new Map();
  let proximoId = 1;
  let falhar = false;
  const senhaHash = await bcrypt.hash('senha-do-teste', 10);
  const banco = {
    async query(sql) {
      if (falhar) throw new Error('detalhe interno do banco');
      if (sql.includes('FROM tecnologias')) return [[{ id: 1, nome: 'Node.js' }]];
      return [[...projetos.values()].filter(p => !sql.includes("status = 'publicado'") || p.status === 'publicado')];
    },
    async execute(sql, valores) {
      if (falhar) throw new Error('detalhe interno do banco');
      if (sql.includes('FROM usuarios')) return [[...(valores[0] === 'gustavo@teste.dev' ? [{ id: 1, email: valores[0], senha_hash: senhaHash }] : [])]];
      if (sql.startsWith('INSERT INTO contatos')) return [{ insertId: 1 }];
      if (sql.startsWith('INSERT')) {
        const id = proximoId++;
        projetos.set(id, Object.fromEntries(['nome', 'descricao', 'tecnologias', 'link_github', 'ano', 'status'].map((k, i) => [k, valores[i]]).concat([['id', id]])));
        return [{ insertId: id }];
      }
      const id = Number(valores.at(-1));
      const projeto = projetos.get(id);
      if (sql.startsWith('UPDATE')) {
        if (projeto) ['nome', 'descricao', 'tecnologias', 'link_github', 'ano', 'status'].forEach((k, i) => projeto[k] = valores[i]);
        return [{ affectedRows: projeto ? 1 : 0 }];
      }
      if (sql.startsWith('DELETE')) return [{ affectedRows: projetos.delete(id) ? 1 : 0 }];
      return [[...(projeto && projeto.status === 'publicado' ? [projeto] : [])]];
    }
  };
  const servidor = criarApp(banco).listen(0, '127.0.0.1');
  await new Promise(resolve => servidor.once('listening', resolve));
  t.after(() => new Promise(resolve => servidor.close(resolve)));
  const base = `http://127.0.0.1:${servidor.address().port}/api`;
  let token;
  const pedir = (rota, method = 'GET', dados) => fetch(base + rota, { method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: dados === undefined ? undefined : JSON.stringify(dados) });
  for (const [rota, metodo] of [['/projetos', 'POST'], ['/projetos/1', 'PUT'], ['/projetos/1', 'DELETE'], ['/projetos?todos=1', 'GET']]) {
    assert.equal((await pedir(rota, metodo)).status, 401);
  }
  assert.equal((await pedir('/login', 'POST', {})).status, 400);
  assert.equal((await pedir('/login', 'POST', { email: [], senha: 123 })).status, 400);
  const errado = await pedir('/login', 'POST', { email: 'gustavo@teste.dev', senha: 'errada' });
  const ausente = await pedir('/login', 'POST', { email: 'ninguem@teste.dev', senha: 'senha-do-teste' });
  assert.equal(errado.status, 401);
  assert.equal(ausente.status, 401);
  assert.deepEqual(await errado.json(), await ausente.json());
  for (const invalido of ['alterado', jwt.sign({ id: 1 }, process.env.JWT_SECRET, { expiresIn: -1 })]) {
    token = invalido;
    assert.equal((await pedir('/projetos', 'POST', { nome: 'Bloqueado' })).status, 401);
  }
  let r = await pedir('/login', 'POST', { email: 'gustavo@teste.dev', senha: 'senha-do-teste' });
  assert.equal(r.status, 200);
  token = (await r.json()).token;
  const usuario = jwt.verify(token, process.env.JWT_SECRET);
  assert.equal(usuario.email, 'gustavo@teste.dev');
  assert.equal(usuario.exp - usuario.iat, 7200);
  assert.equal(usuario.senha_hash, undefined);
  r = await pedir('/projetos', 'POST', { nome: 'Teste', ano: 2026 });
  assert.equal(r.status, 201);
  const { id } = await r.json();
  r = await pedir(`/projetos/${id}`);
  assert.equal(r.status, 200);
  assert.equal((await r.json()).link_github, null);
  assert.equal(r.headers.get('access-control-allow-origin'), '*');
  assert.match(r.headers.get('content-type'), /application\/json/);
  assert.equal((await pedir('/projetos', 'POST', { ano: 2026 })).status, 400);
  assert.equal((await pedir('/projetos', 'POST', { nome: 'Inválido', ano: 'texto' })).status, 400);
  assert.equal((await pedir(`/projetos/${id}`, 'PUT', { nome: 'Editado', ano: 2026 })).status, 200);
  assert.equal((await pedir(`/projetos/${id}`, 'PUT', { nome: 'Editado', ano: 2026 })).status, 200);
  assert.equal((await pedir('/projetos/999', 'PUT', { nome: 'Ausente', ano: 2026 })).status, 404);
  assert.equal((await pedir('/projetos', 'POST', { nome: 'Rascunho', ano: 2026, status: 'rascunho' })).status, 201);
  assert.equal((await (await pedir('/projetos')).json()).length, 1);
  assert.equal((await (await pedir('/projetos?todos=1')).json()).length, 2);
  assert.equal((await pedir('/projetos/2')).status, 404);
  r = await fetch(base + '/projetos/1', { method: 'OPTIONS', headers: { Origin: 'http://localhost:4200', 'Access-Control-Request-Method': 'PUT', 'Access-Control-Request-Headers': 'content-type' } });
  assert.equal(r.status, 204);
  assert.match(r.headers.get('access-control-allow-methods'), /PUT/);
  assert.equal((await pedir(`/projetos/${id}`, 'DELETE')).status, 204);
  assert.equal((await pedir(`/projetos/${id}`, 'DELETE')).status, 404);
  assert.equal((await pedir('/projetos', 'DELETE')).status, 404);
  assert.equal((await pedir('/tecnologias')).status, 200);
  r = await fetch(base + '/projetos', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: '{' });
  assert.equal(r.status, 400);
  assert.equal((await pedir('/contato', 'POST', { nome: 'Aluno', email: 'aluno@example.com', mensagem: 'Teste de contato.' })).status, 201);
  assert.equal((await pedir('/contato', 'POST', {})).status, 400);
  falhar = true;
  r = await pedir('/projetos');
  assert.equal(r.status, 500);
  assert.deepEqual(await r.json(), { erro: 'Falha no servidor.' });
  assert.equal((await pedir('/projetos', 'POST', { nome: 'Falha', ano: 2026 })).status, 500);
  falhar = false;
  assert.equal((await pedir('/projetos')).status, 200);
});

test('a escrita no catálogo exige JWT válido e usa valores parametrizados', async (t) => {
  const comandos = [];
  const banco = {
    async execute(sql, valores) {
      comandos.push({ sql, valores });
      return [{ insertId: 7, affectedRows: valores.at(-1) === '99' ? 0 : 1 }];
    },
  };
  const servidor = criarApp(banco).listen(0, '127.0.0.1');
  await new Promise(resolve => servidor.once('listening', resolve));
  t.after(() => new Promise(resolve => servidor.close(resolve)));

  const url = `http://127.0.0.1:${servidor.address().port}/api/tecnologias`;
  const token = jwt.sign({ id: 1 }, process.env.JWT_SECRET, { expiresIn: '2h' });
  const expirado = jwt.sign({ id: 1 }, process.env.JWT_SECRET, { expiresIn: -1 });
  const tecnologia = { nome: '  Express  ', categoria: '  Backend  ' };
  const pedir = (caminho, method, dados, credencial) => fetch(url + caminho, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(credencial ? { Authorization: 'Bearer ' + credencial } : {}),
    },
    body: dados === undefined ? undefined : JSON.stringify(dados),
  });

  for (const credencial of [undefined, 'inválido', expirado]) {
    assert.equal((await pedir('', 'POST', tecnologia, credencial)).status, 401);
    assert.equal((await pedir('/7', 'PUT', tecnologia, credencial)).status, 401);
    assert.equal((await pedir('/7', 'DELETE', undefined, credencial)).status, 401);
  }
  assert.equal((await pedir('', 'POST', { nome: 'Express' }, token)).status, 400);
  assert.equal((await pedir('', 'POST', { ...tecnologia, ano_criacao: 2020.5 }, token)).status, 400);
  assert.equal((await pedir('/7', 'PUT', { ...tecnologia, status: 'publicado' }, token)).status, 400);
  assert.equal((await pedir('/7abc', 'DELETE', undefined, token)).status, 400);
  assert.equal(comandos.length, 0);

  let resposta = await pedir('', 'POST', tecnologia, token);
  assert.equal(resposta.status, 201);
  assert.deepEqual(await resposta.json(), { id: 7 });
  resposta = await pedir('/7', 'PUT', { ...tecnologia, ano_criacao: 2010, status: 'inativo' }, token);
  assert.equal(resposta.status, 200);
  assert.deepEqual(await resposta.json(), { mensagem: 'Tecnologia atualizada.' });
  resposta = await pedir('/7', 'DELETE', undefined, token);
  assert.equal(resposta.status, 204);
  assert.equal(await resposta.text(), '');

  assert.equal(comandos.length, 3);
  assert.match(comandos[0].sql, /^INSERT INTO tecnologias .* VALUES \(\?, \?, \?, \?, \?\)$/);
  assert.deepEqual(comandos[0].valores, ['Express', 'Backend', null, null, 'ativo']);
  assert.match(comandos[1].sql, /^UPDATE tecnologias .* WHERE id = \?$/);
  assert.deepEqual(comandos[1].valores, ['Express', 'Backend', null, 2010, 'inativo', '7']);
  assert.equal(comandos[2].sql, 'DELETE FROM tecnologias WHERE id = ?');
  assert.deepEqual(comandos[2].valores, ['7']);

  assert.equal((await pedir('/99', 'PUT', tecnologia, token)).status, 404);
  assert.equal((await pedir('/99', 'DELETE', undefined, token)).status, 404);
});
