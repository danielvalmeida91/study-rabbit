const fastify = require('fastify')({ logger: true }); // Enables logging
const amqp = require('amqplib');
const { findAllUsers } = require('./db-functions');

let channel;

async function connectRabbitMQ() {
  try {
    const connection = await amqp.connect('amqp://guest:guest@localhost:5672/');
    channel = await connection.createChannel();
    await channel.assertQueue('users_create', { durable: true });
    console.log("✅ Conectado ao RabbitMQ com sucesso!");
  } catch (error) {
    console.error("❌ Falha ao conectar no RabbitMQ:", error);
    process.exit(1); // Encerra a aplicação se não conseguir conectar
  }
}

// Define a GET route for the root path
fastify.get('/', async (request, reply) => {
  return { message: 'Hello from Fastify API!' };
});

fastify.post('/users', async (request, reply) => {
  const { name, email, password, roles, type } = request.body;
  const message = { name, email, password, roles, type };
  const messageStringfy = JSON.stringify(message);
  const messageToRabbitMQ = Buffer.from(messageStringfy);

  channel.sendToQueue('users_create', messageToRabbitMQ, { persistent: true });

  return { message: 'User created and message sent to RabbitMQ' };
})

fastify.get('/users', async (request, reply) => {

  const data = await findAllUsers();
  return reply.status(200).send({ message: 'Sucesso', data });
})

// Start the server
const start = async () => {
  try {
    await fastify.listen({ port: 3000 });
    console.log(`Server listening on ${fastify.server.address().port}`);
    await connectRabbitMQ();
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();