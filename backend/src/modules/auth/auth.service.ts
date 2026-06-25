import bcrypt from 'bcryptjs';
import { conflict, notFound, unauthorized } from '../../lib/errors.js';
import { signToken } from '../../lib/jwt.js';
import { prisma } from '../../lib/prisma.js';
import type { Credentials } from './auth.schema.js';

const SALT_ROUNDS = 10;

// Shape returned to clients — never includes the password hash.
export interface PublicUser {
  id: string;
  email: string;
  createdAt: Date;
}

function toPublicUser(user: { id: string; email: string; createdAt: Date }): PublicUser {
  return { id: user.id, email: user.email, createdAt: user.createdAt };
}

export async function register({ email, password }: Credentials) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw conflict('An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await prisma.user.create({
    data: { email, passwordHash },
  });

  return { user: toPublicUser(user), token: signToken({ userId: user.id }) };
}

export async function login({ email, password }: Credentials) {
  const user = await prisma.user.findUnique({ where: { email } });

  // Compare even when the user is missing to keep timing roughly constant,
  // and return a generic message so we don't reveal which field was wrong.
  const passwordOk = user
    ? await bcrypt.compare(password, user.passwordHash)
    : await bcrypt.compare(password, '$2a$10$invalidinvalidinvalidinvalidinvalidinv');

  if (!user || !passwordOk) {
    throw unauthorized('Invalid email or password');
  }

  return { user: toPublicUser(user), token: signToken({ userId: user.id }) };
}

export async function getById(userId: string): Promise<PublicUser> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw notFound('User not found');
  }
  return toPublicUser(user);
}
