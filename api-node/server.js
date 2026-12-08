const express = require('express');
const cors = require('cors');
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken")
const pool = require('./db');
const SEGREDO = process.env.JWT_SECRET || require('node:crypto').randomBytes(32).toString('hex');


// A função também permite testar as rotas sem trocar o banco de produção.
function criarApp(banco = pool) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  const campos = 'id, nome, descricao, tecnologias, link_github, ano';
  app.get('/api/projetos', (req, res, next) => {
    if (req.query.todos === '1') return autenticar(req, res, next);
    next();
  }, async (req, res) => {
    const todos = req.query.todos === '1';
    const [linhas] = await banco.query(todos
      ? `SELECT ${campos}, status FROM projetos ORDER BY ano DESC, id DESC`
      : `SELECT ${campos} FROM projetos WHERE status = 'publicado' ORDER BY ano DESC, id`);
    res.json(linhas);
  });

  app.get('/api/projetos/:id', async (req, res) => {
    const [linhas] = await banco.execute(
      `SELECT ${campos} FROM projetos WHERE id = ? AND status = 'publicado'`, [req.params.id]);
    if (!linhas.length) return res.status(404).json({ erro: 'Projeto não encontrado.' });
    res.json(linhas[0]);
  });

  const camposTecnologia = 'id, nome, categoria, descricao, ano_criacao';
  app.get('/api/tecnologias', async (req, res) => {
    const [linhas] = await banco.query(
      `SELECT ${camposTecnologia} FROM tecnologias WHERE status = 'ativo' ORDER BY categoria, nome`);
    res.json(linhas);
  });
  app.get('/api/tecnologias/:id', async (req, res) => {
    const [linhas] = await banco.execute(
      `SELECT ${camposTecnologia} FROM tecnologias WHERE id = ? AND status = 'ativo'`, [req.params.id]);
    if (!linhas.length) return res.status(404).json({ erro: 'Tecnologia não encontrada.' });
    res.json(linhas[0]);
  });

  function validarTecnologia(dados) {
    const nome = typeof dados?.nome === 'string' ? dados.nome.trim() : '';
    const categoria = typeof dados?.categoria === 'string' ? dados.categoria.trim() : '';
    if (!nome || !categoria) return { erro: 'Informe o nome e a categoria da tecnologia.' };
    if (nome.length > 100 || categoria.length > 50) return { erro: 'Nome ou categoria maior que o limite do campo.' };

    const { descricao = null, ano_criacao = null, status = 'ativo' } = dados;
    if (descricao !== null && (typeof descricao !== 'string' || Buffer.byteLength(descricao) > 65535)) {
      return { erro: 'Descrição inválida.' };
    }
    if (ano_criacao !== null && (!Number.isInteger(ano_criacao) || ano_criacao < 1 || ano_criacao > 2147483647)) {
      return { erro: 'Ano de criação inválido.' };
    }
    if (!['ativo', 'inativo'].includes(status)) return { erro: 'Status da tecnologia inválido.' };
    return { valores: [nome, categoria, descricao, ano_criacao, status] };
  }

  function validarIdTecnologia(req, res, next) {
    if (!/^\d+$/.test(req.params.id)) return res.status(400).json({ erro: 'ID da tecnologia inválido.' });
    next();
  }

  app.post('/api/tecnologias', autenticar, async (req, res) => {
    const dados = validarTecnologia(req.body);
    if (dados.erro) return res.status(400).json({ erro: dados.erro });
    const [resultado] = await banco.execute(
      'INSERT INTO tecnologias (nome, categoria, descricao, ano_criacao, status) VALUES (?, ?, ?, ?, ?)', dados.valores);
    res.status(201).json({ id: resultado.insertId });
  });

  app.put('/api/tecnologias/:id', autenticar, validarIdTecnologia, async (req, res) => {
    const dados = validarTecnologia(req.body);
    if (dados.erro) return res.status(400).json({ erro: dados.erro });
    const [resultado] = await banco.execute(
      'UPDATE tecnologias SET nome = ?, categoria = ?, descricao = ?, ano_criacao = ?, status = ? WHERE id = ?',
      [...dados.valores, req.params.id]);
    if (!resultado.affectedRows) return res.status(404).json({ erro: 'Tecnologia não encontrada.' });
    res.json({ mensagem: 'Tecnologia atualizada.' });
  });

  app.delete('/api/tecnologias/:id', autenticar, validarIdTecnologia, async (req, res) => {
    const [resultado] = await banco.execute('DELETE FROM tecnologias WHERE id = ?', [req.params.id]);
    if (!resultado.affectedRows) return res.status(404).json({ erro: 'Tecnologia não encontrada.' });
    res.status(204).end();
  });

  function validar(dados) {
    if (!dados || typeof dados.nome !== 'string' || !dados.nome.trim()) {
      return { erro: 'Informe pelo menos o nome do projeto.' };
    }
    const ano = Number(dados.ano ?? new Date().getFullYear());
    const status = dados.status ?? 'publicado';
    if (!Number.isInteger(ano) || ano < 2000 || ano > 2100) return { erro: 'Ano inválido.' };
    if (!['rascunho', 'publicado', 'arquivado'].includes(status)) return { erro: 'Status inválido.' };
    for (const campo of ['descricao', 'tecnologias', 'link_github']) {
      if (dados[campo] != null && typeof dados[campo] !== 'string') return { erro: 'Campos de texto inválidos.' };
    }
    if (dados.nome.trim().length > 120 || (dados.tecnologias || '').length > 200 || (dados.link_github || '').length > 300) {
      return { erro: 'Texto maior que o limite do campo.' };
    }
    return { valores: [dados.nome.trim(), dados.descricao ?? '', dados.tecnologias ?? '',
      dados.link_github?.trim() || null, ano, status] };
  }

  app.post('/api/projetos', autenticar, async (req, res) => {
    const dados = validar(req.body);
    if (dados.erro) return res.status(400).json({ erro: dados.erro });
    const [resultado] = await banco.execute(
      'INSERT INTO projetos (nome, descricao, tecnologias, link_github, ano, status) VALUES (?, ?, ?, ?, ?, ?)', dados.valores);
    res.status(201).json({ id: resultado.insertId });
  });
  app.put('/api/projetos/:id',autenticar, async (req, res) => {
    const dados = validar(req.body);
    if (dados.erro) return res.status(400).json({ erro: dados.erro });
    const [resultado] = await banco.execute(
      'UPDATE projetos SET nome = ?, descricao = ?, tecnologias = ?, link_github = ?, ano = ?, status = ? WHERE id = ?',
      [...dados.valores, req.params.id]);
    if (!resultado.affectedRows) return res.status(404).json({ erro: 'Projeto não encontrado.' });
    res.json({ mensagem: 'Projeto atualizado.' });
  });
  app.delete('/api/projetos/:id', autenticar, async (req, res) => {
    const [resultado] = await banco.execute('DELETE FROM projetos WHERE id = ?', [req.params.id]);
    if (!resultado.affectedRows) return res.status(404).json({ erro: 'Projeto não encontrado.' });
    res.status(204).end();
  });

  // Mantém o formulário da Aula 18 funcionando na API agora em uso.
  app.post('/api/contato', async (req, res) => {
    const dados = req.body || {};
    const nome = typeof dados.nome === 'string' ? dados.nome.trim() : '';
    const email = typeof dados.email === 'string' ? dados.email.trim() : '';
    const mensagem = typeof dados.mensagem === 'string' ? dados.mensagem.trim() : '';
    const erros = {};
    if (nome.length < 3 || nome.length > 120) erros.nome = 'Informe um nome entre 3 e 120 caracteres.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) erros.email = 'Informe um e-mail válido.';
    if (mensagem.length < 10) erros.mensagem = 'A mensagem precisa ter pelo menos 10 caracteres.';
    if (Object.keys(erros).length) return res.status(400).json({ erros });
    await banco.execute('INSERT INTO contatos (nome, email, mensagem) VALUES (?, ?, ?)', [nome, email, mensagem]);
    res.status(201).json({ mensagem: 'Mensagem enviada com sucesso.' });
  });

  app.post('/api/login', async (req, res) => {
    try {
      const dados = req.body;
      if (!dados || typeof dados.email !== 'string' || !dados.email.trim() ||
          typeof dados.senha !== 'string' || !dados.senha) {
        return res.status(400).json({
          erro: 'Informe email e senha'
        });
      }
      const [linhas] = await banco.execute(
        'SELECT id, email, senha_hash FROM usuarios WHERE email = ?',
        [dados.email]
      );
      const usuario = linhas[0];
      if (!usuario) {
        return res.status(401).json({
          erro: 'Email ou senha invalidos'
        });
      }
      const confere = await bcrypt.compare(
        dados.senha,
        usuario.senha_hash
      );
      if (!confere) {
        return res.status(401).json({
          erro: 'Email ou senha invalidos'
        });
      }
      const token = jwt.sign(
        { id: usuario.id, email: usuario.email },
        SEGREDO,
        { expiresIn: '2h' }
      );
      return res.json({ token });
    } catch (erro) {
      console.error('Falha no login:', erro.message);
      return res.status(500).json({
        erro: 'Falha no servidor.'
      });
    }
  });
  function autenticar(req, res, next) {
    const cabecalho = req.headers.authorization ?? '';
    const token = /^Bearer ([^\s]+)$/i.exec(cabecalho)?.[1];
    if (!token) {
      return res.status(401).json({ erro: 'Token ausente' });
    }
    try {
      req.usuario = jwt.verify(token, SEGREDO);
      next();
    } catch (erro) {
      return res.status(401).json({ erro: 'Token invalido ou expirado' });
    }
  }

  app.use((req, res) => res.status(404).json({ erro: 'Rota não encontrada.' }));
  // Express 5 encaminha as rejeições dos handlers async para este middleware.
  app.use((erro, req, res, next) => {
    if (erro.type === 'entity.parse.failed') return res.status(400).json({ erro: 'JSON inválido.' });
    if (erro.type === 'entity.too.large') return res.status(413).json({ erro: 'Corpo muito grande.' });
    console.error('Falha na API:', erro.code || erro.message);
    res.status(500).json({ erro: 'Falha no servidor.' });
  });
  return app;
}


if (require.main === module) {
  const porta = Number(process.env.PORT || 3000);
  criarApp().listen(porta, '0.0.0.0', () => console.log(`API no ar em http://localhost:${porta}`));
}
module.exports = { criarApp };
