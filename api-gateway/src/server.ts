import app from './app';
import { connectNats, closeNats } from './nats/nats.client';

const PORT = process.env.PORT || 3000;
const NATS_URL = process.env.NATS_URL || 'nats://localhost:4222';

const startServer = async () => {
  await connectNats(NATS_URL);

  const server = app.listen(PORT, () => {
    console.log(`API Gateway listening on port ${PORT}`);
  });

  const shutdown = async () => {
    console.log('Shutting down API Gateway...');
    server.close(async () => {
      await closeNats();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
};

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
