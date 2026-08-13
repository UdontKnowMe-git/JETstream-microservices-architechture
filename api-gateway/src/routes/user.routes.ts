import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth.middleware';
import { requestNats } from '../nats/nats.client';

const router = Router();

router.get('/me', authenticate, async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const response = await requestNats<any, any>('user.rpc.get_profile', { id: req.user.id });
    if (response.error) {
      return res.status(404).json({ message: response.error });
    }
    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
});

export default router;
