// db-functions.js
const { pool } = require('./db'); // Importa o pool de conexões

/**
 * Insere um novo usuário no banco de dados.
 * @param {string} name - O nome do usuário.
 * @param {string} email - O e-mail do usuário.
 * @param {string} password - A senha do usuário (já com hash).
 * @returns {Promise<object>} O objeto do usuário recém-criado.
 */
async function createUser({ name, email, password }) {
  // A cláusula "RETURNING *" é uma funcionalidade poderosa do PostgreSQL
  // que retorna a linha inteira que acabou de ser inserida.
  console.log('Criando usuário:', { name, email, password });
  const query = `
        INSERT INTO users (name, email, password) 
        VALUES ($1, $2, $3) 
        RETURNING *;
    `;
  const values = [name, email, password];

  try {
    const result = await pool.query(query, values);
    console.log(`Usuário "${name}" inserido com sucesso.`);
    // result.rows é um array com os resultados. Como inserimos 1, pegamos o primeiro.
    return result.rows[0];
  } catch (error) {
    console.error('Erro ao inserir usuário:', error);
    throw error; // Lança o erro para que a camada de serviço/controller possa tratá-lo
  }
}

/**
 * Busca um usuário pelo seu e-mail.
 * @param {string} email - O e-mail a ser procurado.
 * @returns {Promise<object|null>} O objeto do usuário se encontrado, ou null caso contrário.
 */
async function findUserByEmail(email) {
  const query = `SELECT * FROM users WHERE email = $1;`;
  try {
    const result = await pool.query(query, [email]);
    if (result.rows.length > 0) {
      return result.rows[0]; // Retorna o primeiro usuário encontrado
    }
    return null; // Retorna null se nenhum usuário for encontrado
  } catch (error) {
    console.error('Erro ao buscar usuário por e-mail:', error);
    throw error;
  }
}

/**
 * Busca todos os usuários.
 * @returns {Promise<object|null>} A lista de usuários se encontrado, ou null caso contrário.
 */
async function findAllUsers() {
  const query = `SELECT * FROM users;`;
  try {
    const result = await pool.query(query);
    if (result.rows.length > 0) {
      return result.rows;
    }
    return null; // Retorna null se nenhum usuário for encontrado
  } catch (error) {
    console.error('Erro ao buscar todos os usuários:', error);
    throw error;
  }
}

/**
 * Atualiza os dados de um usuário existente pelo seu ID.
 * @param {number} id - O ID do usuário a ser atualizado.
 * @param {object} updates - Um objeto com os campos a serem atualizados (ex: { name: 'Novo Nome' }).
 * @returns {Promise<object|null>} O objeto do usuário atualizado, ou null se não for encontrado.
 */
async function updateUser(id, updates) {
  // Pega as chaves do objeto de updates (ex: ['name', 'password'])
  const keys = Object.keys(updates);
  if (keys.length === 0) {
    throw new Error("Nenhum campo para atualizar foi fornecido.");
  }

  // Monta a parte SET da query dinamicamente (ex: "name" = $1, "password" = $2)
  // Isso evita SQL Injection e permite atualizar campos flexíveis.
  const setClause = keys.map((key, index) => `"${key}" = $${index + 1}`).join(', ');

  // Os valores para a cláusula SET
  const values = Object.values(updates);

  // O ID do usuário será o último parâmetro na query
  const idIndex = values.length + 1;

  const query = `
        UPDATE users 
        SET ${setClause} 
        WHERE id = $${idIndex} 
        RETURNING *;
    `;

  try {
    const result = await pool.query(query, [...values, id]);
    if (result.rows.length > 0) {
      console.log(`Usuário com ID ${id} atualizado com sucesso.`);
      return result.rows[0];
    }
    return null; // Nenhum usuário encontrado com esse ID
  } catch (error) {
    console.error(`Erro ao atualizar usuário com ID ${id}:`, error);
    throw error;
  }
}

// Exporta as funções para serem usadas em outras partes da aplicação
module.exports = {
  createUser,
  findUserByEmail,
  updateUser,
  findAllUsers
};