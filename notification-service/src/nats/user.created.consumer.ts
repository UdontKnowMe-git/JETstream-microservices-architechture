import { JSONCodec, AckPolicy } from 'nats';
import { getNatsConnection } from './nats.client';
import { sendWelcomeEmail } from '../services/notification.service';

const jc = JSONCodec();
const processedEvents = new Set<string>(); // Simple in-memory idempotency store

export const setupJetStreamConsumer = async () => {
  const nc = getNatsConnection();
  const jsm = await nc.jetstreamManager();
  const js = nc.jetstream();

  const streamName = 'USER_EVENTS';
  const consumerName = 'notification-workers';

  try {
    await jsm.consumers.info(streamName, consumerName);
    console.log(`Consumer ${consumerName} already exists.`);
  } catch (err) {
    if ((err as Error).message === 'consumer not found') {
      console.log(`Creating consumer ${consumerName}...`);
      await jsm.consumers.add(streamName, {
        durable_name: consumerName,
        ack_policy: AckPolicy.Explicit,
        filter_subject: 'user.created',
      });
      console.log(`Consumer ${consumerName} created successfully.`);
    } else {
      throw err;
    }
  }

  const consumer = await js.consumers.get(streamName, consumerName);
  const messages = await consumer.consume();

  console.log('Listening for user.created events...');

  for await (const msg of messages) {
    try {
      const msgId = msg.headers?.get('Nats-Msg-Id') || msg.seq.toString();
      
      // Idempotency check
      if (processedEvents.has(msgId)) {
        console.log(`Skipping duplicate event ${msgId}`);
        msg.ack();
        continue;
      }

      const data = jc.decode(msg.data) as { id: number; email: string };
      console.log(`Received user.created event for user ID ${data.id}`);

      await sendWelcomeEmail(data.id, data.email);

      // Add to processed events and acknowledge
      processedEvents.add(msgId);
      msg.ack();
      
      // Cleanup old idempotency keys to prevent memory leak
      if (processedEvents.size > 1000) {
        const firstItem = Array.from(processedEvents)[0];
        processedEvents.delete(firstItem);
      }
    } catch (err) {
      console.error('Failed to process message:', err);
      // Not acknowledging the message will cause JetStream to redeliver it based on the consumer's ack policy
    }
  }
};
