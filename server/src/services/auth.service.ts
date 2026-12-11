import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Prisma, Role, type User } from '@prisma/client';
import { env } from '../config/env.js';
import { prisma } from '../lib/prisma.js';
import type { LoginInput, RegisterInput } from '../schemas/auth.schema.js';
import type { JwtSessionPayload, PublicUser } from '../types/auth.js';
import { AppError } from '../utils/AppError.js';

export const BCRYPT_ROUNDS = 12;
export const SESSION_COOKIE_NAME = 'ems_token';
export const SESSION_DURATION_SECONDS = 8 * 60 * 60;

const DUMMY_PASSWORD_HASH = bcrypt.hashSync('DummyPasswordForTimingSafety123!', BCRYPT_ROUNDS);

export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export function signSessionToken(user: Pick<User, 'id' | 'email' | 'role'>): string {
  const payload: JwtSessionPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
  };

  return jwt.sign(payload, env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: SESSION_DURATION_SECONDS,
  });
}

export function verifySessionToken(token: string): JwtSessionPayload {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET, {
      algorithms: ['HS256'],
    });

    if (
      typeof decoded === 'object' &&
      decoded !== null &&
      typeof decoded.sub === 'string' &&
      typeof (decoded as Record<string, unknown>).email === 'string' &&
      ((decoded as Record<string, unknown>).role === Role.USER ||
        (decoded as Record<string, unknown>).role === Role.ADMIN)
    ) {
      return {
        sub: decoded.sub,
        email: (decoded as Record<string, unknown>).email as string,
        role: (decoded as Record<string, unknown>).role as Role,
      };
    }

    throw new AppError(401, 'UNAUTHENTICATED', 'Authentication required');
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(401, 'UNAUTHENTICATED', 'Authentication required');
  }
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: env.NODE_ENV === 'production',
    maxAge: SESSION_DURATION_SECONDS * 1000,
    path: '/',
  };
}

export function getClearSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: env.NODE_ENV === 'production',
    path: '/',
  };
}

export async function registerUser(input: RegisterInput): Promise<PublicUser> {
  const existing = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (existing) {
    throw new AppError(409, 'EMAIL_ALREADY_IN_USE', 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);

  try {
    const created = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash,
        role: Role.USER,
      },
    });

    return toPublicUser(created);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new AppError(409, 'EMAIL_ALREADY_IN_USE', 'An account with this email already exists');
    }
    throw error;
  }
}

export async function authenticateUser(
  input: LoginInput,
): Promise<{ user: PublicUser; token: string }> {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (!user) {
    await bcrypt.compare(input.password, DUMMY_PASSWORD_HASH);
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }

  const isPasswordValid = await bcrypt.compare(input.password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }

  const token = signSessionToken(user);
  return {
    user: toPublicUser(user),
    token,
  };
}
