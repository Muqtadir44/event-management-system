import { Router, type Request, type Response } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { loginSchema, registerSchema } from '../schemas/auth.schema.js';
import {
  authenticateUser,
  getClearSessionCookieOptions,
  getSessionCookieOptions,
  registerUser,
  SESSION_COOKIE_NAME,
} from '../services/auth.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const authRouter = Router();

authRouter.post(
  '/register',
  asyncHandler(async (req: Request, res: Response) => {
    const input = registerSchema.parse(req.body);
    const user = await registerUser(input);
    res.status(201).json({ user });
  }),
);

authRouter.post(
  '/login',
  asyncHandler(async (req: Request, res: Response) => {
    const input = loginSchema.parse(req.body);
    const { user, token } = await authenticateUser(input);
    res.cookie(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
    res.status(200).json({ user });
  }),
);

authRouter.post('/logout', (_req: Request, res: Response) => {
  res.clearCookie(SESSION_COOKIE_NAME, getClearSessionCookieOptions());
  res.status(200).json({ message: 'Logged out successfully' });
});

authRouter.get('/me', requireAuth, (req: Request, res: Response) => {
  res.status(200).json({ user: req.user });
});
