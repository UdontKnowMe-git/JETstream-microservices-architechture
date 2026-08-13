import { connectNats, closeNats } from './nats/nats.client';
import { initJetStream } from './nats/jetstream.publisher';
import { setupRpcHandlers } from './nats/user.rpc.handlers';
import { prisma } from './db/prisma.client';

const startServer = async () => {
  await prisma.$connect();
  console.log('Connected to Database');

  await connectNats();
  await initJetStream();
  await setupRpcHandlers();

  console.log('User Service is running');

  const shutdown = async () => {
    console.log('Shutting down User Service...');
    await closeNats();
    await prisma.$disconnect();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
};

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
