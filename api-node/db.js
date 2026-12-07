const mysql = require("mysql2/promise");

const endereco = process.env.DB_HOST
    ? { host: process.env.DB_HOST, port: Number(process.env.DB_PORT || 3306) }
    : { socketPath: process.env.DB_SOCKET || "/run/mysqld/mysqld.sock" };

const pool = mysql.createPool({
    ...endereco,
    user: process.env.DB_USER || "dwii_user",
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || "dwii_db"
});

module.exports = pool;
