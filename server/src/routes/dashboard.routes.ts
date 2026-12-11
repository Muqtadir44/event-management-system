import { Router, type Request, type Response } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getDashboardSummary } from '../services/event.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const dashboardRouter = Router();

dashboardRouter.use(requireAuth);

dashboardRouter.get(
  '/summary',
  asyncHandler(async (_req: Request, res: Response) => {
    const summary = await getDashboardSummary();
    res.status(200).json(summary);
  }),
);
