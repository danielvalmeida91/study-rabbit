const amqp = require('amqplib');
const sqlite = require('sqlite');
const { findUserByEmail, createUser } = require('./db-functions');
const sqlite3 = require('sqlite3').verbose();

async function validateUser(db, user) {
  const emailAlreadyExists = await db.get("SELECT * FROM users WHERE name = ?", [user.name], (err, row) => {
    console.log('row', row);
    console.log('err', err);
  });
  console.log(emailAlreadyExists);
  if (!emailAlreadyExists)
    return true;

  return false;
}

async function createUserDatabase(db, user) {
  try {
    const sql = `INSERT INTO users (name, email, password) VALUES (?, ?, ?)`;
    const params = [user.name, user.email.trim(), user.password];
    await db.run(sql, params, function (err) {
      if (err) {
        console.error("❌ Erro ao inserir usuário no banco de dados:", err);
      } else {
        console.log(`✅ Usuário inserido com sucesso com ID ${this.lastID}`);
      }
    });
  } catch (error) {

  }
}

async function updateUserDatabase(db, user) {
  try {
    const sql = `UPDATE users SET name = ?, email = ?, password = ? WHERE id = ?`;
    const params = [user.name, user.email, user.password, user.id];
    await db.run(sql, params, function (err) {
      if (err) {
        console.error("❌ Erro ao atualizar usuário no banco de dados:", err);
      } else {
        console.log(`✅ Usuário atualizado com sucesso.`, user);
      }
    });
  } catch (error) {

  }
}

async function consumeQueue() {
  try {
    let db;
    try {
      db = await sqlite.open({
        filename: './users.db', // O arquivo do seu banco
        driver: sqlite3.Database
      });
      // console.log(await db.get(`SELECT * FROM users WHERE email = ?;`, ['matheus@gmail.com']));
      console.log("✅ Conectado ao banco de dados SQLite.")

      // Conecta ao RabbitMQ
      const connection = await amqp.connect('amqp://guest:guest@localhost:5672/');
      const channel = await connection.createChannel();
      await channel.assertQueue('users_create', { durable: true });

      channel.consume('users_create', async (msg) => {
        if (msg !== null) {
          const user = JSON.parse(msg.content.toString());

          if (user.type == 'create') {
            const emailAlreadyExists = await findUserByEmail(user.email);
            if (emailAlreadyExists) {
              console.log("Email já foi usado");
              channel.ack(msg);
              return;
            }

            await createUser({ name: user.name, email: user.email.trim(), password: user.password });
            console.log("Usuário criado com sucesso !!!!", user);
            channel.ack(msg);
            // const canCreateUser = await validateUser(db, user);
            // if (!canCreateUser) {
            //   console.log("Email já foi usado");
            //   channel.ack(msg);
            //   return;
            // }

            // await createUserDatabase(db, user);
            // console.log("Usuário criado com sucesso !!!!", user);
            // channel.ack(msg);
          }

          if (user.type == 'update') {
            const canUpdateUser = await validateUser(db, user);
            if (!canUpdateUser) {
              console.log("O e-mail solicitado já está em uso por outro usuário.");
            }
            await updateUserDatabase(db, user);
            channel.ack(msg);
          }
        }
      }, { noAck: false });

      console.log("[*] Aguardando por mensagens na fila 'users_create'. Para sair, CTRL+C");


    } catch (error) {
      console.error("❌ Erro fatal no consumidor:", error);
      // Se o banco não conectar, o processo deve parar.
      if (db) {
        await db.close();
      }
      process.exit(1);
    }

    // channel.consume('users_create', (msg) => {
    //   if (msg !== null) {
    //     const user = JSON.parse(msg.content.toString());
    //     if (user.type === 'create') {
    //       createUserDatabase(user);
    //       console.log("Received user and i need to insert into database", user);
    //       channel.ack(msg);
    //     }

    //     if (user.type === 'update') {
    //       console.log("Received user and i need to update into database", user);
    //       channel.ack(msg);
    //     }
    //   }
    // })

  } catch (error) {
    console.log("Error in consumer: ", error);
  }
}

consumeQueue();