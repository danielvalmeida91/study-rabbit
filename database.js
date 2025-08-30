// database.js
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./users.db');

db.serialize(() => {
  console.log("Iniciando a criação da tabela 'users'...");

  // Cria a tabela de pedidos se ela não existir
  db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(100) NOT NULL UNIQUE,
        password TEXT NOT NULL
    )`, (err) => {
    if (err) {
      return console.error("Erro ao criar tabela:", err.message);
    }
    console.log("Tabela 'users' criada ou já existente com sucesso.");
  });

  db.run(`CREATE TABLE IF NOT EXISTS roles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL
    )`, (err) => {
    if (err) {
      return console.error("Erro ao criar tabela:", err.message);
    }
    console.log("Tabela 'roles' criada ou já existente com sucesso.");
  });

  db.run(`CREATE TABLE IF NOT EXISTS user_roles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTERGER,
        role_id INTEGER,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (role_id) REFERENCES roles(id)
    )`, (err) => {
    if (err) {
      return console.error("Erro ao criar tabela:", err.message);
    }
    console.log("Tabela 'user_roles' criada ou já existente com sucesso.");
  });

});

db.close((err) => {
  if (err) {
    return console.error(err.message);
  }
  console.log('Conexão com o banco de dados fechada.');
});