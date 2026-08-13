import { connectNats, closeNats } from './nats/nats.client';
import { setupJetStreamConsumer } from './nats/user.created.consumer';

const startServer = async () => {
  await connectNats();
  
  const trySetup = async () => {
    try {
      await setupJetStreamConsumer();
      console.log('Notification Service is running');
    } catch (err) {
      console.error('Failed to setup JetStream consumer, retrying in 5s...', err);
      setTimeout(trySetup, 5000);
    }
  };
  
  trySetup();

  const shutdown = async () => {
    console.log('Shutting down Notification Service...');
    await closeNats();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
};

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
