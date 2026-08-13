import { Router } from 'express';
import { validate } from '../middleware/validate.middleware';
import { registerSchema, loginSchema } from '../schemas/auth.schema';
import { requestNats } from '../nats/nats.client';

const router = Router();

router.post('/register', validate(registerSchema), async (req, res, next) => {
  try {
    const response = await requestNats<any, any>('user.rpc.register', req.body);
    if (response.error) {
      return res.status(400).json({ message: response.error });
    }
    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
});

router.post('/login', validate(loginSchema), async (req, res, next) => {
  try {
    const response = await requestNats<any, any>('user.rpc.login', req.body);
    if (response.error) {
      return res.status(401).json({ message: response.error });
    }
    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
});

export default router;
