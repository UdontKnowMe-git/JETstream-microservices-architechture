import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../db/prisma.client';
import { env } from '../config/env.config';
import { publishUserCreatedEvent } from '../nats/jetstream.publisher';

export const registerUser = async (data: any) => {
  const { email, password, fullName } = data;

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return { error: 'Email already in use' };
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      fullName,
    },
  });

  const { passwordHash: _, ...userPayload } = user;
  const token = jwt.sign({ id: user.id, email: user.email }, env.JWT_SECRET, { expiresIn: '1d' });

  await publishUserCreatedEvent(user.id, user.email);

  return { token, user: userPayload };
};

export const loginUser = async (data: any) => {
  const { email, password } = data;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return { error: 'Invalid credentials' };
  }

  const isValidPassword = await bcrypt.compare(password, user.passwordHash);
  if (!isValidPassword) {
    return { error: 'Invalid credentials' };
  }

  const { passwordHash: _, ...userPayload } = user;
  const token = jwt.sign({ id: user.id, email: user.email }, env.JWT_SECRET, { expiresIn: '1d' });

  return { token, user: userPayload };
};

export const getProfile = async (data: any) => {
  const { id } = data;

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    return { error: 'User not found' };
  }

  const { passwordHash: _, ...userPayload } = user;
  return { user: userPayload };
};
