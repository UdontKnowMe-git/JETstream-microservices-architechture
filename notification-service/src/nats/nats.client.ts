import { connect, NatsConnection } from 'nats';

const NATS_URL = process.env.NATS_URL || 'nats://localhost:4222';
let nc: NatsConnection;

export const connectNats = async () => {
  try {
    nc = await connect({ servers: NATS_URL });
    console.log(`Connected to NATS at ${nc.getServer()}`);
    return nc;
  } catch (err) {
    console.error(`Error connecting to NATS:`, err);
    process.exit(1);
  }
};

export const getNatsConnection = () => {
  if (!nc) {
    throw new Error('NATS connection not established');
  }
  return nc;
};

export const closeNats = async () => {
  if (nc) {
    await nc.close();
    console.log('NATS connection closed');
  }
};
