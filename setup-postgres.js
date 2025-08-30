const { Pool } = require('pg');

const pool = new Pool({
  user: 'root',
  host: 'localhost',
  database: 'api_rabbit',
  password: 'root',
  port: 5432
});

const createTablesQuery = `
    CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(100) NOT NULL UNIQUE,
        password TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS roles (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_roles (
        id SERIAL PRIMARY KEY,
        user_id INTEGER,
        role_id INTEGER,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
    );
`;

async function setupDatabase() {
  let client;
  try {
    console.log("🚀 Conectando ao banco de dados PostgreSQL...");
    client = await pool.connect();
    console.log("✅ Conexão estabelecida com sucesso!");

    console.log("📝 Executando script para criar tabelas...");
    await client.query(createTablesQuery);
    console.log("🎉 Tabelas criadas ou já existentes com sucesso!");

  } catch (error) {
    console.error("❌ Erro durante o setup do banco de dados:", error);
  } finally {
    if (client) {
      // Libera o cliente de volta para o pool
      client.release();
      console.log("🚪 Conexão com o cliente liberada.");
    }
    // Encerra o pool de conexões
    await pool.end();
    console.log("👋 Pool de conexões encerrado.");
  }
}

// Chama a função para iniciar o processo
setupDatabase();
