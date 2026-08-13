import { connect, NatsConnection, StringCodec, JSONCodec } from 'nats';

let nc: NatsConnection;
const jc = JSONCodec();

export const connectNats = async (url: string) => {
  try {
    nc = await connect({ servers: url });
    console.log(`Connected to NATS at ${nc.getServer()}`);
  } catch (err) {
    console.error(`Error connecting to NATS:`, err);
    process.exit(1);
  }
};

export const requestNats = async <T, R>(subject: string, data: T): Promise<R> => {
  if (!nc) {
    throw new Error('NATS connection not established');
  }
  
  try {
    const payload = jc.encode(data);
    const msg = await nc.request(subject, payload, { timeout: 5000 });
    return jc.decode(msg.data) as R;
  } catch (error) {
    console.error(`NATS request to ${subject} failed:`, error);
    throw error;
  }
};

export const closeNats = async () => {
  if (nc) {
    await nc.close();
    console.log('NATS connection closed');
  }
};
