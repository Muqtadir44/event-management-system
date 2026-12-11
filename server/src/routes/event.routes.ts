import { Router, type Request, type Response } from 'express';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import {
  createEventSchema,
  eventListQuerySchema,
  updateEventSchema,
} from '../schemas/event.schema.js';
import {
  createEvent,
  deleteEvent,
  getEventById,
  listEvents,
  updateEvent,
} from '../services/event.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const eventRouter = Router();

eventRouter.use(requireAuth);

eventRouter.get(
  '/',
  asyncHandler(async (req: Request, res: Response) => {
    const query = eventListQuerySchema.parse(req.query);
    const result = await listEvents(query);
    res.status(200).json(result);
  }),
);

eventRouter.get(
  '/:id',
  asyncHandler(async (req: Request, res: Response) => {
    const event = await getEventById(req.params.id);
    res.status(200).json({ event });
  }),
);

eventRouter.post(
  '/',
  requireAdmin,
  asyncHandler(async (req: Request, res: Response) => {
    const input = createEventSchema.parse(req.body);
    const event = await createEvent(input, req.user!.id);
    res.status(201).json({ event });
  }),
);

const handleUpdate = asyncHandler(async (req: Request, res: Response) => {
  const input = updateEventSchema.parse(req.body);
  const event = await updateEvent(req.params.id, input);
  res.status(200).json({ event });
});

eventRouter.put('/:id', requireAdmin, handleUpdate);
eventRouter.patch('/:id', requireAdmin, handleUpdate);

eventRouter.delete(
  '/:id',
  requireAdmin,
  asyncHandler(async (req: Request, res: Response) => {
    const result = await deleteEvent(req.params.id);
    res.status(200).json({
      message: 'Event deleted successfully',
      id: result.id,
    });
  }),
);
