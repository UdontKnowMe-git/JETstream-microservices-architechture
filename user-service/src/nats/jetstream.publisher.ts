import { JSONCodec, JetStreamClient } from 'nats';
import { getNatsConnection } from './nats.client';

let js: JetStreamClient;
const jc = JSONCodec();

export const initJetStream = async () => {
  const nc = getNatsConnection();
  const jsm = await nc.jetstreamManager();
  
  const streamName = 'USER_EVENTS';
  
  try {
    await jsm.streams.info(streamName);
    console.log(`Stream ${streamName} already exists.`);
  } catch (err) {
    if ((err as Error).message === 'stream not found') {
      console.log(`Creating stream ${streamName}...`);
      await jsm.streams.add({
        name: streamName,
        subjects: ['user.created'],
      });
      console.log(`Stream ${streamName} created successfully.`);
    } else {
      throw err;
    }
  }

  js = nc.jetstream();
};

export const publishUserCreatedEvent = async (userId: number, email: string) => {
  if (!js) {
    throw new Error('JetStream client not initialized');
  }

  const payload = jc.encode({ id: userId, email });
  try {
    await js.publish('user.created', payload, {
      msgID: `user-created-${userId}`, // Idempotency key
    });
    console.log(`Published user.created event for user ID ${userId}`);
  } catch (err) {
    console.error(`Failed to publish user.created event:`, err);
  }
};
