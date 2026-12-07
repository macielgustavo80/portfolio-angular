const bcrypt = require('bcryptjs');
const pool = require('./db');

async function criar() {
  const email = process.env.NEW_USER_EMAIL || process.argv[2];
  const senha = process.env.NEW_USER_PASSWORD || process.argv[3];
  try {
    if (!email || !senha) {
      console.log('Uso: node criar-usuario.js email senha');
      process.exitCode = 1;
      return;
    }
    const hash = await bcrypt.hash(senha, 10);
    const [resultado] = await pool.execute(
      'INSERT INTO usuarios (email, senha_hash) VALUES (?, ?)', [email, hash]);
    console.log('Usuario ' + resultado.insertId + ' criado: ' + email);
  } catch (erro) {
    console.error(erro.code === 'ER_DUP_ENTRY' ? 'Este email já está cadastrado.' : 'Não foi possível criar o usuário.');
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

criar();
