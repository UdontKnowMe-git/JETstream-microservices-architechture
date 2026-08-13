export const env = {
  NATS_URL: process.env.NATS_URL || 'nats://localhost:4222',
  JWT_SECRET: process.env.JWT_SECRET || 'supersecret',
};
