import { JSONCodec } from 'nats';
import { getNatsConnection } from './nats.client';
import { registerUser, loginUser, getProfile } from '../services/user.service';

const jc = JSONCodec();

export const setupRpcHandlers = async () => {
  const nc = getNatsConnection();

  const handleRequest = async (subject: string, handler: (data: any) => Promise<any>) => {
    const sub = nc.subscribe(subject);
    console.log(`Listening for RPC requests on ${subject}`);
    for await (const msg of sub) {
      try {
        const data = jc.decode(msg.data);
        const response = await handler(data);
        msg.respond(jc.encode(response));
      } catch (error: any) {
        msg.respond(jc.encode({ error: error.message || 'Internal Server Error' }));
      }
    }
  };

  handleRequest('user.rpc.register', registerUser);
  handleRequest('user.rpc.login', loginUser);
  handleRequest('user.rpc.get_profile', getProfile);
};
